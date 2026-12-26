import React, { useContext, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';

const PaymentTruckScreen = ({ navigation, route }) => {
  const { rate = {}, pickup = {}, drop = {}, instructions = '', customerId } = route?.params || {};
  const amount = Number(rate.price || 0);
  const { createBookingOrder, createRiderBillDeskPayment } = useContext(HomeContext) || {};
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const processPayment = async () => {
    if (!selected) { Alert.alert('Select payment method', 'Please select a payment method first.'); return; }
    setLoading(true);
    try {
      const storedCustomerId = await AsyncStorage.getItem('bookingCustomerId');
      const resolvedCustomerId = Number(customerId || storedCustomerId);
      if (!Number.isInteger(resolvedCustomerId) || resolvedCustomerId <= 0) throw new Error('Customer ID is missing.');
      const payload = { customer_id: resolvedCustomerId, order_type: 'local', payment_method: selected, price: amount, amount, pieces: 1, package_type_id: 1, service_id: 1, sub_service_id: 3, pickup_date: new Date().toISOString().slice(0, 10), delivery_instructions: instructions, pickup, drop };
      if (selected === 'DROP') {
        const codPayload = { ...payload, payment_method: 'COD' };
        console.log('[Truck Payment] COD order request payload:', codPayload);
        const order = await createBookingOrder(codPayload);
        console.log('[Truck Payment] COD order response:', order);
        navigation.replace(navigationStrings.BOOKINGTRUCKSUCCESSSCREEN, { order, customerId: resolvedCustomerId });
        return;
      }
      const storedUserValue = await AsyncStorage.getItem('authUser');
      const storedUser = storedUserValue ? JSON.parse(storedUserValue) : {};
      const userId = route?.params?.userId || storedUser.id || storedUser.user_id || storedUser.userId || resolvedCustomerId;
      const orderMasterId = route?.params?.orderMasterId || route?.params?.orderId || resolvedCustomerId;
      const payment = await createRiderBillDeskPayment({ orderMasterId, userId, amount });
      if (!payment?.data?.links) throw new Error('BillDesk did not return valid payment details.');
      navigation.navigate(navigationStrings.BILLDESKPAYMENT, { billdesk: payment.data, orderId: orderMasterId, amount, customerId: resolvedCustomerId, pickup, drop });
    } catch (error) { Alert.alert('Payment failed', error.response?.data?.message || error.message || 'Unable to start payment.'); }
    finally { setLoading(false); }
  };

  return <View style={styles.screen}><StatusBar style="light" backgroundColor="#101010" /><View style={styles.paymentHero}><View style={styles.paymentHeaderRow}><Pressable style={styles.paymentBack} onPress={() => navigation.goBack()}><Text style={styles.paymentBackText}>‹</Text></Pressable><View><Text style={styles.paymentTitle}>Payment</Text><Text style={styles.paymentSubtitle}>Secured by BillDesk</Text></View></View><View style={styles.paymentAmountCard}><View><Text style={styles.paymentAmountLabel}>Amount due</Text><Text style={styles.paymentAmount}>₹ {amount.toFixed(2)}</Text></View><Text style={styles.paymentCardIcon}>▣</Text></View></View><ScrollView contentContainerStyle={styles.content}><Text style={styles.paymentSectionTitle}>Select Payment Method</Text><View style={styles.paymentMethods}><Pressable accessibilityRole="radio" accessibilityState={{ selected: selected === 'PICKUP' }} style={styles.paymentRow} onPress={() => { console.log('[Truck Payment] selected: PICKUP'); setSelected('PICKUP'); }}><Text style={styles.paymentIcon}>▯</Text><View style={styles.paymentCopy}><Text style={styles.paymentMethodTitle}>Pay at Pickup</Text><Text style={styles.paymentMethodMeta}>UPI / Card / Net Banking</Text></View><View style={[styles.paymentCheck, selected === 'PICKUP' && styles.paymentCheckSelected]}>{selected === 'PICKUP' && <Text style={styles.paymentCheckText}>✓</Text>}</View></Pressable><View style={styles.paymentDivider} /><Pressable accessibilityRole="radio" accessibilityState={{ selected: selected === 'DROP' }} style={styles.paymentRow} onPress={() => { console.log('[Truck Payment] selected: DROP'); setSelected('DROP'); }}><Text style={styles.paymentIcon}>▣</Text><View style={styles.paymentCopy}><Text style={styles.paymentMethodTitle}>Pay at Drop</Text><Text style={styles.paymentMethodMeta}>Cash / UPI</Text></View><View style={[styles.paymentCheck, selected === 'DROP' && styles.paymentCheckSelected]}>{selected === 'DROP' && <Text style={styles.paymentCheckText}>✓</Text>}</View></Pressable></View></ScrollView><View style={styles.bottom}><Pressable style={[styles.button, (loading || !selected) && { opacity: .6 }]} onPress={processPayment} disabled={loading}>{loading ? <ActivityIndicator color="#080808" /> : <Text style={styles.buttonText}>Process Payment →</Text>}</Pressable></View></View>;
};

export default PaymentTruckScreen;
