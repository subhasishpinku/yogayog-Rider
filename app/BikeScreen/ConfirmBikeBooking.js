import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';
import colors from './styles/colors';

const ConfirmBikeBooking = ({ navigation, route }) => {
  const rate = route?.params?.rate || {};
  const distance = Number(route?.params?.distance || 0);
  const pickup = route?.params?.pickup || {};
  const initialDrop = route?.params?.drop || {};
  const customerId = route?.params?.customerId;
  const [drop, setDrop] = useState(initialDrop);
  const [instructions] = useState('');
  const [isDetailsExpanded, setIsDetailsExpanded] = useState(false);
  const [dropValidationMessage, setDropValidationMessage] = useState('');
  const returnTimerRef = useRef(null);
  const initialPickupRef = useRef(pickup);
  const initialDropRef = useRef(initialDrop);

  useEffect(() => {
    const currentDrop = initialDropRef.current;
    const isMissing = !String(currentDrop.name || '').trim()
      || !/^[0-9]{10}$/.test(String(currentDrop.mobile || '').trim())
      || !String(currentDrop.houseNo || '').trim();

    if (!isMissing) return undefined;

    setDropValidationMessage('Drop details incomplete. Returning to Drop Details');
    returnTimerRef.current = setTimeout(() => {
      navigation.navigate(navigationStrings.BIKESCREEN, {
        pickup: initialPickupRef.current,
        drop: currentDrop,
        customerId,
        openDropDetails: true,
      });
    }, 5000);

    return () => {
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    };
  }, [customerId, navigation]);

  const total = Number(rate.price || 0);
  const priceBreakdown = rate.price_breakdown || rate.breakdown || {};
  const baseFare = Number(rate.basePrice || priceBreakdown.base_price || 0);
  const otherCharges = Number(priceBreakdown.other_charges || priceBreakdown.otherCharges || 0);
  const gst = Number(priceBreakdown.gst_amount || priceBreakdown.gst || Math.max(0, total - baseFare - otherCharges));
  const pickupAddress = [pickup.address, pickup.city, pickup.pincode].filter(Boolean).join(', ');
  const dropAddress = [drop.address, drop.city, drop.pincode].filter(Boolean).join(', ');

  const updateDrop = (key, value) => setDrop((current) => ({ ...current, [key]: value }));

  const continueToWallet = () => {
    const missingName = !String(drop.name || '').trim();
    const missingPhone = !/^[0-9]{10}$/.test(String(drop.mobile || '').trim());
    const missingHouseNo = !String(drop.houseNo || '').trim();

    if (missingName || missingPhone || missingHouseNo) {
      setDropValidationMessage('Drop details incomplete. Returning to Drop Details');
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
      returnTimerRef.current = setTimeout(() => {
        navigation.navigate(navigationStrings.BIKESCREEN, {
          pickup,
          drop,
          customerId,
          openDropDetails: true,
        });
      }, 5000);
      return;
    }
    navigation.navigate(navigationStrings.WALLETBIKEPAYMENT, {
      rate,
      distance,
      pickup,
      drop,
      customerId,
      instructions,
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />
      <View style={styles.titleBar}>
        <Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}>
          <Text style={styles.titleBarBackText}>‹</Text>
        </Pressable>
        <Text style={styles.titleBarText}>Confirm Booking</Text>
        <View style={styles.titleBarSpacer} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.confirmCard}>
          <View style={styles.confirmPickupRow}>
            <Text style={styles.confirmLabel}>Pickup address</Text>
            <Text style={styles.confirmValue} numberOfLines={2}>{pickupAddress || 'Not provided'}</Text>
          </View>
          <View style={styles.detailDivider} />
          <Pressable style={styles.confirmSummaryHeader} onPress={() => setIsDetailsExpanded((current) => !current)}>
            <View>
              <Text style={styles.confirmTitle}>View booking details</Text>
              <Text style={styles.confirmTotal}>Total ₹{total.toFixed(2)}</Text>
            </View>
            <Text style={styles.summaryChevron}>{isDetailsExpanded ? '⌃' : '⌄'}</Text>
          </Pressable>
          {isDetailsExpanded && (
            <View style={styles.confirmDetailsList}>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Pickup name</Text><Text style={styles.confirmDetailValue}>{pickup.name || 'Not provided'}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Pickup number</Text><Text style={styles.confirmDetailValue}>{pickup.mobile || 'Not provided'}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Pickup city/PIN</Text><Text style={styles.confirmDetailValue}>{[pickup.city, pickup.pincode && `PIN ${pickup.pincode}`].filter(Boolean).join(' · ') || 'Not provided'}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Drop address</Text><Text style={styles.confirmDetailValue} numberOfLines={3}>{dropAddress || 'Not provided'}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Drop name</Text><Text style={styles.confirmDetailValue}>{drop.name || 'Not provided'}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Drop number</Text><Text style={styles.confirmDetailValue}>{drop.mobile || 'Not provided'}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Drop city/PIN</Text><Text style={styles.confirmDetailValue}>{[drop.city, drop.pincode && `PIN ${drop.pincode}`].filter(Boolean).join(' · ') || 'Not provided'}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Vehicle</Text><Text style={styles.confirmDetailValue}>🏍️ {rate.vehicleType || 'bike'}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Distance</Text><Text style={styles.confirmDetailValue}>{distance.toFixed(2)} km</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Pickup</Text><Text style={styles.confirmDetailValue}>Now (~15 min)</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Base Fare</Text><Text style={styles.confirmDetailValue}>₹{baseFare.toFixed(2)}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>Other Charges</Text><Text style={styles.confirmDetailValue}>₹{otherCharges.toFixed(2)}</Text></View>
              <View style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>GST</Text><Text style={styles.confirmDetailValue}>₹{gst.toFixed(2)}</Text></View>
              <View style={styles.confirmTotalRow}><Text style={styles.confirmGrandTotalLabel}>Total</Text><Text style={styles.confirmGrandTotalValue}>₹{total.toFixed(2)}</Text></View>
            </View>
          )}
        </View>
        <View style={styles.confirmCard}>
          <Text style={styles.dropDetailsTitle}>DROP DETAILS</Text>
          <View style={styles.detailInputCard}><Text style={styles.detailInputIcon}>♙</Text><View style={styles.detailInputCopy}><Text style={styles.inputLabel}>Drop Name</Text><TextInput value={drop.name || ''} onChangeText={(value) => updateDrop('name', value)} style={styles.confirmInput} /></View></View>
          <View style={styles.detailInputCard}><Text style={styles.detailInputIcon}>⌕</Text><View style={styles.detailInputCopy}><Text style={styles.inputLabel}>Drop Phone Number</Text><TextInput value={drop.mobile || ''} onChangeText={(value) => updateDrop('mobile', value.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={10} style={styles.confirmInput} /></View></View>
          <View style={styles.detailInputCard}><Text style={styles.detailInputIcon}>⌂</Text><View style={styles.detailInputCopy}><Text style={styles.inputLabel}>Drop House No</Text><TextInput value={drop.houseNo || ''} onChangeText={(value) => updateDrop('houseNo', value)} style={styles.confirmInput} /></View></View>
        </View>
      </ScrollView>
      <View style={styles.bottomBar}>
        {dropValidationMessage ? <Text style={styles.errorText}>{dropValidationMessage}</Text> : null}
        <Pressable style={styles.primaryButton} onPress={continueToWallet}><Text style={styles.primaryButtonText}>Confirm Booking</Text></Pressable>
      </View>
    </View>
  );
};

export default ConfirmBikeBooking;
