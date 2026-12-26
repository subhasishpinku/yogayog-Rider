import React from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import styles from './styles/styles';
import navigationStrings from '../constants/navigationStrings';

const BookingSuccess = ({ navigation, route }) => {
  const order = route?.params?.order || {};
  const orderData = order?.order || order;
  const orderId = String(orderData?.order_id || orderData?.id || order?.orderId || '');
  const invoiceId = String(orderData?.invoice_id || orderData?.invoiceId || '');
  const invoiceUrl = orderData?.invoice_url || orderData?.invoiceUrl || order?.invoice_url || order?.invoiceUrl;

  const downloadInvoice = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const baseUrl = 'https://courier.yogayog.net/api/';
      const url = invoiceUrl || `${baseUrl}orders/${encodeURIComponent(orderId)}/invoice/download`;
      const fileUri = `${FileSystem.documentDirectory}invoice-${orderId || 'booking'}.pdf`;
      const result = await FileSystem.downloadAsync(url, fileUri, { headers: { Accept: 'application/pdf', ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      const contentType = String(result.headers?.['Content-Type'] || result.headers?.['content-type'] || '');
      const info = await FileSystem.getInfoAsync(result.uri);
      if (result.status < 200 || result.status >= 300 || !info.exists || !info.size || (contentType && !contentType.toLowerCase().includes('pdf'))) throw new Error(`Invoice API returned an invalid PDF (${result.status}).`);
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Download unavailable', 'PDF saving is not available on this device.');
        return;
      }
      await Sharing.shareAsync(result.uri, { mimeType: 'application/pdf', dialogTitle: 'Download invoice', UTI: 'com.adobe.pdf' });
    } catch (error) {
      Alert.alert('Invoice download failed', error.message || 'Unable to download the invoice.');
    }
  };

  const shareInvoice = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const baseUrl = 'https://courier.yogayog.net/api/';
      const url = invoiceUrl || `${baseUrl}orders/${encodeURIComponent(orderId)}/invoice/download`;
      const fileUri = `${FileSystem.cacheDirectory}invoice-${orderId || 'booking'}.pdf`;
      const result = await FileSystem.downloadAsync(url, fileUri, { headers: { Accept: 'application/pdf', ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
      const contentType = String(result.headers?.['Content-Type'] || result.headers?.['content-type'] || '');
      const info = await FileSystem.getInfoAsync(result.uri);
      if (result.status < 200 || result.status >= 300 || !info.exists || !info.size || (contentType && !contentType.toLowerCase().includes('pdf'))) throw new Error(`Invoice API returned an invalid PDF (${result.status}).`);
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Sharing unavailable', 'PDF sharing is not available on this device.');
        return;
      }
      await Sharing.shareAsync(result.uri, { mimeType: 'application/pdf', dialogTitle: 'Share invoice', UTI: 'com.adobe.pdf' });
    } catch (error) {
      Alert.alert('Invoice sharing failed', error.message || 'Unable to share the invoice PDF.');
    }
  };

  return (
    <View style={styles.successScreen}>
      <ScrollView contentContainerStyle={styles.successContent}>
        <View style={styles.successIcon}><View style={styles.successIconInner}><Text style={styles.successCheck}>✓</Text></View></View>
        <Text style={styles.successTitle}>Booking Confirmed!</Text>
        <View style={styles.trackingCard}><Text style={styles.trackingLabel}>TRACKING ID</Text><Text style={styles.trackingValue}>{orderId || 'Order created'}</Text></View>
        <View style={styles.invoiceCard}><Text style={styles.invoiceLabel}>INVOICE DETAILS</Text><Text style={styles.invoiceValue}>Invoice: {invoiceId || '-'}</Text><View style={styles.invoiceActions}><Pressable style={styles.invoiceDownload} onPress={downloadInvoice}><Text style={styles.invoiceDownloadText}>⇩  Download</Text></Pressable><Pressable style={styles.invoiceShare} onPress={shareInvoice}><Text style={styles.invoiceShareText}>♧  WhatsApp</Text></Pressable></View></View>
        <Pressable style={styles.successHomeButton} onPress={() => navigation.navigate(navigationStrings.NEWBOOKING)}><Text style={styles.successHomeText}>Back to Home</Text></Pressable>
      </ScrollView>
    </View>
  );
};

export default BookingSuccess;
