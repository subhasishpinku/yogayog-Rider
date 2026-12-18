import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from '../BikeScreen/styles/styles';
import colors from '../BikeScreen/styles/colors';
import { orderLocation, serviceId, subServiceId, packageTypeId } from './nationalUtils';

const PaymentNationalScreen = ({ navigation, route }) => {
  const params = route?.params || {};
  const home = useContext(HomeContext) || {};
  const amount = Number(params.amount || params.price || 0);
  const [balance, setBalance] = useState(null);
  const [selected, setSelected] = useState('PICKUP');
  const [loading, setLoading] = useState(false);
  useEffect(() => { home.fetchBookingWalletBalance?.().then((value) => setBalance(Number(value || 0))).catch((error) => { console.log('[National Payment] wallet error:', error); setBalance(0); }); }, [home.fetchBookingWalletBalance]);
  const basePayload = { ...(params.orderPayload || {}), customer_id: Number(params.customerId || params.orderPayload?.customer_id), order_type: 'domestic', service_id: serviceId, sub_service_id: subServiceId, package_type_id: packageTypeId, price: amount, amount, payment_method: 'ONLINE', payment_mode: 'Pre-Paid', pickup: orderLocation(params.pickup), drop: orderLocation(params.drop) };
  const process = async () => {
    if (!selected || !amount) return Alert.alert('Payment', 'Select a payment method and verify amount.');
    setLoading(true);
    try {
      if (balance !== null && balance >= amount) {
        const customerId = Number(params.customerId || await AsyncStorage.getItem('bookingCustomerId'));
        await home.payBookingFromWallet(amount, customerId);
        const order = await home.createBookingOrder({ ...basePayload, customer_id: customerId, payment_method: 'WALLET' });
        navigation.replace(navigationStrings.NATIONALSUCCESSSCREEN, { order, amount, customerId });
        return;
      }
      const stored = await AsyncStorage.getItem('authUser');
      const user = stored ? JSON.parse(stored) : {};
      const customerId = Number(params.customerId || await AsyncStorage.getItem('bookingCustomerId'));
      const payment = await home.createRiderBillDeskPayment({ orderMasterId: customerId, userId: user.id || user.user_id || customerId, amount });
      const billdesk = payment?.data || payment?.gatewayResponse || payment;
      if (!billdesk?.links) throw new Error('BillDesk payment details were not returned.');
      navigation.navigate(navigationStrings.BILLDESKPAYMENT, { billdesk, orderId: customerId, amount, customerId, orderPayload: basePayload, nationalDomestic: true });
    } catch (error) { Alert.alert('Payment failed', error.response?.data?.message || error.message || 'Unable to start payment.'); } finally { setLoading(false); }
  };
  return <View style={styles.screen}><StatusBar style="dark" backgroundColor={colors.white}/><View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>Payment</Text><View style={styles.titleBarSpacer}/></View><View style={styles.paymentHero}><View style={styles.paymentAmountCard}><View><Text style={styles.paymentAmountLabel}>Amount due</Text><Text style={styles.paymentAmount}>Rs {amount.toFixed(2)}</Text></View><Text style={styles.paymentCardIcon}>▣</Text></View></View><ScrollView contentContainerStyle={styles.content}><View style={styles.paymentInfo}><Text style={styles.paymentLock}>▣</Text><Text style={styles.paymentInfoText}>Payments processed by <Text style={styles.paymentInfoStrong}>BillDesk</Text> · 256-bit SSL encryption.</Text></View><Text style={styles.paymentSectionTitle}>Select Payment Method</Text><Pressable style={styles.paymentMethods} onPress={() => setSelected('PICKUP')}><View style={styles.paymentMethodRow}><Text style={styles.paymentMethodIcon}>▯</Text><View style={styles.paymentMethodCopy}><Text style={styles.paymentMethodTitle}>Pay at Pickup</Text><Text style={styles.paymentMethodMeta}>UPI / Card / Net Banking</Text></View><View style={[styles.paymentCheck, selected === 'PICKUP' && styles.paymentCheckSelected]}>{selected === 'PICKUP' && <Text style={styles.paymentCheckText}>✓</Text>}</View></View></Pressable>{balance !== null && <Text style={styles.confirmLabel}>Wallet balance: Rs {balance.toFixed(2)} {balance < amount ? ' · BillDesk will open' : ''}</Text>}</ScrollView><View style={styles.bottomBar}><Pressable style={[styles.primaryButton, loading && styles.disabledButton]} onPress={process} disabled={loading}>{loading ? <ActivityIndicator color="#080808"/> : <Text style={styles.primaryButtonText}>Process Payment →</Text>}</Pressable></View></View>;
};

export default PaymentNationalScreen;
