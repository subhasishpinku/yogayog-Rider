import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';

const NationalExportSuccessScreen = ({ navigation, route }) => {
  const order = route?.params?.order || {};
  const data = order?.data?.order || order?.data || order?.order || order;
  const orderId = String(data?.tracking_id || data?.trackingId || data?.order_id || data?.orderId || data?.id || route?.params?.orderId || 'Order created');
  const invoiceOrderId = String(data?.database_id || data?.databaseId || data?.id || data?.order_id || route?.params?.orderId || orderId);
  const invoiceId = String(data?.invoice_id || data?.invoiceId || data?.invoice_number || data?.invoice_no || order?.invoice_id || '-');
  const invoiceUrl = data?.invoice_url || data?.invoiceUrl || order?.invoice_url || order?.invoiceUrl;
  const { fetchBookingInvoices } = useContext(HomeContext) || {};
  const [loadedInvoice, setLoadedInvoice] = useState(invoiceId);
  const [loadedInvoiceUrl, setLoadedInvoiceUrl] = useState(invoiceUrl);
  const [resolvedCustomerId, setResolvedCustomerId] = useState(route?.params?.customerId || data?.customer_id || order?.customer_id || null);
  const fileName = useMemo(() => `export-invoice-${orderId.replace(/[^a-zA-Z0-9_-]/g, '') || 'booking'}.pdf`, [orderId]);

  useEffect(() => {
    if (resolvedCustomerId) return undefined;
    AsyncStorage.getItem('bookingCustomerId').then((id) => setResolvedCustomerId(id)).catch((error) => console.log('[National Export Success] customer ID load error:', error));
    return undefined;
  }, [resolvedCustomerId]);

  useEffect(() => {
    if (!fetchBookingInvoices || orderId === 'Order created' || !resolvedCustomerId) return undefined;
    let active = true;
    fetchBookingInvoices(invoiceOrderId, resolvedCustomerId).then((result) => {
      const list = Array.isArray(result) ? result : Array.isArray(result?.invoices) ? result.invoices : Array.isArray(result?.orders) ? result.orders : [];
      const match = list.find((item) => String(item.order_id || item.orderId || item.id || '') === invoiceOrderId) || list[0];
      if (!active || !match) return;
      const fetchedInvoice = match.invoice_id || match.invoiceId || match.invoice_number || match.invoice_no;
      const fetchedUrl = match.invoice_url || match.invoiceUrl || match.download_url || match.downloadUrl;
      if (fetchedInvoice) setLoadedInvoice(String(fetchedInvoice));
      if (fetchedUrl) setLoadedInvoiceUrl(fetchedUrl);
    }).catch((error) => console.log('[National Export Success] invoice details error:', error.message));
    return () => { active = false; };
  }, [fetchBookingInvoices, invoiceOrderId, orderId, resolvedCustomerId]);

  const getInvoice = async () => {
    if (orderId === 'Order created') throw new Error('Order ID is unavailable for invoice.');
    const token = await AsyncStorage.getItem('authToken');
    const customerId = resolvedCustomerId || await AsyncStorage.getItem('bookingCustomerId');
    let url = loadedInvoiceUrl;
    if (!url && fetchBookingInvoices) {
      const result = await fetchBookingInvoices(invoiceOrderId, customerId);
      const list = Array.isArray(result) ? result : Array.isArray(result?.invoices) ? result.invoices : Array.isArray(result?.orders) ? result.orders : [];
      const match = list.find((item) => String(item.order_id || item.orderId || item.id || '') === invoiceOrderId) || list[0];
      url = match?.invoice_url || match?.invoiceUrl || match?.download_url || match?.downloadUrl;
    }
    const legacyUrl = `https://courier.yogayog.net/api/orders/${encodeURIComponent(invoiceOrderId)}/invoice/download`;
    const riderUrl = `https://courier.yogayog.net/api/rider/orders/${encodeURIComponent(invoiceOrderId)}/invoice/download`;
    const candidates = [url, riderUrl, legacyUrl].filter(Boolean).filter((candidate, index, all) => all.indexOf(candidate) === index).map((candidate) => {
      if (customerId && /\/invoice\/download(?:\?|$)/i.test(candidate) && !/[?&]customer_id=/i.test(candidate)) {
        return `${candidate}${candidate.includes('?') ? '&' : '?'}customer_id=${encodeURIComponent(customerId)}`;
      }
      return candidate;
    });
    let lastStatus = 0;
    let lastContentType = '';
    for (let index = 0; index < candidates.length; index += 1) {
      const candidate = candidates[index];
      const uri = `${FileSystem.cacheDirectory}${fileName.replace('.pdf', '')}-${Date.now()}-${index}.pdf`;
      console.log('[National Export Success] invoice download:', { orderId, invoiceOrderId, url: candidate });
      const result = await FileSystem.downloadAsync(candidate, uri, { headers: { Accept: 'application/pdf', ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      const contentType = String(result.headers?.['Content-Type'] || result.headers?.['content-type'] || '');
      const info = await FileSystem.getInfoAsync(result.uri);
      lastStatus = result.status;
      lastContentType = contentType;
      console.log('[National Export Success] invoice download response:', { status: result.status, contentType, exists: info.exists, size: info.size, uri: result.uri });
      const isPdf = !contentType || contentType.toLowerCase().includes('pdf') || contentType.toLowerCase().includes('octet-stream');
      if (result.status >= 200 && result.status < 300 && info.exists && info.size && isPdf) return result.uri;
    }
    throw new Error(`Invoice API returned an invalid PDF (${lastStatus}${lastContentType ? `, ${lastContentType}` : ''}).`);
  };

  const downloadInvoice = async () => { try { const uri = await getInvoice(); if (!(await Sharing.isAvailableAsync())) throw new Error('PDF saving is not available on this device.'); await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Download invoice', UTI: 'com.adobe.pdf' }); } catch (error) { Alert.alert('Invoice download failed', error.message || 'Unable to download invoice.'); } };
  const shareInvoice = async () => { try { const uri = await getInvoice(); if (!(await Sharing.isAvailableAsync())) throw new Error('PDF sharing is not available on this device.'); await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share PDF via WhatsApp', UTI: 'com.adobe.pdf' }); } catch (error) { Alert.alert('Invoice sharing failed', error.message || 'Unable to share invoice PDF.'); } };

  return <View style={styles.screen}><StatusBar style="dark" backgroundColor="#FFFFFF"/><ScrollView contentContainerStyle={styles.content}><View style={styles.successCircle}><View style={styles.successSquare}><Text style={styles.check}>✓</Text></View></View><Text style={styles.title}>Booking Confirmed!</Text><View style={styles.tracking}><Text style={styles.trackingLabel}>TRACKING ID</Text><Text style={styles.trackingValue}>{orderId}</Text></View><View style={styles.invoice}><Text style={styles.invoiceLabel}>INVOICE DETAILS</Text><Text style={styles.invoiceValue}>Invoice: {loadedInvoice}</Text><View style={styles.actions}><Pressable style={styles.download} onPress={downloadInvoice}><Text style={styles.downloadText}>⇩  Download</Text></Pressable><Pressable style={styles.whatsapp} onPress={shareInvoice}><Text style={styles.whatsappText}>♧  WhatsApp</Text></Pressable></View></View><Pressable style={styles.homeButton} onPress={() => navigation.navigate(navigationStrings.NEWBOOKING)}><Text style={styles.homeText}>Back to Home</Text></Pressable></ScrollView></View>;
};

const styles = { screen: { flex: 1, backgroundColor: '#FFFFFF' }, content: { padding: 14, alignItems: 'center', paddingTop: 88 }, successCircle: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#111111', borderRadius: 54, backgroundColor: '#EAF5EE' }, successSquare: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', backgroundColor: '#00C82B' }, check: { color: '#FFFFFF', fontSize: 48, lineHeight: 54 }, title: { marginTop: 25, color: '#111111', fontSize: 28, fontWeight: '900' }, tracking: { width: '100%', marginTop: 25, paddingVertical: 16, alignItems: 'center', borderRadius: 15, backgroundColor: '#E9F7F0' }, trackingLabel: { color: '#7A8587', fontSize: 12 }, trackingValue: { marginTop: 5, color: '#111111', fontSize: 24, fontWeight: '900' }, invoice: { width: '100%', marginTop: 18, padding: 16, borderWidth: 1, borderColor: '#DDDDDD', borderRadius: 15 }, invoiceLabel: { color: '#777F82', fontSize: 12, fontWeight: '800' }, invoiceValue: { marginTop: 12, color: '#242424', fontSize: 16, fontWeight: '800' }, actions: { marginTop: 14, flexDirection: 'row', gap: 9 }, download: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#FFC20A' }, downloadText: { color: '#161616', fontWeight: '800' }, whatsapp: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#E6F6ED' }, whatsappText: { color: '#368A68', fontWeight: '800' }, homeButton: { width: '100%', height: 58, marginTop: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#FFC20A' }, homeText: { color: '#111111', fontSize: 18, fontWeight: '900' } };

export default NationalExportSuccessScreen;
