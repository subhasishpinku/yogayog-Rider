import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import ImportTitleBar from './ImportTitleBar';

const amountOf = (rate) => Number(rate?.price ?? rate?.final_price ?? rate?.total ?? rate?.amount ?? 0) || 0;
const courierName = (rate) => rate?.carrier_name || rate?.carrierName || rate?.courier_name || rate?.name || 'Courier';
const deliveryTime = (rate) => rate?.delivery_time || rate?.deliveryTime || rate?.estimated_delivery || '5-7 business days';
const serviceMode = (rate) => rate?.service_mode || rate?.serviceMode || rate?.service_type || 'Express';

const ChooseCourierNationalScreenImport = ({ navigation, route }) => {
  const params = route?.params || {};
  const home = useContext(HomeContext) || {};
  const fetchBookingRates = home.fetchBookingRates;
  const [loadedRates, setLoadedRates] = useState(params.rates || []);
  const [loading, setLoading] = useState(!params.rates);
  const [selected, setSelected] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMode, setPaymentMode] = useState(params.paymentMode || params.payment_mode || 'Pre-Paid');
  const [paymentModeReady, setPaymentModeReady] = useState(Boolean(params.paymentMode || params.payment_mode));
  const rates = useMemo(() => [...loadedRates].sort((a, b) => amountOf(a) - amountOf(b)), [loadedRates]);
  const isPrepaid = String(paymentMode).toLowerCase().replace(/[\s_-]/g, '') === 'prepaid';
  const paymentModeLabel = isPrepaid ? 'Pre-Paid' : 'Post-Paid';

  useEffect(() => {
    if (params.paymentMode || params.payment_mode) return undefined;
    AsyncStorage.multiGet(['paymentMode', 'bookingCustomerPaymentMode', 'bookingCustomer']).then((values) => {
      const customer = values[2][1] ? JSON.parse(values[2][1]) : {};
      const storedMode = values[0][1] || values[1][1] || customer.payment_mode || 'Pre-Paid';
      const normalizedMode = String(storedMode).toLowerCase().replace(/[\s_-]/g, '') === 'postpaid' ? 'Post-Paid' : 'Pre-Paid';
      setPaymentMode(normalizedMode);
      setPaymentModeReady(true);
      console.log('[ChooseCourierNationalScreenImport] payment mode loaded from AsyncStorage:', { storedMode, normalizedMode });
    }).catch((error) => {
      console.log('[ChooseCourierNationalScreenImport] payment mode error:', error);
      setPaymentModeReady(true);
    });
    return undefined;
  }, [params.paymentMode, params.payment_mode]);

  useEffect(() => {
    if (params.rates || !fetchBookingRates || !paymentModeReady) return undefined;
    let active = true;
    (async () => {
      try {
        // Rate calculation accepts only `prepaid` as payment_type. The actual
        // customer mode is carried separately in payment_mode.
        const payload = { service_id: 7, sub_service_id: 8, type: 'import', package_type_id: 1, weight: Number(params.weight || 0.5), pickup_pincode: String(params.pickup?.pincode || '').trim(), delivery_pincode: String(params.drop?.pincode || '').trim(), pickup_lat: params.pickup?.lat || 0, pickup_lng: params.pickup?.lng || 0, drop_lat: params.drop?.lat || 0, drop_lng: params.drop?.lng || 0, country: String(params.pickup?.country || '').trim(), destination: 'India', payment_type: 'prepaid', payment_mode: paymentModeLabel, rate_type: 'forward' };
        console.log('[ChooseCourierNationalScreenImport] rates request:', payload, 'customerId:', params.customerId);
        const response = await fetchBookingRates(payload, params.customerId);
        if (active) setLoadedRates(response?.rates || []);
      } catch (error) {
        console.log('[ChooseCourierNationalScreenImport] rates error:', error);
        if (active) Alert.alert('Courier rates', error.message || 'Unable to calculate courier rates.');
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [fetchBookingRates, isPrepaid, paymentModeLabel, params.customerId, params.drop, params.pickup, params.rates, params.weight, paymentModeReady]);

  const selectCourier = async (index) => {
    setSelected(index);
    const rate = rates[index];
    if (!rate) return;
    const price = amountOf(rate);
    const storedCustomerId = params.customerId || await AsyncStorage.getItem('bookingCustomerId') || await AsyncStorage.getItem('customerId');
    const customerId = Number(storedCustomerId);
    if (!Number.isInteger(customerId) || customerId <= 0) {
      Alert.alert('Customer details', 'Customer ID is missing. Please select the customer again.');
      return;
    }
    const orderPayload = { customer_id: customerId, order_type: 'international_import', service_id: 7, sub_service_id: 8, package_type_id: 1, payment_method: 'ONLINE', payment_mode: paymentModeLabel, price, pieces: params.pieces || 1, dead_weight: params.weight || 0.5, volumetric_weight: params.volumetricWeight || 0, chargeable_weight: Math.max(Number(params.weight || 0), Number(params.volumetricWeight || 0)), boxes: params.boxes || [], pickup_date: new Date().toISOString().slice(0, 10), pickup: params.pickup, drop: params.drop, courier_name: courierName(rate), courier_code: serviceMode(rate) };
    console.log('[ChooseCourierNationalScreenImport] order customer_id:', customerId);
    if (isPrepaid) {
      navigation.navigate(navigationStrings.CONFIRMORDERNATIONALSCREENIMPORT, { ...params, rate, price, paymentMode, courierName: courierName(rate), courierCode: serviceMode(rate), orderPayload });
      return;
    }
    if (!home.createPostpaidBookingOrderDirect || submitting) return;
    setSubmitting(true);
    try {
      const postpaidPayload = { ...orderPayload };
      delete postpaidPayload.payment_method;
      delete postpaidPayload.payment_mode;
      delete postpaidPayload.price;
      delete postpaidPayload.amount;
      const created = await home.createPostpaidBookingOrderDirect(postpaidPayload);
      console.log('[ChooseCourierNationalScreenImport] postpaid order created:', created);
      navigation.replace(navigationStrings.DASHBOARDSCREEN);
    } catch (error) {
      console.log('[ChooseCourierNationalScreenImport] postpaid order error:', error);
      Alert.alert('Post-paid booking', error.message || 'Unable to create post-paid booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return <View style={styles.screen}>
    <StatusBar style="dark" backgroundColor="#FFFFFF" />
    <ImportTitleBar navigation={navigation} title="Choose Courier" />
    <View style={styles.routeSummary}><Text style={styles.summaryRoute}>{params.pickup?.city || 'Southport'} → {params.drop?.country || 'Australia'} · {params.weight || 0.5} kg</Text></View>
    <View style={styles.packageSummary}><Text style={styles.packageLabel}>PACKAGE</Text><View><Text style={styles.summaryWeight}>{params.weight || 0.5} kg - Express</Text><Text style={styles.packageRoute}>{params.pickup?.city || 'Southport'} → {params.drop?.country || 'Australia'}</Text></View><Pressable onPress={() => navigation.goBack()}><Text style={styles.edit}>Edit</Text></Pressable></View>
    <ScrollView contentContainerStyle={styles.content}>{loading ? <ActivityIndicator color="#FFC20A" size="large" style={{ margin: 30 }} /> : <><View style={styles.availableRow}><Text style={styles.available}>{rates.length} options available</Text><Text style={styles.cheapest}>Cheapest first</Text></View>{rates.map((rate, index) => <Pressable key={`${courierName(rate)}-${index}`} style={[styles.courierCard, selected === index && styles.selectedCard, submitting && { opacity: 0.6 }]} onPress={() => selectCourier(index)} disabled={submitting}><View style={[styles.logo, { backgroundColor: index === 0 ? '#FF5A51' : '#FF6A18' }]}><Text style={styles.logoText}>{serviceMode(rate).slice(0, 6)}</Text></View><View style={styles.courierCopy}><Text style={styles.courierName}>{courierName(rate)}</Text><Text style={styles.delivery}>{deliveryTime(rate)}</Text><View style={styles.tags}><Text style={styles.tag}>{serviceMode(rate)}</Text><Text style={styles.tag}>{isPrepaid ? 'Prepaid' : 'Postpaid'}</Text><Text style={styles.tag}>Door Pickup</Text></View><Text style={styles.zone}>Zone {rate.zone ?? rate.zone_name ?? '6'}</Text></View><View style={styles.fare}>{submitting && selected === index ? <ActivityIndicator color="#172A66" /> : <><Text style={styles.fareText}>Rs {amountOf(rate).toFixed(2)}</Text><Text style={styles.selectText}>{selected === index ? (isPrepaid ? 'Selected' : 'Creating…') : 'Select →'}</Text></>}</View></Pressable>)}{!rates.length ? <Text style={styles.empty}>No courier rates available</Text> : null}<Text style={styles.note}>All prices include 18% GST. Fuel surcharge and additional fees may apply.</Text></>}</ScrollView>
  </View>;
};

const styles = { screen: { flex: 1, backgroundColor: '#F7F5FD' }, routeSummary: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 10, backgroundColor: '#000000' }, summaryRoute: { color: '#D1D1E5', fontSize: 15 }, packageSummary: { minHeight: 74, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFFFF' }, packageLabel: { color: '#222', fontSize: 12, fontWeight: '800' }, summaryWeight: { color: '#172A66', fontSize: 16, fontWeight: '800' }, packageRoute: { color: '#85858A', marginTop: 3 }, edit: { marginLeft: 'auto', color: '#6B4E89', fontWeight: '800', fontSize: 16 }, content: { padding: 14, paddingBottom: 30 }, availableRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }, available: { color: '#777' }, cheapest: { color: '#172A66', fontWeight: '800' }, courierCard: { minHeight: 150, marginBottom: 12, padding: 12, flexDirection: 'row', borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 2 }, selectedCard: { borderWidth: 2, borderColor: '#F1C40F' }, logo: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, logoText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' }, courierCopy: { flex: 1, marginLeft: 10 }, courierName: { color: '#18265B', fontSize: 17, fontWeight: '900' }, delivery: { color: '#85858A', marginTop: 3 }, tags: { flexDirection: 'row', gap: 5, marginTop: 9 }, tag: { paddingHorizontal: 7, paddingVertical: 4, borderRadius: 9, backgroundColor: '#E4F7E8', color: '#568563', fontSize: 11 }, zone: { marginTop: 17, color: '#888' }, fare: { alignItems: 'flex-end', justifyContent: 'space-between' }, fareText: { color: '#182B6B', fontSize: 19, fontWeight: '900' }, selectText: { color: '#182B6B', fontWeight: '800' }, note: { marginTop: 12, padding: 14, borderRadius: 9, backgroundColor: '#EFF0FF', color: '#56638D', lineHeight: 19 }, empty: { padding: 20, textAlign: 'center', color: '#777' } };

export default ChooseCourierNationalScreenImport;
