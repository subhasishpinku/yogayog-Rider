import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import navigationStrings from '../constants/navigationStrings';

const NationalSuccessScreen = ({ navigation, route }) => {
  const order = route?.params?.order || {};
  const data = order?.data?.order || order?.data || order?.order || order;
  const orderId = String(data?.tracking_id || data?.trackingId || data?.order_id || data?.orderId || data?.id || route?.params?.orderId || 'Order created');
  const invoiceOrderId = String(data?.database_id || data?.databaseId || data?.id || data?.order_id || route?.params?.orderId || orderId);
  const invoiceId = String(data?.invoice_id || data?.invoiceId || data?.invoice_number || data?.invoice_no || order?.invoice_id || '-');
  const loadedInvoice = invoiceId;
  const invoiceUrl = data?.invoice_url || data?.invoiceUrl || order?.invoice_url || order?.invoiceUrl;
  const [customerId, setCustomerId] = useState(route?.params?.customerId || data?.customer_id || order?.customer_id || null);
  const fileName = useMemo(() => `national-invoice-${orderId.replace(/[^a-zA-Z0-9_-]/g, '') || 'booking'}.pdf`, [orderId]);

  useEffect(() => {
    if (customerId) return undefined;
    AsyncStorage.getItem('bookingCustomerId').then(setCustomerId).catch(() => {});
    return undefined;
  }, [customerId]);

  const getInvoice = async () => {
    if (orderId === 'Order created') throw new Error('Order ID is unavailable for invoice.');
    const token = await AsyncStorage.getItem('authToken');
    const id = customerId || await AsyncStorage.getItem('bookingCustomerId');
    const url = invoiceUrl;
    const candidates = [
      `https://courier.yogayog.net/api/orders/${encodeURIComponent(orderId)}/invoice/download`,
      `https://courier.yogayog.net/api/orders/${encodeURIComponent(invoiceOrderId)}/invoice/download`,
      url,
      `https://courier.yogayog.net/api/rider/orders/${encodeURIComponent(invoiceOrderId)}/invoice/download`,
    ].filter(Boolean).map((candidate, index) => id && index > 1 && /invoice\/download(?:\?|$)/i.test(candidate) && !/[?&]customer_id=/i.test(candidate) ? `${candidate}${candidate.includes('?') ? '&' : '?'}customer_id=${encodeURIComponent(id)}` : candidate);
    let lastStatus = 0;
    for (let index = 0; index < candidates.length; index += 1) {
      const uri = `${FileSystem.cacheDirectory}${fileName.replace('.pdf', '')}-${Date.now()}-${index}.pdf`;
      console.log('[National Success] invoice download request:', {
        method: 'GET',
        url: candidates[index],
        trackingId: orderId,
      });
      const result = await FileSystem.downloadAsync(candidates[index], uri, { headers: { Accept: 'application/pdf', ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      const contentType = String(result.headers?.['Content-Type'] || result.headers?.['content-type'] || '').toLowerCase();
      const info = await FileSystem.getInfoAsync(result.uri);
      lastStatus = result.status;
      console.log('[National Success] invoice download response:', {
        status: result.status,
        contentType,
        exists: info.exists,
        size: info.size,
        uri: result.uri,
      });
      if (result.status >= 200 && result.status < 300 && info.exists && info.size && (!contentType || contentType.includes('pdf') || contentType.includes('octet-stream'))) return result.uri;
    }
    throw new Error(`Invoice API returned an invalid PDF (${lastStatus}).`);
  };

  const shareInvoice = async () => {
    try { const uri = await getInvoice(); if (!(await Sharing.isAvailableAsync())) throw new Error('PDF sharing is not available on this device.'); await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share invoice PDF', UTI: 'com.adobe.pdf' }); } catch (error) { Alert.alert('Invoice sharing failed', error.message || 'Unable to share invoice PDF.'); }
  };
  const downloadInvoice = async () => {
    try { const uri = await getInvoice(); if (!(await Sharing.isAvailableAsync())) throw new Error('PDF download is not available on this device.'); await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Download invoice', UTI: 'com.adobe.pdf' }); } catch (error) { Alert.alert('Invoice download failed', error.message || 'Unable to download invoice.'); }
  };

  return <View style={styles.screen}><ScrollView contentContainerStyle={styles.content}><View style={styles.successCircle}><View style={styles.successSquare}><Text style={styles.check}>✓</Text></View></View><Text style={styles.title}>Booking Confirmed!</Text><View style={styles.tracking}><Text style={styles.trackingLabel}>TRACKING ID</Text><Text style={styles.trackingValue}>{orderId}</Text></View><View style={styles.invoice}><Text style={styles.invoiceLabel}>INVOICE DETAILS</Text><Text style={styles.invoiceValue}>Invoice: {loadedInvoice}</Text><View style={styles.actions}><Pressable style={styles.download} onPress={downloadInvoice}><Text style={styles.downloadText}>⇩  Download</Text></Pressable><Pressable style={styles.whatsapp} onPress={shareInvoice}><Text style={styles.whatsappText}>♧  WhatsApp</Text></Pressable></View></View><Pressable style={styles.homeButton} onPress={() => navigation.navigate(navigationStrings.NEWBOOKING)}><Text style={styles.homeText}>Back to Home</Text></Pressable></ScrollView></View>;
};

const styles = { screen: { flex: 1, backgroundColor: '#FFFFFF' }, content: { padding: 14, alignItems: 'center', paddingTop: 88 }, successCircle: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#111111', borderRadius: 54, backgroundColor: '#EAF5EE' }, successSquare: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', backgroundColor: '#00C82B' }, check: { color: '#FFFFFF', fontSize: 48, lineHeight: 54 }, title: { marginTop: 25, color: '#111111', fontSize: 28, fontWeight: '900' }, tracking: { width: '100%', marginTop: 25, paddingVertical: 16, alignItems: 'center', borderRadius: 15, backgroundColor: '#E9F7F0' }, trackingLabel: { color: '#7A8587', fontSize: 12 }, trackingValue: { marginTop: 5, color: '#111111', fontSize: 24, fontWeight: '900' }, invoice: { width: '100%', marginTop: 18, padding: 16, borderWidth: 1, borderColor: '#DDDDDD', borderRadius: 15 }, invoiceLabel: { color: '#777F82', fontSize: 12, fontWeight: '800' }, invoiceValue: { marginTop: 12, color: '#242424', fontSize: 16, fontWeight: '800' }, actions: { marginTop: 14, flexDirection: 'row', gap: 9 }, download: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#FFC20A' }, downloadText: { color: '#161616', fontWeight: '800' }, whatsapp: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#E6F6ED' }, whatsappText: { color: '#368A68', fontWeight: '800' }, homeButton: { width: '100%', height: 58, marginTop: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#FFC20A' }, homeText: { color: '#111111', fontSize: 18, fontWeight: '900' } };

export default NationalSuccessScreen;
