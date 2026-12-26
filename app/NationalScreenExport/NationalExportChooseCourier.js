import React, { useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import ExportTitleBar from './ExportTitleBar';

const amountOf = (rate) => Number(rate?.price ?? rate?.final_price ?? rate?.total ?? rate?.amount ?? 0) || 0;
const courierName = (rate) => rate?.carrier_name || rate?.carrierName || rate?.courier_name || rate?.name || 'Courier';
const deliveryTime = (rate) => rate?.delivery_time || rate?.deliveryTime || rate?.estimated_delivery || '5-7 business days';
const serviceMode = (rate) => rate?.service_mode || rate?.serviceMode || rate?.service_type || 'Express';

const NationalExportChooseCourier = ({ navigation, route }) => {
  const params = route?.params || {};
  const home = useContext(HomeContext) || {};
  const [loadedRates, setLoadedRates] = useState(params.rates || []);
  const [loading, setLoading] = useState(!params.rates);
  const [selected, setSelected] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMode, setPaymentMode] = useState(params.paymentMode || params.payment_mode || 'Pre-Paid');
  const rates = useMemo(() => [...loadedRates].sort((a, b) => amountOf(a) - amountOf(b)), [loadedRates]);
  const isPostPaid = String(paymentMode).toLowerCase().replace(/[\s_-]/g, '') === 'postpaid';

  useEffect(() => {
    if (params.paymentMode || params.payment_mode) return undefined;
    Promise.all([
      AsyncStorage.getItem('paymentMode'),
      AsyncStorage.getItem('bookingCustomerPaymentMode'),
      AsyncStorage.getItem('bookingCustomer'),
    ]).then(([storedPaymentMode, storedCustomerPaymentMode, stored]) => {
      const customer = stored ? JSON.parse(stored) : {};
      const resolvedPaymentMode = storedPaymentMode || storedCustomerPaymentMode || customer?.payment_mode;
      if (resolvedPaymentMode) {
        setPaymentMode(resolvedPaymentMode);
        console.log('[NationalExportChooseCourier] payment mode:', resolvedPaymentMode);
      }
    }).catch((error) => console.log('[NationalExportChooseCourier] payment mode load error:', error));
    return undefined;
  }, [params.paymentMode, params.payment_mode]);

  useEffect(() => {
    if (params.rates || !home.fetchBookingRates) return undefined;
    let active = true;
    (async () => {
      try {
        const storedCustomerValue = await AsyncStorage.getItem('bookingCustomer');
        const storedCustomer = storedCustomerValue ? JSON.parse(storedCustomerValue) : {};
        const pickupPincode = String(params.pickup?.pincode ?? params.pickup?.pin ?? storedCustomer.pin ?? storedCustomer.pincode ?? '').trim();
        if (!pickupPincode) throw new Error('Pickup pincode is missing. Please select the pickup address again.');
        const payload = {
          service_id: 7,
          sub_service_id: 9,
          type: 'export',
          package_type_id: 1,
          weight: Number(params.weight || 0.5),
          pickup_pincode: pickupPincode,
          delivery_pincode: String(params.drop?.pincode ?? '').trim(),
          pickup_lat: params.pickup?.lat || 0,
          pickup_lng: params.pickup?.lng || 0,
          drop_lat: params.drop?.lat || 0,
          drop_lng: params.drop?.lng || 0,
          country: params.pickup?.country || 'India',
          destination: params.drop?.country || 'Australia',
          payment_type: 'prepaid',
          payment_mode: 'Pre-Paid',
          rate_type: 'forward',
        };
        console.log('[NationalExportChooseCourier] rates request:', payload, 'customerId:', params.customerId);
        const response = await home.fetchBookingRates(payload, params.customerId);
        if (active) setLoadedRates(response?.rates || []);
      } catch (error) {
        console.log('[NationalExportChooseCourier] rates error:', error);
        Alert.alert('Courier rates', error.message || 'Unable to calculate courier rates.');
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [home.fetchBookingRates, params.customerId, params.drop, params.pickup, params.rates, params.weight]);

  const selectCourier = async (index) => {
    setSelected(index);
    const rate = rates[index];
    if (!rate) return;
    const price = amountOf(rate);
    const orderPayload = {
      customer_id: params.customerId,
      order_type: 'international_export',
      service_id: 7,
      sub_service_id: 9,
      package_type_id: 1,
      payment_method: 'ONLINE',
      payment_mode: 'Pre-Paid',
      price,
      pieces: params.pieces || 1,
      dead_weight: params.weight || 0.5,
      volumetric_weight: params.volumetricWeight || 0,
      chargeable_weight: Math.max(Number(params.weight || 0), Number(params.volumetricWeight || 0)),
      boxes: params.boxes || [],
      pickup_date: new Date().toISOString().slice(0, 10),
      pickup: params.pickup,
      drop: params.drop,
      courier_name: courierName(rate),
      courier_code: serviceMode(rate),
    };
    if (!isPostPaid) {
      navigation.navigate(navigationStrings.NATIONALEXPORTCONFIRMORDER, { ...params, rate, price, paymentMode, orderPayload });
      return;
    }
    if (!home.createPostpaidBookingOrder || submitting) return;
    setSubmitting(true);
    try {
      const postpaidPayload = { ...orderPayload, order_type: 'international_export' };
      delete postpaidPayload.payment_method;
      delete postpaidPayload.payment_mode;
      delete postpaidPayload.price;
      delete postpaidPayload.amount;
      const created = await home.createPostpaidBookingOrder(postpaidPayload);
      console.log('[NationalExportChooseCourier] postpaid order created:', created);
      navigation.replace(navigationStrings.DASHBOARDSCREEN);
    } catch (error) {
      console.log('[NationalExportChooseCourier] postpaid order error:', error);
      Alert.alert('Post-paid booking', error.message || 'Unable to create post-paid booking.');
    } finally { setSubmitting(false); }
  };

  return <View style={styles.screen}>
    <StatusBar style="dark" backgroundColor="#FFFFFF" />
    <ExportTitleBar navigation={navigation} title="Choose Courier" />
    <View style={styles.routeSummary}><Text style={styles.summaryWeight}>{params.weight || 0.5} kg - Express</Text><Text style={styles.summaryRoute}>{params.pickup?.city || 'Kolkata'} → {params.drop?.country || 'Australia'}</Text><Pressable onPress={() => navigation.goBack()}><Text style={styles.edit}>Edit</Text></Pressable></View>
    <ScrollView contentContainerStyle={styles.content}>{loading ? <ActivityIndicator color="#FFC20A" size="large" style={{ margin: 30 }} /> : <><View style={styles.availableRow}><Text>{rates.length} options available</Text><Text style={styles.cheapest}>Cheapest first</Text></View>{rates.map((rate, index) => <Pressable key={`${courierName(rate)}-${index}`} style={[styles.courierCard, selected === index && styles.selectedCard, submitting && { opacity: 0.6 }]} onPress={() => selectCourier(index)} disabled={submitting}><View style={[styles.logo, { backgroundColor: index === 0 ? '#FF5A51' : '#FF6A18' }]}><Text style={styles.logoText}>{serviceMode(rate).slice(0, 6)}</Text></View><View style={styles.courierCopy}><Text style={styles.courierName}>{courierName(rate)}</Text><Text style={styles.delivery}>{deliveryTime(rate)}</Text><View style={styles.tags}><Text style={styles.tag}>{serviceMode(rate)}</Text><Text style={styles.tag}>{isPostPaid ? 'Postpaid' : 'Prepaid'}</Text><Text style={styles.tag}>Door Pickup</Text></View><Text style={styles.zone}>Zone {rate.zone ?? rate.zone_name ?? '6'}</Text></View><View style={styles.fare}>{submitting && selected === index ? <ActivityIndicator color="#172A66" /> : <><Text style={styles.fareText}>Rs {amountOf(rate).toFixed(2)}</Text><Text style={styles.selectText}>{selected === index ? (isPostPaid ? 'Creating…' : 'Selected') : 'Select →'}</Text></>}</View></Pressable>)}{!rates.length ? <Text style={styles.empty}>No courier rates available</Text> : null}<Text style={styles.note}>All prices include 18% GST. Fuel surcharge and additional fees may apply.</Text></>}</ScrollView>
  </View>;
};

const styles = { screen: { flex: 1, backgroundColor: '#F7F5FD' }, routeSummary: { minHeight: 74, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: '#FFFFFF' }, summaryWeight: { color: '#172A66', fontSize: 16, fontWeight: '800' }, summaryRoute: { color: '#85858A', marginTop: 3 }, edit: { position: 'absolute', right: 20, top: 28, color: '#6B4E89', fontWeight: '800' }, content: { padding: 14, paddingBottom: 30 }, availableRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, color: '#777' }, cheapest: { color: '#172A66', fontWeight: '800' }, courierCard: { minHeight: 150, marginBottom: 12, padding: 12, flexDirection: 'row', borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 2 }, selectedCard: { borderWidth: 2, borderColor: '#F1C40F' }, logo: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, logoText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' }, courierCopy: { flex: 1, marginLeft: 10 }, courierName: { color: '#18265B', fontSize: 17, fontWeight: '900' }, delivery: { color: '#85858A', marginTop: 3 }, tags: { flexDirection: 'row', gap: 5, marginTop: 9 }, tag: { paddingHorizontal: 7, paddingVertical: 4, borderRadius: 9, backgroundColor: '#E4F7E8', color: '#568563', fontSize: 11 }, zone: { marginTop: 17, color: '#888' }, fare: { alignItems: 'flex-end', justifyContent: 'space-between' }, fareText: { color: '#182B6B', fontSize: 19, fontWeight: '900' }, selectText: { color: '#182B6B', fontWeight: '800' }, note: { marginTop: 12, padding: 14, borderRadius: 9, backgroundColor: '#EFF0FF', color: '#56638D', lineHeight: 19 }, empty: { padding: 20, textAlign: 'center', color: '#777' } };

export default NationalExportChooseCourier;
