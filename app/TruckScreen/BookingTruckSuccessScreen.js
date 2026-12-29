import React, { useContext, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';
import HomeContext from '../contexts/HomeContext';

const BookingTruckSuccessScreen = ({ navigation, route }) => {
  const order = route?.params?.order || {}; const responseData = order.data || order; const data = responseData.order || responseData; const orderId = String(data.order_id || data.orderId || data.tracking_id || data.trackingId || data.id || responseData.order_id || responseData.id || 'Order created'); const trackingId = String(data.tracking_id || data.trackingId || responseData.tracking_id || responseData.trackingId || orderId); const databaseId = data.database_id || data.databaseId || data.id || responseData.database_id || responseData.databaseId; const customerId = route?.params?.customerId; const invoice = data.invoice_id || data.invoiceId || responseData.invoice_id || responseData.invoiceId || '-';
  const { fetchBookingInvoices } = useContext(HomeContext) || {};
  const [loadedInvoice, setLoadedInvoice] = useState(invoice);
  useEffect(() => {
    if (invoice !== '-' || !fetchBookingInvoices || orderId === 'Order created') return undefined;
    let active = true;
    const loadInvoiceDetails = async () => {
      try {
        const storedCustomerId = await AsyncStorage.getItem('bookingCustomerId');
        const resolvedCustomerId = Number(customerId || storedCustomerId);
        if (!Number.isInteger(resolvedCustomerId) || resolvedCustomerId <= 0) {
          console.log('[Truck Success] invoice details skipped: customer ID missing');
          return;
        }
        const result = await fetchBookingInvoices(databaseId || orderId, resolvedCustomerId);
        const list = Array.isArray(result) ? result : Array.isArray(result?.invoices) ? result.invoices : [];
        const match = list.find((item) => String(item.order_id || item.orderId || item.id || '') === String(databaseId || orderId)) || list[0];
        const value = match?.invoice_id || match?.invoiceId || match?.invoice_number || match?.invoice_no;
        if (active && value) setLoadedInvoice(String(value));
      } catch (error) {
        console.log('[Truck Success] invoice details error:', error.message);
      }
    };
    loadInvoiceDetails();
    return () => { active = false; };
  }, [customerId, databaseId, fetchBookingInvoices, invoice, orderId]);
  const getInvoiceFile = async () => { const token = await AsyncStorage.getItem('authToken'); if (!trackingId || trackingId === 'Order created') throw new Error('Tracking ID is unavailable for invoice.'); const url = `https://courier.yogayog.net/api/orders/${encodeURIComponent(trackingId)}/invoice/download`; const fileUri = `${FileSystem.cacheDirectory}truck-invoice-${trackingId}.pdf`; console.log('[Truck Success] invoice download:', { orderId, trackingId, url }); const result = await FileSystem.downloadAsync(url, fileUri, { headers: { Accept: 'application/pdf', ...(token ? { Authorization: `Bearer ${token}` } : {}) } }); const contentType = String(result.headers?.['Content-Type'] || result.headers?.['content-type'] || ''); const info = await FileSystem.getInfoAsync(result.uri); if (result.status < 200 || result.status >= 300 || !info.exists || !info.size || (contentType && !contentType.toLowerCase().includes('pdf'))) throw new Error(`Invoice API returned an invalid PDF (${result.status}).`); return result; };
  const downloadInvoice = async () => { try { const result = await getInvoiceFile(); if (!(await Sharing.isAvailableAsync())) { Alert.alert('Download unavailable', 'PDF saving is not available on this device.'); return; } await Sharing.shareAsync(result.uri, { mimeType: 'application/pdf', dialogTitle: 'Download invoice', UTI: 'com.adobe.pdf' }); } catch (e) { Alert.alert('Invoice download failed', e.message || 'Unable to download invoice.'); } };
  const shareInvoice = async () => { try { const result = await getInvoiceFile(); if (!(await Sharing.isAvailableAsync())) { Alert.alert('Sharing unavailable', 'PDF sharing is not available on this device.'); return; } await Sharing.shareAsync(result.uri, { mimeType: 'application/pdf', dialogTitle: 'Share invoice', UTI: 'com.adobe.pdf' }); } catch (e) { Alert.alert('Invoice sharing failed', e.message || 'Unable to share invoice PDF.'); } };
 return <View style={styles.success}><StatusBar style="dark" backgroundColor="#FFFFFF" /><View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>Booking Confirmed</Text><View style={styles.titleBarSpacer} /></View><ScrollView contentContainerStyle={styles.successContent}><View style={styles.successIcon}><View style={styles.successInner}><Text style={styles.check}>✓</Text></View></View><Text style={styles.successTitle}>Booking Confirmed!</Text><View style={styles.tracking}><Text style={styles.trackingLabel}>ORDER ID</Text><Text style={styles.trackingValue}>{orderId}</Text></View><View style={styles.invoiceCard}><Text style={styles.invoiceLabel}>INVOICE DETAILS</Text><Text style={styles.invoiceValue}>Invoice: {loadedInvoice}</Text><View style={styles.invoiceActions}><Pressable style={styles.invoiceDownload} onPress={downloadInvoice}><Text style={styles.invoiceDownloadText}>⇩  Download</Text></Pressable><Pressable style={styles.invoiceShare} onPress={shareInvoice}><Text style={styles.invoiceShareText}>♧  WhatsApp</Text></Pressable></View></View><Pressable style={[styles.button, { width: '100%', marginTop: 24 }]} onPress={() => navigation.navigate(navigationStrings.NEWBOOKING)}><Text style={styles.buttonText}>Back to Home</Text></Pressable></ScrollView></View>;
};
export default BookingTruckSuccessScreen;
