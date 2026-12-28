import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useHome } from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';

const quickAmounts = [500, 1000, 2000, 5000];

const WalletTopUp = () => {
  const navigation = useNavigation();
  const { fetchRiderWalletBalance, walletBalance, createRiderBillDeskPayment, riderProfile } = useHome();
  const [amount, setAmount] = useState('1000');
  const [isPaying, setIsPaying] = useState(false);
  const [bookingCustomerId, setBookingCustomerId] = useState('');
  const [bookingCustomer, setBookingCustomer] = useState(null);

  useEffect(() => {
    fetchRiderWalletBalance?.().catch(() => {});
  }, [fetchRiderWalletBalance]);

  useEffect(() => {
    AsyncStorage.getItem('bookingCustomerId')
      .then((id) => {
        setBookingCustomerId(id || '');
        console.log('[WalletTopUp] bookingCustomerId:', id);
      })
      .catch((error) => console.log('[WalletTopUp] bookingCustomerId load error:', error));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('bookingCustomer')
      .then((storedCustomer) => {
        if (!storedCustomer) return;
        const customer = JSON.parse(storedCustomer);
        setBookingCustomer(customer);
        console.log('[WalletTopUp] customer details:', { id: customer.id, name: customer.name, mobile: customer.mobile });
      })
      .catch((error) => console.log('[WalletTopUp] bookingCustomer load error:', error));
  }, []);

  const startTopUpPayment = async () => {
    const topUpAmount = Number(amount);
    if (!Number.isFinite(topUpAmount) || topUpAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid top-up amount.');
      return;
    }
    try {
      setIsPaying(true);
      const storedUserValue = await AsyncStorage.getItem('authUser');
      const storedUser = storedUserValue ? JSON.parse(storedUserValue) : {};
      const riderId = riderProfile?.id || riderProfile?.user_id || storedUser.id || storedUser.user_id || storedUser.userId;
      const customerId = Number(bookingCustomerId || bookingCustomer?.id || storedUser.customer_id || storedUser.customerId);
      if (!Number.isInteger(customerId) || customerId <= 0) throw new Error('Customer ID is missing. Please select the customer again.');
      if (!riderId) throw new Error('Rider user ID is missing.');
      console.log('[Wallet Top-up] BillDesk request:', { customerId, orderMasterId: customerId, userId: riderId, amount: topUpAmount });
      const payment = await createRiderBillDeskPayment({ orderMasterId: customerId, userId: riderId, amount: topUpAmount });
      if (!payment?.data?.links) throw new Error('BillDesk payment details were not returned.');
      navigation.navigate(navigationStrings.BILLDESKPAYMENT, { billdesk: payment.data, orderId: `WALLET_TOPUP_${Date.now()}`, amount: topUpAmount, customerId, walletTopUp: true });
    } catch (error) {
      console.log('[Wallet Top-up] BillDesk error:', error.response?.data || error.message);
      Alert.alert('Payment failed', error.response?.data?.message || error.message || 'Unable to start BillDesk payment.');
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}><Text style={styles.backText}>‹</Text></Pressable>
        <Text style={styles.title}>Wallet Top-up</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>CURRENT BALANCE</Text>
          <Text style={styles.balanceValue}>₹{Number(walletBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
        </View>
        <Text style={styles.sectionLabel}>Quick Select</Text>
        <View style={styles.quickRow}>{quickAmounts.map((value) => <Pressable key={value} style={[styles.quickButton, amount === String(value) && styles.quickButtonSelected]} onPress={() => setAmount(String(value))}><Text style={styles.quickText}>₹{value}</Text></Pressable>)}</View>
        <Text style={styles.fieldLabel}>ENTER TOP-UP AMOUNT</Text>
        <View style={styles.amountInputWrap}><Text style={styles.rupee}>₹</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="number-pad" style={styles.amountInput} /></View>
        <View style={styles.securityNote}><Text style={styles.securityText}>🔒 Payments via BillDesk – PCI DSS secured</Text></View>
        <Pressable style={[styles.paymentButton, isPaying && { opacity: 0.65 }]} onPress={startTopUpPayment} disabled={isPaying}>
          {isPaying ? <ActivityIndicator color="#16296E" /> : <Text style={styles.paymentButtonText}>Proceed to Payment →</Text>}
        </Pressable>
      </ScrollView>
    </View>
  );
};

const styles = {
  screen: { flex: 1, backgroundColor: '#F7F6FC' },
  header: { height: 70, marginTop: 8, paddingHorizontal: 14, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', elevation: 8, shadowColor: '#000000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.2, shadowRadius: 8 },
  backButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backText: { color: '#080808', fontSize: 34, lineHeight: 36 },
  title: { marginLeft: 8, color: '#080808', fontSize: 18, fontWeight: '900' },
  content: { padding: 16, paddingBottom: 30 },
  balanceCard: { height: 116, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 3 },
  balanceLabel: { color: '#9999A2', fontSize: 12, fontWeight: '800' },
  balanceValue: { marginTop: 8, color: '#263C91', fontSize: 36, fontWeight: '900' },
  sectionLabel: { marginTop: 22, color: '#222222', fontSize: 17, fontWeight: '900' },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  quickButton: { width: '23%', height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 25, backgroundColor: '#FFFFFF' },
  quickButtonSelected: { borderWidth: 2, borderColor: '#263C91' },
  quickText: { color: '#263C91', fontSize: 14, fontWeight: '900' },
  fieldLabel: { marginTop: 22, color: '#888893', fontSize: 12, fontWeight: '800' },
  amountInputWrap: { height: 72, flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingHorizontal: 16, borderWidth: 1.5, borderColor: '#263C91', borderRadius: 16, backgroundColor: '#FFFFFF' },
  rupee: { color: '#33333A', fontSize: 22, fontWeight: '800' },
  amountInput: { flex: 1, marginLeft: 8, padding: 0, color: '#222222', fontSize: 24, fontWeight: '900' },
  securityNote: { marginTop: 14, padding: 14, backgroundColor: '#F0F0FA' },
  securityText: { color: '#A4A4AF', fontSize: 13 },
  paymentButton: { height: 60, alignItems: 'center', justifyContent: 'center', marginTop: 28, borderRadius: 30, backgroundColor: '#FFC400' },
  paymentButtonText: { color: '#16296E', fontSize: 17, fontWeight: '900' },
};

export default WalletTopUp;
