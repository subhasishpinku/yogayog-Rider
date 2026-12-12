import React, { useContext, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';
import colors from './styles/colors';

const addressPayload = (location = {}) => ({ name: location.name || '', mobile: location.mobile || '', address: location.address || '', house_no: location.houseNo || '', city: location.city || '', state: location.state || '', pincode: location.pincode || '', lat: location.lat, lng: location.lng, country: 'India' });

const PaymentBikeScreen = ({ navigation, route }) => {
  const { createBookingPayment, createRiderBillDeskPayment } = useContext(HomeContext) || {};
  const { rate = {}, pickup = {}, drop = {}, customerId, instructions = '' } = route?.params || {};
  const amount = Number(rate.price || 0);
  const [loading, setLoading] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);

  const processPayment = async () => {
    if (!selectedPaymentMethod) {
      Alert.alert('Select payment method', 'Please select Pay at Pickup or Pay at Drop first.');
      return;
    }
    if (!amount) { Alert.alert('Payment unavailable', 'The booking amount is missing.'); return; }
    setLoading(true);
    try {
      const storedCustomerId = await AsyncStorage.getItem('bookingCustomerId');
      const resolvedCustomerId = Number(customerId || storedCustomerId);
      if (!Number.isInteger(resolvedCustomerId) || resolvedCustomerId <= 0) {
        Alert.alert('Customer details missing', 'Please select the customer again before payment.');
        return;
      }
      const payload = { customerId: resolvedCustomerId, order_type: 'local', payment_method: selectedPaymentMethod, price: amount, amount, pieces: 1, package_type_id: 1, service_id: 1, sub_service_id: 2, pickup_date: new Date().toISOString().slice(0, 10), delivery_instructions: instructions, pickup: addressPayload(pickup), drop: addressPayload(drop) };
      if (selectedPaymentMethod === 'DROP') {
        const order = await createBookingPayment({ ...payload, payment_method: 'COD' });
        console.log('[Bike Payment] POST rider/payment/create-agent COD customerId:', resolvedCustomerId);
        navigation.replace(navigationStrings.BOOKINGSUCCESS, { order });
        return;
      }
      const storedUserValue = await AsyncStorage.getItem('authUser');
      const storedUser = storedUserValue ? JSON.parse(storedUserValue) : {};
      const userId = route?.params?.userId || storedUser.id || storedUser.user_id || storedUser.userId || resolvedCustomerId;
      const orderMasterId = route?.params?.orderMasterId || route?.params?.orderId || resolvedCustomerId;
      console.log('[Bike Payment] createRiderBillDeskPayment request:', { orderMasterId, userId, amount });
      const payment = await createRiderBillDeskPayment({ orderMasterId, userId, amount });
      console.log('[Bike BillDesk] payment response:', payment);
      if (!payment?.data?.links) { Alert.alert('Payment unavailable', 'BillDesk did not return valid payment details.'); return; }
      navigation.navigate(navigationStrings.BILLDESKPAYMENT, { billdesk: payment.data, orderId: orderMasterId, amount, customerId: resolvedCustomerId, pickup, drop });
    } catch (error) {
      Alert.alert('Payment failed', error.response?.data?.message || error.message || 'Unable to start BillDesk payment.');
    } finally { setLoading(false); }
  };

  return <View style={styles.screen}>
    <StatusBar style="light" backgroundColor={colors.background} translucent={false} />
    <View style={styles.paymentHero}><View style={styles.paymentHeaderRow}><Pressable style={styles.backButton} onPress={() => navigation.goBack()}><Text style={styles.backText}>‹</Text></Pressable><View><Text style={styles.paymentTitle}>Payment</Text><Text style={styles.paymentSubtitle}>Secured by BillDesk</Text></View></View><View style={styles.paymentAmountCard}><View><Text style={styles.paymentAmountLabel}>Amount due</Text><Text style={styles.paymentAmount}>₹ {amount.toFixed(2)}</Text></View><Text style={styles.paymentCardIcon}>▣</Text></View></View>
    <ScrollView contentContainerStyle={styles.content}><View style={styles.paymentInfo}><Text style={styles.paymentLock}>▣</Text><Text style={styles.paymentInfoText}>Payments processed by <Text style={styles.paymentInfoStrong}>BillDesk</Text> · 256-bit SSL encryption.</Text></View><Text style={styles.paymentSectionTitle}>Select Payment Method</Text><View style={styles.paymentMethods}><Pressable style={styles.paymentMethodRow} onPress={() => setSelectedPaymentMethod('PICKUP')}><Text style={styles.paymentMethodIcon}>▯</Text><View style={styles.paymentMethodCopy}><Text style={styles.paymentMethodTitle}>Pay at Pickup</Text><Text style={styles.paymentMethodMeta}>UPI / Card / Net Banking</Text></View><View style={[styles.paymentCheck, selectedPaymentMethod === 'PICKUP' && styles.paymentCheckSelected]}>{selectedPaymentMethod === 'PICKUP' && <Text style={styles.paymentCheckText}>✓</Text>}</View></Pressable><View style={styles.paymentMethodDivider} /><Pressable style={styles.paymentMethodRow} onPress={() => setSelectedPaymentMethod('DROP')}><Text style={styles.paymentMethodIcon}>▣</Text><View style={styles.paymentMethodCopy}><Text style={styles.paymentMethodTitle}>Pay at Drop</Text><Text style={styles.paymentMethodMeta}>Cash / UPI</Text></View><View style={[styles.paymentCheck, selectedPaymentMethod === 'DROP' && styles.paymentCheckSelected]}>{selectedPaymentMethod === 'DROP' && <Text style={styles.paymentCheckText}>✓</Text>}</View></Pressable></View></ScrollView>
    <View style={styles.bottomBar}><Pressable style={[styles.primaryButton, (loading || !selectedPaymentMethod) && styles.disabledButton]} disabled={loading} onPress={processPayment}>{loading ? <ActivityIndicator color="#080808" /> : <Text style={styles.primaryButtonText}>Process Payment →</Text>}</Pressable></View>
  </View>;
};

export default PaymentBikeScreen;
