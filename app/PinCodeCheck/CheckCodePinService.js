import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';

const CheckCodePinService = ({ navigation, route }) => {
  const result = route?.params?.result || {};
  const api = route?.params?.apiResponse || {};
  const serviceable = result.serviceable !== false;
  const city = result.city || api?.city || api?.data?.city || 'Kolkata';
  const pin = result.pincode || '—';
  const services = serviceable ? [
    ['Local - Bike', 'Same city only', 'N/A', 'bike'],
    ['Local - Truck', 'Same city only', 'N/A', 'truck'],
    ['National', '3-4 days · Delhivery', '✓ Available', 'national'],
    ["Int'l Export", 'Via IGI Airport', 'N/A', 'export'],
    ["Int'l Import", 'Customs at Delhi', 'N/A', 'import'],
  ] : [
    ['National', '7-10 days', 'ODA +₹80', 'national'],
    ["Int'l Export", '', 'Not Available', 'export'],
    ["Int'l Import", '', 'Not Available', 'import'],
  ];
  const openBooking = () => navigation.navigate(serviceable ? navigationStrings.NATIONALSCREEN : navigationStrings.PROCEEDODABOOKING, { pincode: pin, city, result, apiResponse: api });

  return <View style={styles.screen}><StatusBar style="light" backgroundColor="#000000"/><View style={styles.hero}><View style={styles.heroTop}><Pressable onPress={() => navigation.goBack()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable><View><Text style={styles.heroTitle}>PIN {pin} – {city}</Text><Text style={styles.heroSubtitle}>Serviceability result</Text></View></View></View><ScrollView contentContainerStyle={styles.content}><View style={[styles.resultCard, serviceable ? styles.availableCard : styles.odaCard]}><Text style={styles.resultIcon}>{serviceable ? '✓' : '⚠'}</Text><Text style={styles.resultTitle}>{serviceable ? 'Serviceable!' : 'ODA Zone'}</Text><Text style={styles.resultMeta}>PIN {pin} · {city}{result.state ? `, ${result.state}` : ''}</Text></View><Text style={styles.sectionTitle}>{serviceable ? 'Service Availability' : 'Service Status'}</Text><View style={styles.serviceCard}>{services.map(([name, detail, status, key]) => <View key={key} style={styles.serviceRow}><Text style={styles.serviceIcon}>{key === 'bike' ? '♣' : key === 'truck' || key === 'national' ? '▰' : '◒'}</Text><View style={styles.serviceCopy}><Text style={styles.serviceName}>{name}</Text>{detail ? <Text style={styles.serviceDetail}>{detail}</Text> : null}</View><Text style={[styles.serviceStatus, status === '✓ Available' && styles.availableStatus, status === 'ODA +₹80' && styles.odaStatus, status === 'Not Available' && styles.notAvailable]}>{status}</Text></View>)}</View>{serviceable ? <View style={styles.cutoff}><Text>◷ Cut-off today:</Text><Text style={styles.cutoffBold}>2:00 PM</Text><Text style={styles.cutoffCopy}>Book before cut-off for same-day pickup by rider.</Text></View> : <View style={styles.warning}><Text>⚠ ODA surcharge of ₹80 applies for National delivery. Customer must be informed before booking.</Text></View>}<Pressable style={styles.primaryButton} onPress={openBooking}><Text style={styles.primaryText}>{serviceable ? `Book Shipment to ${pin} →` : 'Proceed with ODA Booking →'}</Text></Pressable></ScrollView></View>;
};

const styles = { screen: { flex: 1, backgroundColor: '#F7F5FD' }, hero: { height: 132, padding: 12, backgroundColor: '#000000', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }, heroTop: { flexDirection: 'row', alignItems: 'center', marginTop: 32 }, back: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#252525' }, backText: { color: '#FFFFFF', fontSize: 32 }, heroTitle: { marginLeft: 10, color: '#FFFFFF', fontSize: 22, fontWeight: '900' }, heroSubtitle: { marginLeft: 10, marginTop: 3, color: '#AFC6B8', fontSize: 14 }, content: { padding: 4, paddingBottom: 35 }, resultCard: { marginTop: 8, padding: 16, alignItems: 'center', borderRadius: 18 }, availableCard: { backgroundColor: '#50C84B' }, odaCard: { backgroundColor: '#D6391B' }, resultIcon: { color: '#111111', fontSize: 42, fontWeight: '900' }, resultTitle: { marginTop: 2, color: '#FFFFFF', fontSize: 23, fontWeight: '900' }, resultMeta: { marginTop: 4, color: '#DCEBDF', fontSize: 14 }, sectionTitle: { marginTop: 16, marginHorizontal: 8, color: '#272733', fontSize: 18, fontWeight: '900' }, serviceCard: { marginTop: 8, borderRadius: 16, overflow: 'hidden', backgroundColor: '#FFFFFF' }, serviceRow: { minHeight: 57, paddingHorizontal: 14, alignItems: 'center', flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E8E6EA' }, serviceIcon: { width: 34, color: '#111111', fontSize: 21 }, serviceCopy: { flex: 1 }, serviceName: { color: '#25252D', fontSize: 15, fontWeight: '900' }, serviceDetail: { marginTop: 3, color: '#8A8A91', fontSize: 12 }, serviceStatus: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 14, color: '#7B8291', backgroundColor: '#F0F1F5', fontSize: 11, fontWeight: '800' }, availableStatus: { color: '#3E8D59', backgroundColor: '#E2F5E7' }, odaStatus: { color: '#846B27', backgroundColor: '#FFF3BF' }, notAvailable: { color: '#D65D63', backgroundColor: '#FFE9EA' }, cutoff: { marginTop: 12, padding: 10, alignItems: 'center', flexDirection: 'row', gap: 8, borderWidth: 1, borderColor: '#AED8C1', borderRadius: 10, backgroundColor: '#E9F8EF' }, cutoffBold: { color: '#222222', fontWeight: '900' }, cutoffCopy: { flex: 1, color: '#3C5548', fontSize: 11 }, warning: { marginTop: 12, padding: 12, borderWidth: 1, borderColor: '#F2B6B6', borderRadius: 12, backgroundColor: '#FFF0F0' }, warningText: { color: '#D65D63' }, primaryButton: { height: 58, marginTop: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#FFC20A' }, primaryText: { color: '#111111', fontSize: 17, fontWeight: '900' } };

export default CheckCodePinService;
