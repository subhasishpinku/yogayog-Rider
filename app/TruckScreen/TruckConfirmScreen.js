import React, { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';

const TruckConfirmScreen = ({ navigation, route }) => {
  const { rate = {}, pickup = {}, drop: initialDrop = {}, distance = 0, weight = 100, customerId } = route?.params || {};
  const [drop, setDrop] = useState(initialDrop);
  const [instructions] = useState('');
  const [isDetailsExpanded, setIsDetailsExpanded] = useState(false);
  const [dropValidationMessage, setDropValidationMessage] = useState('');
  const returnTimerRef = useRef(null);
  const initialDropRef = useRef(initialDrop);
  const initialPickupRef = useRef(pickup);

  useEffect(() => {
    const currentDrop = initialDropRef.current;
    const isMissing = !String(currentDrop.name || '').trim()
      || !/^\d{10}$/.test(String(currentDrop.mobile || '').trim())
      || !String(currentDrop.houseNo || '').trim();

    if (!isMissing) return undefined;

    setDropValidationMessage('Drop details incomplete. Returning to Drop Details in 5 seconds…');
    returnTimerRef.current = setTimeout(() => {
      navigation.navigate(navigationStrings.TRUCKSCREEN, {
        pickup: initialPickupRef.current,
        drop: currentDrop,
        openDropDetails: true,
      });
    }, 5000);

    return () => {
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    };
  }, [navigation]);
  const total = Number(rate.price || 0);
  const breakdown = rate.price_breakdown || {};
  const baseFare = Number(rate.base_price || 0);
  const otherCharges = Number(breakdown.other_charges || 0);
  const gst = Number(breakdown.gst_amount || Math.max(0, total - baseFare - otherCharges));
  const pickupAddress = [pickup.address, pickup.city, pickup.pincode].filter(Boolean).join(', ');
  const dropAddress = [drop.address, drop.city, drop.pincode].filter(Boolean).join(', ');
  const update = (key, value) => setDrop((old) => ({ ...old, [key]: value }));
  const proceed = () => { if (!drop.name || !/^\d{10}$/.test(drop.mobile || '') || !drop.houseNo) { Alert.alert('Missing drop details', 'Please complete drop name, phone number and house number.'); return; } navigation.navigate(navigationStrings.PAYMENTTRUCKWALLETSCREEN, { rate, pickup, drop, distance, weight, instructions, customerId }); };
  return <View style={styles.screen}>
    <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={false} />
    <View style={styles.titleBar}>
      <Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable>
      <Text style={styles.titleBarText}>Confirm Booking</Text>
      <View style={styles.titleBarSpacer} />
    </View>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.summary}>
        <View style={styles.confirmPickupRow}><Text style={styles.rowLabel}>Pickup address</Text><Text style={styles.confirmPickupValue}>{pickupAddress || 'Not provided'}</Text></View>
        <View style={styles.summaryDivider} />
        <Pressable style={styles.summaryHeader} onPress={() => setIsDetailsExpanded((current) => !current)}>
          <View><Text style={styles.summaryTitle}>View booking details</Text><Text style={styles.summaryTotal}>Total ₹{total.toFixed(2)}</Text></View>
          <Text style={styles.summaryChevron}>{isDetailsExpanded ? '⌃' : '⌄'}</Text>
        </Pressable>
        {isDetailsExpanded && <View style={styles.confirmDetailsList}>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Pickup name</Text><Text style={styles.detailValue}>{pickup.name || 'Not provided'}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Pickup number</Text><Text style={styles.detailValue}>{pickup.mobile || 'Not provided'}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Pickup city/PIN</Text><Text style={styles.detailValue}>{[pickup.city, pickup.pincode && `PIN ${pickup.pincode}`].filter(Boolean).join(' · ') || 'Not provided'}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Drop address</Text><Text style={styles.detailValue} numberOfLines={3}>{dropAddress || 'Not provided'}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Drop name</Text><Text style={styles.detailValue}>{drop.name || 'Not provided'}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Drop number</Text><Text style={styles.detailValue}>{drop.mobile || 'Not provided'}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Drop city/PIN</Text><Text style={styles.detailValue}>{[drop.city, drop.pincode && `PIN ${drop.pincode}`].filter(Boolean).join(' · ') || 'Not provided'}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Vehicle</Text><Text style={styles.detailValue}>🚚 {String(rate.vehicle_type || 'truck').replace(/_/g, ' ')}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Distance</Text><Text style={styles.detailValue}>{Number(distance).toFixed(2)} km</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Weight</Text><Text style={styles.detailValue}>{Number(weight).toFixed(2)} kg</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Pickup</Text><Text style={styles.detailValue}>Now (~15 min)</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Base Fare</Text><Text style={styles.detailValue}>₹{baseFare.toFixed(2)}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>Other Charges</Text><Text style={styles.detailValue}>₹{otherCharges.toFixed(2)}</Text></View>
          <View style={styles.detailRow}><Text style={styles.detailLabel}>GST</Text><Text style={styles.detailValue}>₹{gst.toFixed(2)}</Text></View>
          <View style={styles.totalRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>₹{total.toFixed(2)}</Text></View>
        </View>}
      </View>
      <View style={styles.summary}>
        <Text style={styles.dropDetailsTitle}>DROP DETAILS</Text>
        <View style={styles.dropInputCard}><Text style={styles.dropInputIcon}>♙</Text><View style={styles.dropInputCopy}><Text style={styles.dropInputLabel}>Drop Name</Text><TextInput value={drop.name || ''} onChangeText={(value) => update('name', value)} style={styles.confirmInput} /></View></View>
        <View style={styles.dropInputCard}><Text style={styles.dropInputIcon}>⌕</Text><View style={styles.dropInputCopy}><Text style={styles.dropInputLabel}>Drop Phone Number</Text><TextInput value={drop.mobile || ''} onChangeText={(value) => update('mobile', value.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={10} style={styles.confirmInput} /></View></View>
        <View style={styles.dropInputCard}><Text style={styles.dropInputIcon}>⌂</Text><View style={styles.dropInputCopy}><Text style={styles.dropInputLabel}>Drop House No</Text><TextInput value={drop.houseNo || ''} onChangeText={(value) => update('houseNo', value)} style={styles.confirmInput} /></View></View>
      </View>
    </ScrollView>
    <View style={styles.bottom}>
      {dropValidationMessage ? <Text style={styles.error}>{dropValidationMessage}</Text> : null}
      <Pressable style={styles.button} onPress={proceed}><Text style={styles.buttonText}>Confirm Booking</Text></Pressable>
    </View>
  </View>;
};
export default TruckConfirmScreen;
