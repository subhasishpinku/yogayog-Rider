import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import HomeContext from '../contexts/HomeContext';
import ExportTitleBar from './ExportTitleBar';

const value = (item, ...keys) => keys.map((key) => item?.[key]).find((item) => item !== undefined && item !== null && String(item).trim()) || '-';
const addressOf = (location) => [location?.houseNo || location?.house_no, location?.address || location?.street, location?.city, location?.state, location?.country, location?.pincode || location?.pin].filter(Boolean).join(', ') || '-';

const NationalExportConfirmOrder = ({ navigation, route }) => {
  const params = route?.params || {};
  const pickup = params.pickup || {};
  const drop = params.drop || {};
  const rate = params.rate || {};
  const price = Number(params.price ?? rate.price ?? 0) || 0;
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const home = useContext(HomeContext) || {};

  useEffect(() => {
    const missingDropDetail = ['address', 'city', 'state', 'pincode', 'name', 'mobile', 'houseNo']
      .some((field) => !String(drop[field] || '').trim());
    if (!missingDropDetail) return undefined;
    const timer = setTimeout(() => {
      console.log('[National Export Confirm] incomplete drop details; opening NationalScreenExport drop sheet');
      navigation.navigate(navigationStrings.NATIONALSCREENEXPORT, {
        openDropDetails: true,
        pickup,
        drop,
      });
    }, 5000);
    return () => clearTimeout(timer);
  }, [drop, navigation, pickup]);

  const confirmBooking = async () => {
    if (confirming) return;
    setConfirming(true);
    try {
      const balanceLoader = home.fetchRiderWalletBalance || home.fetchBookingWalletBalance;
      const balance = Number(await balanceLoader?.() || 0);
      const nextParams = { ...params, price, balance, orderPayload: { ...(params.orderPayload || {}), price } };
      console.log('[National Export Confirm] wallet decision:', { balance, amount: price, route: balance >= price ? 'wallet' : 'billdesk' });
      navigation.navigate(balance >= price ? navigationStrings.NATIONALEXPORTWALLETSCREEN : navigationStrings.NATIONALEXPORTPAYMENT, nextParams);
    } catch (error) {
      Alert.alert('Wallet balance', error.message || 'Unable to check wallet balance.');
    } finally { setConfirming(false); }
  };

  return <View style={styles.screen}>
    <StatusBar style="dark" backgroundColor="#FFFFFF" />
    <ExportTitleBar navigation={navigation} title="Confirm Order" />
    <Text style={styles.subtitle}>{value(rate, 'carrier_name', 'carrierName', 'courier_name', 'name')} · {value(rate, 'service_mode', 'serviceMode', 'service_type') || 'Express'}</Text>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.courierCard}><View style={styles.logo}><Text style={styles.logoText}>{value(rate, 'service_mode', 'serviceMode', 'service_type').slice(0, 6) || 'Express'}</Text></View><View style={styles.courierCopy}><Text style={styles.courierName}>{value(rate, 'carrier_name', 'carrierName', 'courier_name', 'name')}</Text><Text style={styles.delivery}>{value(rate, 'delivery_time', 'deliveryTime', 'estimated_delivery') || '5-7 business days'}</Text></View><Text style={styles.cheapest}>Cheapest</Text></View>
      <View style={styles.orderCard}>
        <View style={styles.pickupBlock}><Text style={styles.label}>Pickup location</Text><Text style={styles.pickupAddress}>{addressOf(pickup)}</Text></View>
        <View style={styles.separator} />
        <Pressable style={styles.detailsHeader} onPress={() => setExpanded((current) => !current)}><View><Text style={styles.detailsTitle}>View order details</Text><Text style={styles.totalSmall}>Total Rs {price.toFixed(2)}</Text></View><Text style={styles.chevron}>{expanded ? '⌃' : '⌄'}</Text></Pressable>
        {expanded ? <View style={styles.detailsList}><Detail label="Pickup name" text={value(pickup, 'name')} /><Detail label="Pickup phone" text={value(pickup, 'mobile', 'phone')} /><Detail label="Drop location" text={addressOf(drop)} /><Detail label="Drop name" text={value(drop, 'name')} /><Detail label="Drop phone" text={value(drop, 'mobile', 'phone')} /><Detail label="Courier" text={`${value(rate, 'carrier_name', 'carrierName', 'courier_name', 'name')} ${value(rate, 'service_mode', 'serviceMode', 'service_type')}`} /><Detail label="Weight" text={`${Number(params.weight || 0.5).toFixed(2)} kg`} /><Detail label="Freight" text={`Rs ${price.toFixed(2)}`} /><Detail label="Fuel Surcharge" text="Rs 0.00" /><Detail label="GST (18%)" text="Rs 0.00" /></View> : null}
        {expanded ? <><View style={styles.separator} /><View style={styles.totalRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>Rs {price.toFixed(2)}</Text></View></> : null}
      </View>
      <View style={styles.dropCard}><Text style={styles.cardTitle}>DROP DETAILS</Text><InfoRow icon="♙" text={value(drop, 'name')} /><InfoRow icon="⌕" text={value(drop, 'mobile', 'phone')} /><InfoRow icon="⌂" text={value(drop, 'houseNo', 'house_no')} /></View>
    </ScrollView>
    <View style={styles.bottomBar}><Pressable style={styles.confirmButton} onPress={confirmBooking} disabled={confirming}>{confirming ? <ActivityIndicator color="#090909" /> : <Text style={styles.confirmText}>Confirm Booking</Text>}</Pressable></View>
  </View>;
};

const Detail = ({ label, text }) => <View style={styles.detailRow}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue} numberOfLines={3}>{text}</Text></View>;
const InfoRow = ({ icon, text }) => <View style={styles.infoRow}><Text style={styles.infoIcon}>{icon}</Text><Text style={styles.infoText} numberOfLines={1}>{text}</Text></View>;
const styles = { screen: { flex: 1, backgroundColor: '#F7F5FD' }, subtitle: { paddingHorizontal: 20, paddingBottom: 12, color: '#D8D5E0', backgroundColor: '#080808', fontSize: 14 }, content: { padding: 14, paddingBottom: 100 }, courierCard: { minHeight: 75, marginBottom: 12, padding: 12, alignItems: 'center', flexDirection: 'row', borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 2 }, logo: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FF5A51' }, logoText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' }, courierCopy: { flex: 1, marginLeft: 10 }, courierName: { color: '#18265B', fontSize: 17, fontWeight: '900' }, delivery: { color: '#85858A', marginTop: 3 }, cheapest: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: '#E0F6E6', color: '#4F8C62', fontWeight: '800' }, orderCard: { marginBottom: 12, padding: 16, borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 2 }, pickupBlock: {}, label: { color: '#77777F', fontSize: 15 }, pickupAddress: { marginTop: 8, color: '#20202A', fontSize: 15, fontWeight: '800', lineHeight: 21 }, separator: { height: 1, marginVertical: 14, backgroundColor: '#E6E4E8' }, detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, detailsTitle: { color: '#182B6B', fontSize: 17, fontWeight: '900' }, totalSmall: { marginTop: 4, color: '#77777F', fontSize: 15 }, chevron: { color: '#765B97', fontSize: 25, fontWeight: '900' }, detailsList: { marginTop: 14 }, detailRow: { flexDirection: 'row', marginVertical: 7 }, detailLabel: { width: 130, color: '#85858A', fontSize: 15 }, detailValue: { flex: 1, color: '#20202A', fontSize: 15, fontWeight: '800', lineHeight: 21 }, totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, totalLabel: { color: '#222', fontSize: 18, fontWeight: '900' }, totalValue: { color: '#182B6B', fontSize: 21, fontWeight: '900' }, dropCard: { padding: 16, borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 2 }, cardTitle: { marginBottom: 12, color: '#303039', fontSize: 14, fontWeight: '900' }, infoRow: { height: 57, marginBottom: 10, paddingHorizontal: 14, alignItems: 'center', flexDirection: 'row', borderRadius: 12, borderWidth: 1, borderColor: '#E1DFE5', backgroundColor: '#FAFAFC' }, infoIcon: { width: 32, color: '#24242C', fontSize: 20 }, infoText: { flex: 1, color: '#303039', fontSize: 16 }, bottomBar: { paddingTop: 10, paddingHorizontal: 10, paddingBottom: 45, backgroundColor: '#F7F5FD' }, confirmButton: { height: 58, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFC20A' }, confirmText: { color: '#090909', fontSize: 18, fontWeight: '900' } };

export default NationalExportConfirmOrder;
