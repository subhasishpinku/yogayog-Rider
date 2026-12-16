import React, { useContext, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import ImportTitleBar from './ImportTitleBar';
import HomeContext from '../contexts/HomeContext';

const value = (item, ...keys) => keys.map((key) => item?.[key]).find((item) => item !== undefined && item !== null && String(item).trim()) || '-';
const addressOf = (location) => [location?.houseNo || location?.house_no, location?.address || location?.street, location?.city, location?.state, location?.country, location?.pincode || location?.pin].filter(Boolean).join(', ') || '-';
const ConfirmOrderNationalScreenImport = ({ navigation, route }) => {
  const params = route?.params || {};
  const pickup = params.pickup || {};
  const drop = params.drop || {};
  const rate = params.rate || {};
  const price = Number(params.price ?? rate.price ?? 0) || 0;
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const home = useContext(HomeContext) || {};
  const courier = value(rate, 'carrier_name', 'carrierName', 'courier_name', 'name');
  const mode = value(rate, 'service_mode', 'serviceMode', 'service_type') || 'Express';
  const confirmBooking = async () => {
    if (confirming) return;
    setConfirming(true);
    try {
      const balanceLoader = home.fetchRiderWalletBalance || home.fetchBookingWalletBalance;
      const balance = Number(await balanceLoader?.() || 0);
      const orderPayload = { ...(params.orderPayload || {}), customer_id: params.customerId, order_type: 'international_import', service_id: 7, sub_service_id: 8, price, amount: price };
      console.log('[ConfirmOrderNationalScreenImport] wallet decision:', { balance, amount: price, route: balance >= price ? 'wallet' : 'billdesk' });
      navigation.navigate(balance >= price ? navigationStrings.WALLETNATIONALSCREENIMPORT : navigationStrings.PAYMENTNATIONALSCREENIMPORT, { ...params, price, amount: price, balance, orderPayload });
    } catch (error) {
      Alert.alert('Wallet balance', error.message || 'Unable to check wallet balance.');
    } finally { setConfirming(false); }
  };
  return <View style={styles.screen}>
    <StatusBar style="dark" backgroundColor="#FFFFFF" />
    <ImportTitleBar navigation={navigation} title="Confirm Order" />
    <Text style={styles.subtitle}>{courier} · {mode}</Text>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.courierCard}><View style={styles.logo}><Text style={styles.logoText}>{mode.slice(0, 6)}</Text></View><View style={styles.courierCopy}><Text style={styles.courierName}>{courier}</Text><Text style={styles.delivery}>{value(rate, 'delivery_time', 'deliveryTime', 'estimated_delivery') || '5-7 business days'}</Text></View><Text style={styles.cheapest}>Cheapest</Text></View>
      <View style={styles.orderCard}><View style={styles.pickupBlock}><Text style={styles.label}>From</Text><Text style={styles.pickupAddress}>{addressOf(pickup)}</Text></View><View style={styles.separator}/><Pressable style={styles.detailsHeader} onPress={() => setExpanded((current) => !current)}><View><Text style={styles.detailsTitle}>View order details</Text><Text style={styles.totalSmall}>Total Rs {price.toFixed(2)}</Text></View><Text style={styles.chevron}>{expanded ? '⌃' : '⌄'}</Text></Pressable>{expanded ? <View style={styles.detailsList}><Detail label="To" text={addressOf(drop)} /><Detail label="Pickup" text={`${value(pickup, 'name')} ${value(pickup, 'mobile', 'phone')}`} /><Detail label="Pickup House No" text={value(pickup, 'houseNo', 'house_no')} /><Detail label="Drop" text={`${value(drop, 'name')} ${value(drop, 'mobile', 'phone')}`} /><Detail label="Courier" text={`${courier} ${mode}`} /><Detail label="Weight" text={`${Number(params.weight || 0.5).toFixed(2)} kg`} /><Detail label="Freight" text={`Rs ${price.toFixed(2)}`} /><Detail label="Fuel Surcharge" text="Rs 0.00" /><Detail label="GST (18%)" text="Rs 0.00" /><View style={styles.separator}/><View style={styles.totalRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>Rs {price.toFixed(2)}</Text></View></View> : null}</View>
      <View style={styles.detailsCard}><Text style={styles.cardTitle}>DROP DETAILS</Text><InfoRow icon="♙" label="Drop Name" text={value(drop, 'name')} /><InfoRow icon="⌕" label="Drop Phone Number" text={value(drop, 'mobile', 'phone')} /><InfoRow icon="⌂" label="Drop House No" text={value(drop, 'houseNo', 'house_no')} /></View>
    </ScrollView>
    <View style={styles.bottomBar}><Pressable style={styles.confirmButton} onPress={confirmBooking} disabled={confirming}>{confirming ? <ActivityIndicator color="#090909" /> : <Text style={styles.confirmText}>Confirm Booking</Text>}</Pressable></View>
  </View>;
};
const Detail = ({ label, text }) => <View style={styles.detailRow}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue} numberOfLines={4}>{text}</Text></View>;
const InfoRow = ({ icon, label, text }) => <View style={styles.infoRow}><Text style={styles.infoIcon}>{icon}</Text><View style={styles.infoCopy}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoText} numberOfLines={1}>{text}</Text></View></View>;
const styles = { screen: { flex: 1, backgroundColor: '#F7F5FD' }, subtitle: { paddingHorizontal: 20, paddingBottom: 12, color: '#D8D5E0', backgroundColor: '#080808', fontSize: 14 }, content: { padding: 14, paddingBottom: 100 }, courierCard: { minHeight: 75, marginBottom: 12, padding: 12, alignItems: 'center', flexDirection: 'row', borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 2 }, logo: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FF5A51' }, logoText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' }, courierCopy: { flex: 1, marginLeft: 10 }, courierName: { color: '#18265B', fontSize: 17, fontWeight: '900' }, delivery: { color: '#85858A', marginTop: 3 }, cheapest: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: '#E0F6E6', color: '#4F8C62', fontWeight: '800' }, orderCard: { marginBottom: 12, padding: 16, borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 2 }, pickupBlock: { alignItems: 'flex-start' }, label: { color: '#77777F', fontSize: 15 }, pickupAddress: { marginTop: 8, color: '#20202A', fontSize: 15, fontWeight: '800', lineHeight: 21 }, separator: { height: 1, marginVertical: 14, backgroundColor: '#E6E4E8' }, detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, detailsTitle: { color: '#182B6B', fontSize: 17, fontWeight: '900' }, totalSmall: { marginTop: 4, color: '#77777F', fontSize: 15 }, chevron: { color: '#765B97', fontSize: 25, fontWeight: '900' }, detailsList: { marginTop: 14 }, detailRow: { flexDirection: 'row', marginVertical: 7 }, detailLabel: { width: 110, color: '#85858A', fontSize: 15 }, detailValue: { flex: 1, color: '#20202A', fontSize: 15, fontWeight: '800', lineHeight: 21, textAlign: 'right' }, totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, totalLabel: { color: '#222', fontSize: 18, fontWeight: '900' }, totalValue: { color: '#182B6B', fontSize: 21, fontWeight: '900' }, detailsCard: { padding: 16, borderRadius: 18, backgroundColor: '#FFFFFF', elevation: 2 }, cardTitle: { marginBottom: 12, color: '#303039', fontSize: 14, fontWeight: '900' }, infoRow: { height: 57, marginBottom: 10, paddingHorizontal: 14, alignItems: 'center', flexDirection: 'row', borderRadius: 12, borderWidth: 1, borderColor: '#E1DFE5', backgroundColor: '#FAFAFC' }, infoIcon: { width: 32, color: '#24242C', fontSize: 20 }, infoCopy: { flex: 1 }, infoLabel: { color: '#A0A0AA', fontSize: 10 }, infoText: { color: '#303039', fontSize: 16 }, bottomBar: { paddingTop: 10, paddingHorizontal: 10, paddingBottom: 55, backgroundColor: '#F7F5FD' }, confirmButton: { height: 58, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFC20A' }, confirmText: { color: '#090909', fontSize: 18, fontWeight: '900' } };

export default ConfirmOrderNationalScreenImport;
