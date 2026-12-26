import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import HomeContext from '../contexts/HomeContext';
import styles from '../BikeScreen/styles/styles';
import colors from '../BikeScreen/styles/colors';
import { amountFromRate, displayAddress } from './nationalUtils';

const ConfirmOrderNational = ({ navigation, route }) => {
  const params = route?.params || {};
  const home = useContext(HomeContext) || {};
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const price = Number(params.price || amountFromRate(params.rate));
  const rows = [['Pickup location', displayAddress(params.pickup)], ['Pickup name', params.pickup?.name], ['Pickup phone', params.pickup?.mobile], ['Drop location', displayAddress(params.drop)], ['Drop name', params.drop?.name], ['Drop phone', params.drop?.mobile], ['Courier', params.rate?.carrier_name || params.rate?.carrierName || params.rate?.name || 'Yogayog'], ['Weight', `${Number(params.weight || 0.5).toFixed(1)} kg`], ['Freight', `Rs ${price.toFixed(2)}`], ['Fuel Surcharge', 'Rs 0.00'], ['GST (18%)', 'Rs 0.00']];

  useEffect(() => {
    const drop = params.drop || {};
    const hasMissingDropDetails = ['address', 'city', 'state', 'pincode', 'name', 'mobile', 'houseNo']
      .some((field) => !String(drop[field] || '').trim());
    if (!hasMissingDropDetails) return undefined;

    const timer = setTimeout(() => {
      console.log('[National Confirm] incomplete drop details; opening NationalScreen drop sheet');
      navigation.navigate(navigationStrings.NATIONALSCREEN, {
        openDropDetails: true,
        pickup: params.pickup,
        drop: params.drop,
      });
    }, 5000);
    return () => clearTimeout(timer);
  }, [navigation, params.drop, params.pickup]);

  const confirmBooking = async () => {
    if (confirming) return;
    setConfirming(true);
    try {
      const loader = home.fetchRiderWalletBalance || home.fetchBookingWalletBalance;
      const balance = Number(await loader?.() || 0);
      const nextParams = { ...params, price, amount: price, balance, orderPayload: { ...(params.orderPayload || {}), price } };
      console.log('[National Confirm] wallet decision:', { balance, amount: price, route: balance >= price ? 'wallet' : 'payment' });
      navigation.navigate(balance >= price ? navigationStrings.NATIONALWALLETSCREEN : navigationStrings.PAYMENTNATIONALSCRENN, nextParams);
    } catch (error) {
      Alert.alert('Wallet balance', error.message || 'Unable to check wallet balance.');
    } finally { setConfirming(false); }
  };

  return <View style={styles.screen}><StatusBar style="dark" backgroundColor={colors.white}/><View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>Confirm Order</Text><View style={styles.titleBarSpacer}/></View><ScrollView contentContainerStyle={styles.content}><View style={styles.confirmCard}><Pressable style={styles.confirmSummaryHeader} onPress={() => setExpanded((value) => !value)}><View><Text style={styles.confirmTitle}>Order Details</Text><Text style={styles.confirmTotal}>Total Rs {price.toFixed(2)}</Text></View><Text style={styles.summaryChevron}>{expanded ? '⌃' : '⌄'}</Text></Pressable>{expanded && <View style={styles.confirmDetailsList}>{rows.map(([label, value]) => <View key={label} style={styles.confirmDetailRow}><Text style={styles.confirmDetailLabel}>{label}</Text><Text style={styles.confirmDetailValue}>{value || '-'}</Text></View>)}<View style={styles.confirmTotalRow}><Text style={styles.confirmGrandTotalLabel}>Total</Text><Text style={styles.confirmGrandTotalValue}>Rs {price.toFixed(2)}</Text></View></View>}</View><View style={styles.confirmCard}><Text style={styles.dropDetailsTitle}>DROP DETAILS</Text>{[['♙','Name',params.drop?.name],['⌕','Phone',params.drop?.mobile],['⌂','House No',params.drop?.houseNo]].map(([icon,label,value]) => <View key={label} style={styles.detailInputCard}><Text style={styles.detailInputIcon}>{icon}</Text><View style={styles.detailInputCopy}><Text style={styles.inputLabel}>Drop {label}</Text><Text style={styles.detailValue}>{value || '-'}</Text></View></View>)}</View></ScrollView><View style={styles.bottomBar}><Pressable style={styles.primaryButton} onPress={confirmBooking} disabled={confirming}>{confirming ? <ActivityIndicator color="#080808"/> : <Text style={styles.primaryButtonText}>Confirm Booking</Text>}</Pressable></View></View>;
};

export default ConfirmOrderNational;
