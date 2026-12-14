import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import ExportTitleBar from './ExportTitleBar';

const NationalExportPayment = ({ navigation, route }) => {
  const params = route?.params || {};
  const home = useContext(HomeContext) || {};
  const amount = Number(params.amount ?? params.price ?? 0) || 0;
  const [selected, setSelected] = useState('PICKUP');
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (home.fetchRiderWalletBalance || home.fetchBookingWalletBalance)?.().then((value) => setBalance(Number(value || 0))).catch((error) => { console.log('[National Export Payment] wallet balance error:', error); setBalance(0); });
  }, [home.fetchRiderWalletBalance, home.fetchBookingWalletBalance]);

  const processPayment = async () => {
    if (!selected || !amount) return Alert.alert('Payment', 'Select a payment method and verify amount.');
    setLoading(true);
    const customerId = Number(params.customerId || params.orderPayload?.customer_id || await AsyncStorage.getItem('bookingCustomerId'));
    const basePayload = { ...(params.orderPayload || {}), customer_id: customerId, order_type: 'international_export', service_id: 7, sub_service_id: 9, price: amount, amount, payment_method: 'ONLINE', payment_mode: 'Pre-Paid', pickup: params.pickup, drop: params.drop };
    try {
      if (balance !== null && balance >= amount) {
        await home.payBookingFromWallet(amount);
        const order = await home.createBookingOrder({ ...basePayload, payment_method: 'WALLET' });
        navigation.replace(navigationStrings.NATIONALEXPORTSUCCESSSCREEN, { order });
        return;
      }
      const stored = await AsyncStorage.getItem('authUser');
      const user = stored ? JSON.parse(stored) : {};
      console.log('[National Export Payment] BillDesk request:', { orderMasterId: customerId, userId: user.id || customerId, amount });
      const payment = await home.createRiderBillDeskPayment({ orderMasterId: customerId, userId: user.id || user.user_id || customerId, amount });
      if (!payment?.data?.links) throw new Error('BillDesk payment details were not returned.');
      navigation.navigate(navigationStrings.BILLDESKPAYMENT, { billdesk: payment.data, orderId: customerId, amount, customerId, orderPayload: basePayload, nationalExport: true });
    } catch (error) {
      Alert.alert('Payment failed', error.response?.data?.message || error.message || 'Unable to start payment.');
    } finally { setLoading(false); }
  };

  return <View style={styles.screen}><StatusBar style="dark" backgroundColor="#FFFFFF" /><View style={styles.hero}><ExportTitleBar navigation={navigation} title="Payment" /><Text style={styles.secured}>Secured by BillDesk</Text><View style={styles.amountCard}><View><Text style={styles.amountLabel}>Amount Due</Text><Text style={styles.amount}>Rs {amount.toFixed(2)}</Text></View><Text style={styles.cardIcon}>▣</Text></View></View><ScrollView contentContainerStyle={styles.content}><View style={styles.info}><Text style={styles.lock}>▣</Text><Text style={styles.infoText}>Payments processed by <Text style={styles.strong}>BillDesk</Text> · 256-bit SSL encryption.</Text></View><Text style={styles.sectionTitle}>Select Payment Method</Text><Pressable style={styles.methodCard} onPress={() => setSelected('PICKUP')}><Text style={styles.methodIcon}>▯</Text><View style={styles.methodCopy}><Text style={styles.methodTitle}>Pay at Pickup</Text><Text style={styles.methodMeta}>UPI / Card / Net Banking</Text></View><Text style={styles.arrow}>{selected === 'PICKUP' ? '✓' : '›'}</Text></Pressable>{balance !== null ? <Text style={styles.balance}>Wallet balance: Rs {balance.toFixed(2)}{balance < amount ? ' · BillDesk will open' : ''}</Text> : null}</ScrollView><View style={styles.bottom}><Pressable style={[styles.processButton, loading && { opacity: 0.65 }]} onPress={processPayment} disabled={loading}>{loading ? <ActivityIndicator color="#090909" /> : <Text style={styles.processText}>Process Payment →</Text>}</Pressable></View></View>;
};

  const styles = { screen: { flex: 1, backgroundColor: '#F7F5FD' }, hero: { backgroundColor: '#080808', paddingBottom: 22 }, secured: { paddingHorizontal: 20, color: '#D8D5E0', fontSize: 14 }, amountCard: { margin: 16, marginBottom: 0, padding: 16, borderRadius: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#3642B0' }, amountLabel: { color: '#BFC5FF', fontSize: 14 }, amount: { marginTop: 4, color: '#FFFFFF', fontSize: 23, fontWeight: '900' }, cardIcon: { padding: 10, borderRadius: 8, backgroundColor: '#FFC20A', color: '#151515', fontSize: 22 }, content: { padding: 16, paddingBottom: 100 }, info: { padding: 12, flexDirection: 'row', alignItems: 'center', borderRadius: 10, backgroundColor: '#F0F0FF' }, lock: { marginRight: 10, fontSize: 20 }, infoText: { flex: 1, color: '#77777F', fontSize: 12 }, strong: { color: '#243578', fontWeight: '900' }, sectionTitle: { marginVertical: 18, color: '#23232A', fontSize: 18, fontWeight: '900' }, methodCard: { minHeight: 72, padding: 14, alignItems: 'center', flexDirection: 'row', borderRadius: 17, backgroundColor: '#FFFFFF', elevation: 2 }, methodIcon: { width: 42, height: 42, paddingTop: 8, borderRadius: 10, backgroundColor: '#E1FAFB', color: '#12AEB2', textAlign: 'center', fontSize: 25 }, methodCopy: { flex: 1, marginLeft: 12 }, methodTitle: { color: '#22222A', fontSize: 16, fontWeight: '900' }, methodMeta: { marginTop: 4, color: '#8B8B92' }, arrow: { color: '#172A66', fontSize: 23, fontWeight: '900' }, balance: { marginTop: 14, color: '#77777F' }, bottom: { paddingTop: 12, paddingHorizontal: 12, paddingBottom: 60, backgroundColor: '#F7F5FD' }, processButton: { height: 58, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFC20A' }, processText: { color: '#090909', fontSize: 17, fontWeight: '900' } };

export default NationalExportPayment;
