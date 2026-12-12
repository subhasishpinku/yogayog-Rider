import React, { useEffect, useState, useContext } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';
import colors from './styles/colors';

const WalletBikePayment = ({ navigation, route }) => {
  const home = useContext(HomeContext);
  const { fetchBookingWalletBalance, payBookingFromWallet, createBookingOrder } = home || {};
  const { rate = {}, pickup = {}, drop = {}, customerId, instructions = '' } = route?.params || {};
  const amount = Number(rate.price || 0);
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetchBookingWalletBalance().then((value) => { if (active) setBalance(Number(value || 0)); }).catch((error) => Alert.alert('Wallet error', error.response?.data?.message || error.message || 'Unable to load wallet balance.'));
    return () => { active = false; };
  }, [fetchBookingWalletBalance]);

  const pay = async () => {
    if (balance === null || balance < amount) {
      navigation.navigate(navigationStrings.PAYMENTBIKESCREEN, { rate, pickup, drop, customerId, instructions });
      return;
    }
    setLoading(true);
    try {
      await payBookingFromWallet(amount);
      const order = await createBookingOrder({ customer_id: customerId, order_type: 'local', payment_method: 'WALLET', price: amount, pieces: 1, package_type_id: 1, service_id: 1, sub_service_id: 2, pickup_date: new Date().toISOString().slice(0, 10), delivery_instructions: instructions, pickup: { name: pickup.name || '', mobile: pickup.mobile || '', address: pickup.address || '', house_no: pickup.houseNo || '', city: pickup.city || '', state: pickup.state || '', pincode: pickup.pincode || '', lat: pickup.lat, lng: pickup.lng, country: 'India' }, drop: { name: drop.name || '', mobile: drop.mobile || '', address: drop.address || '', house_no: drop.houseNo || '', city: drop.city || '', state: drop.state || '', pincode: drop.pincode || '', lat: drop.lat, lng: drop.lng, country: 'India' } });
      Alert.alert('Booking confirmed', `Order ${order.order?.order_id || order.order?.id || ''} created successfully.`, [{ text: 'OK', onPress: () => navigation.replace(navigationStrings.BOOKINGSUCCESS, { order }) }]);
    } catch (error) {
      Alert.alert('Payment failed', error.response?.data?.message || error.message || 'Unable to complete wallet payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}><StatusBar style="dark" backgroundColor={colors.white} translucent={false} /><View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>Wallet Payment</Text><View style={styles.titleBarSpacer} /></View><ScrollView contentContainerStyle={styles.content}><View style={styles.walletHero}><Text style={styles.walletLabel}>AVAILABLE BALANCE</Text>{balance === null ? <ActivityIndicator color={colors.white} style={{ marginTop: 12 }} /> : <Text style={styles.walletAmount}>₹{balance.toFixed(2)}</Text>}</View><View style={styles.walletCard}><View style={styles.walletRow}><Text style={styles.walletRowLabel}>Booking Amount</Text><Text style={styles.walletRowValue}>₹{amount.toFixed(2)}</Text></View><View style={styles.walletDivider} /><View style={styles.walletRow}><Text style={styles.walletRowLabel}>Balance After Payment</Text><Text style={styles.walletRowValue}>₹{Math.max(0, (balance || 0) - amount).toFixed(2)}</Text></View></View></ScrollView><View style={styles.bottomBar}><Pressable style={[styles.primaryButton, loading && styles.disabledButton]} onPress={pay} disabled={loading}>{loading ? <ActivityIndicator color="#080808" /> : <Text style={styles.primaryButtonText}>{balance !== null && balance >= amount ? `Pay ₹${amount.toFixed(2)} from Wallet` : 'Continue to Payment'}</Text>}</Pressable></View></View>
  );
};

export default WalletBikePayment;
