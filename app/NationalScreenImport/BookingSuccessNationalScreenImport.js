import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeContext from '../contexts/HomeContext';

const BookingSuccessNationalScreenImport = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const order = route?.params?.order || {};
  const data = order?.data?.order || order?.data || order?.order || order;
  const orderId = String(data?.tracking_id || data?.trackingId || data?.order_id || data?.orderId || data?.id || route?.params?.orderId || 'Order created');
  const invoiceOrderId = String(data?.database_id || data?.databaseId || data?.id || data?.order_id || route?.params?.orderId || orderId);
  const invoiceId = String(data?.invoice_id || data?.invoiceId || data?.invoice_number || data?.invoice_no || order?.invoice_id || '-');
  const { fetchBookingInvoices } = useContext(HomeContext) || {};
  const [loadedInvoice, setLoadedInvoice] = useState(invoiceId);
  const [invoiceUrl, setInvoiceUrl] = useState(data?.invoice_url || data?.invoiceUrl || order?.invoice_url || order?.invoiceUrl);
  const [customerId, setCustomerId] = useState(route?.params?.customerId || data?.customer_id || order?.customer_id || null);
  const fileName = useMemo(() => `import-invoice-${orderId.replace(/[^a-zA-Z0-9_-]/g, '') || 'booking'}.pdf`, [orderId]);

  useEffect(() => {
    if (customerId) return undefined;
    AsyncStorage.getItem('bookingCustomerId').then(setCustomerId).catch((error) => console.log('[Import Success] customer ID error:', error));
    return undefined;
  }, [customerId]);

  useEffect(() => {
    if (!fetchBookingInvoices || orderId === 'Order created' || !customerId) return undefined;
    let active = true;
    fetchBookingInvoices(invoiceOrderId, customerId).then((result) => {
      const list = Array.isArray(result) ? result : Array.isArray(result?.invoices) ? result.invoices : Array.isArray(result?.orders) ? result.orders : [];
      const match = list.find((item) => String(item.order_id || item.orderId || item.id || '') === invoiceOrderId) || list[0];
      if (!active || !match) return;
      const fetchedInvoice = match.invoice_id || match.invoiceId || match.invoice_number || match.invoice_no;
      if (fetchedInvoice) setLoadedInvoice(String(fetchedInvoice));
      setInvoiceUrl(match.invoice_url || match.invoiceUrl || match.download_url || match.downloadUrl);
    }).catch((error) => console.log('[Import Success] invoice details error:', error.message));
    return () => { active = false; };
  }, [customerId, fetchBookingInvoices, invoiceOrderId, orderId]);

  const getInvoice = async () => {
    if (orderId === 'Order created') throw new Error('Order ID is unavailable for invoice.');
    const token = await AsyncStorage.getItem('authToken');
    const currentCustomerId = customerId || await AsyncStorage.getItem('bookingCustomerId');
    let url = invoiceUrl;
    if (!url && fetchBookingInvoices) {
      const result = await fetchBookingInvoices(invoiceOrderId, currentCustomerId);
      const list = Array.isArray(result) ? result : Array.isArray(result?.orders) ? result.orders : [];
      const match = list.find((item) => String(item.order_id || item.orderId || item.id || '') === invoiceOrderId) || list[0];
      url = match?.invoice_url || match?.invoiceUrl || match?.download_url || match?.downloadUrl;
    }
    // The invoice API expects the tracking ID (e.g. 1222000261), not the database ID.
    const trackingUrl = `https://courier.yogayog.net/api/orders/${encodeURIComponent(orderId)}/invoice/download`;
    const trackingCustomerUrl = currentCustomerId ? `${trackingUrl}?customer_id=${encodeURIComponent(currentCustomerId)}` : null;
    const candidates = [trackingUrl, trackingCustomerUrl, url, `https://courier.yogayog.net/api/rider/orders/${encodeURIComponent(invoiceOrderId)}/invoice/download`, `https://courier.yogayog.net/api/orders/${encodeURIComponent(invoiceOrderId)}/invoice/download`].filter(Boolean);
    for (let index = 0; index < candidates.length; index += 1) {
      const candidate = candidates[index];
      const downloadUrl = candidate !== trackingUrl && currentCustomerId && /\/invoice\/download(?:\?|$)/i.test(candidate) && !/[?&]customer_id=/i.test(candidate) ? `${candidate}${candidate.includes('?') ? '&' : '?'}customer_id=${encodeURIComponent(currentCustomerId)}` : candidate;
      const uri = `${FileSystem.cacheDirectory}${fileName.replace('.pdf', '')}-${Date.now()}-${index}.pdf`;
      const result = await FileSystem.downloadAsync(downloadUrl, uri, { headers: { Accept: 'application/pdf', ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      const info = await FileSystem.getInfoAsync(result.uri);
      const contentType = String(result.headers?.['Content-Type'] || result.headers?.['content-type'] || '');
      console.log('[Import Success] invoice download:', { status: result.status, contentType, uri: result.uri });
      const isPdf = !contentType || contentType.toLowerCase().includes('pdf') || contentType.toLowerCase().includes('octet-stream');
      if (result.status >= 200 && result.status < 300 && info.exists && info.size && isPdf) return result.uri;
    }
    throw new Error('Invoice API returned an invalid PDF.');
  };

  const downloadInvoice = async () => {
    try {
      const uri = await getInvoice();
      if (!(await Sharing.isAvailableAsync())) throw new Error('PDF saving is not available on this device.');
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Save invoice PDF', UTI: 'com.adobe.pdf' });
    } catch (error) { Alert.alert('Invoice download failed', error.message || 'Unable to download invoice PDF.'); }
  };

  const shareInvoice = async () => {
    try {
      const uri = await getInvoice();
      if (!(await Sharing.isAvailableAsync())) throw new Error('PDF sharing is not available on this device.');
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share PDF via WhatsApp', UTI: 'com.adobe.pdf' });
    } catch (error) { Alert.alert('Invoice sharing failed', error.message || 'Unable to share invoice PDF.'); }
  };

  return <View style={[styles.screen, { paddingTop: insets.top + 10 }]}><StatusBar style="dark" backgroundColor="#FFFFFF"/><ScrollView contentContainerStyle={styles.content}><View style={styles.successCircle}><View style={styles.successSquare}><Text style={styles.check}>✓</Text></View></View><Text style={styles.title}>Booking Confirmed!</Text><View style={styles.tracking}><Text style={styles.trackingLabel}>TRACKING ID</Text><Text style={styles.trackingValue}>{orderId}</Text></View><View style={styles.invoice}><Text style={styles.invoiceLabel}>INVOICE DETAILS</Text><Text style={styles.invoiceValue}>Invoice: {loadedInvoice}</Text><View style={styles.actions}><Pressable style={styles.download} onPress={downloadInvoice}><Text style={styles.downloadText}>⇩  Download</Text></Pressable><Pressable style={styles.whatsapp} onPress={shareInvoice}><Text style={styles.whatsappText}>♧  WhatsApp</Text></Pressable></View></View><Pressable style={styles.homeButton} onPress={() => navigation.popToTop()}><Text style={styles.homeText}>Back to Home</Text></Pressable></ScrollView></View>;
};

const styles = { screen: { flex: 1, backgroundColor: '#FFFFFF' }, content: { padding: 14, alignItems: 'center', paddingTop: 88 }, successCircle: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#111111', borderRadius: 54, backgroundColor: '#EAF5EE' }, successSquare: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', backgroundColor: '#00C82B' }, check: { color: '#FFFFFF', fontSize: 48, lineHeight: 54 }, title: { marginTop: 25, color: '#111111', fontSize: 28, fontWeight: '900' }, tracking: { width: '100%', marginTop: 25, paddingVertical: 16, alignItems: 'center', borderRadius: 15, backgroundColor: '#E9F7F0' }, trackingLabel: { color: '#7A8587', fontSize: 12 }, trackingValue: { marginTop: 5, color: '#111111', fontSize: 24, fontWeight: '900' }, invoice: { width: '100%', marginTop: 18, padding: 16, borderWidth: 1, borderColor: '#DDDDDD', borderRadius: 15 }, invoiceLabel: { color: '#777F82', fontSize: 12, fontWeight: '800' }, invoiceValue: { marginTop: 12, color: '#242424', fontSize: 16, fontWeight: '800' }, actions: { marginTop: 14, flexDirection: 'row', gap: 9 }, download: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#FFC20A' }, downloadText: { color: '#161616', fontWeight: '800' }, whatsapp: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#E6F6ED' }, whatsappText: { color: '#368A68', fontWeight: '800' }, homeButton: { width: '100%', height: 58, marginTop: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#FFC20A' }, homeText: { color: '#111111', fontSize: 18, fontWeight: '900' } };

export default BookingSuccessNationalScreenImport;
