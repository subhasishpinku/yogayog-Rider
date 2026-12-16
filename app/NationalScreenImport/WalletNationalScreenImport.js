import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import ImportTitleBar from './ImportTitleBar';

const WalletNationalScreenImport = ({ navigation, route }) => {
  const params = route?.params || {};
  const home = useContext(HomeContext) || {};
  const amount = Number(params.amount ?? params.price ?? 0) || 0;
  const [balance, setBalance] = useState(Number.isFinite(Number(params.balance)) ? Number(params.balance) : null);
  const [loading, setLoading] = useState(false);
  const afterPayment = useMemo(() => Math.max(0, (Number.isFinite(balance) ? balance : 0) - amount), [balance, amount]);

  useEffect(() => {
    if (Number.isFinite(balance)) return undefined;
    const loader = home.fetchRiderWalletBalance || home.fetchBookingWalletBalance;
    loader?.().then((value) => setBalance(Number(value || 0))).catch((error) => { console.log('[WalletNationalScreenImport] balance error:', error); setBalance(0); });
    return undefined;
  }, [balance, home.fetchBookingWalletBalance, home.fetchRiderWalletBalance]);

  const payFromWallet = async () => {
    if (!amount || balance < amount) return Alert.alert('Wallet payment', 'Insufficient wallet balance.');
    setLoading(true);
    try {
      const customerId = Number(params.customerId || params.orderPayload?.customer_id || await AsyncStorage.getItem('bookingCustomerId'));
      await home.payBookingFromWallet(amount, customerId);
      const order = await home.createBookingOrder({
        ...(params.orderPayload || {}),
        customer_id: customerId,
        order_type: 'international_import',
        service_id: 7,
        sub_service_id: 8,
        package_type_id: params.package_type_id || 1,
        pieces: Number(params.pieces || 1),
        dead_weight: Number(params.weight || params.dead_weight || 0.5),
        volumetric_weight: Number(params.volumetricWeight || params.volumetric_weight || 0),
        chargeable_weight: Math.max(Number(params.weight || params.dead_weight || 0.5), Number(params.volumetricWeight || params.volumetric_weight || 0)),
        pickup: params.pickup || params.orderPayload?.pickup,
        drop: params.drop || params.orderPayload?.drop,
        boxes: params.boxes || params.orderPayload?.boxes || [],
        pickup_date: params.pickup_date || new Date().toISOString().slice(0, 10),
        price: amount,
        amount,
        payment_method: 'WALLET',
        payment_mode: 'Pre-Paid',
      });
      navigation.replace(navigationStrings.BOOKINGSUCCESSNATIONALSCREENIMPORT, { order, amount, customerId });
    } catch (error) {
      Alert.alert('Wallet payment failed', error.response?.data?.message || error.message || 'Unable to complete wallet payment.');
    } finally { setLoading(false); }
  };

  return <View style={styles.screen}><StatusBar style="dark" backgroundColor="#FFFFFF" /><ImportTitleBar navigation={navigation} title="Wallet Payment" /><View style={styles.content}><View style={styles.balanceCard}><Text style={styles.balanceLabel}>Available Balance</Text><Text style={styles.balance}>₹{(Number.isFinite(balance) ? balance : 0).toFixed(2)}</Text></View><View style={styles.summaryCard}><View style={styles.summaryRow}><Text style={styles.summaryLabel}>Booking Amount</Text><Text style={styles.summaryValue}>₹{amount.toFixed(2)}</Text></View><View style={styles.divider}/><View style={styles.summaryRow}><Text style={styles.summaryLabel}>Balance After Payment</Text><Text style={styles.summaryValue}>₹{afterPayment.toFixed(2)}</Text></View></View></View><View style={styles.bottom}><Pressable style={[styles.payButton, (loading || balance < amount) && styles.disabled]} onPress={payFromWallet} disabled={loading || balance < amount}>{loading ? <ActivityIndicator color="#090909"/> : <Text style={styles.payText}>Pay ₹{amount.toFixed(2)} from Wallet</Text>}</Pressable></View></View>;
};

const styles = { screen: { flex: 1, backgroundColor: '#F7F5FD' }, content: { padding: 14 }, balanceCard: { padding: 20, borderRadius: 17, backgroundColor: '#000000' }, balanceLabel: { color: '#A8A8AE', fontSize: 15 }, balance: { marginTop: 8, color: '#FFFFFF', fontSize: 29, fontWeight: '900' }, summaryCard: { marginTop: 14, paddingHorizontal: 18, borderRadius: 17, backgroundColor: '#FFFFFF' }, summaryRow: { minHeight: 51, alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }, summaryLabel: { color: '#85858B', fontSize: 16 }, summaryValue: { color: '#28282E', fontSize: 16, fontWeight: '900' }, divider: { height: 1, backgroundColor: '#ECEAF0' }, bottom: { marginTop: 'auto', paddingTop: 14, paddingHorizontal: 14, paddingBottom: 55, backgroundColor: '#F7F5FD' }, payButton: { height: 58, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFC20A' }, disabled: { opacity: 0.55 }, payText: { color: '#090909', fontSize: 16, fontWeight: '900' } };

export default WalletNationalScreenImport;
