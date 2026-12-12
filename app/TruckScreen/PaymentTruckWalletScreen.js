import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';

const PaymentTruckWalletScreen = ({ navigation, route }) => {
  const { rate = {}, pickup, drop, instructions = '', customerId } = route?.params || {};
  const amount = Number(rate.price || 0);
  const { fetchBookingWalletBalance, payBookingFromWallet, createBookingOrder } = useContext(HomeContext) || {};
  const [balance, setBalance] = useState(null); const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  useEffect(() => { fetchBookingWalletBalance().then(setBalance).catch((e) => setError(e.message || 'Unable to load wallet balance.')); }, [fetchBookingWalletBalance]);
  const pay = async () => { if (balance === null || balance < amount) { navigation.navigate(navigationStrings.PAYMENTTRUCKSCREEN, { rate, pickup, drop, customerId, instructions }); return; } setLoading(true); try { await payBookingFromWallet(amount); const order = await createBookingOrder({ customer_id: Number(customerId) || customerId, order_type: 'local', payment_method: 'WALLET', price: amount, pieces: 1, package_type_id: 1, service_id: 1, sub_service_id: 3, pickup_date: new Date().toISOString().slice(0, 10), delivery_instructions: instructions, pickup, drop }); navigation.replace(navigationStrings.BOOKINGTRUCKSUCCESSSCREEN, { order, customerId }); } catch (e) { setError(e.message || 'Unable to complete wallet payment.'); } finally { setLoading(false); } };
  return <View style={styles.screen}><StatusBar style="dark" backgroundColor="#FFFFFF" /><View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>Wallet Payment</Text><View style={styles.titleBarSpacer} /></View><ScrollView contentContainerStyle={styles.content}><View style={styles.walletHero}><Text style={styles.walletLabel}>AVAILABLE BALANCE</Text>{balance === null ? <ActivityIndicator color="#fff" style={{ marginTop: 10 }} /> : <Text style={styles.walletAmount}>₹{Number(balance).toFixed(2)}</Text>}</View><View style={styles.walletCard}><View style={styles.row}><Text style={styles.rowLabel}>Booking Amount</Text><Text style={styles.rowValue}>₹{amount.toFixed(2)}</Text></View><View style={styles.divider} /><View style={styles.row}><Text style={styles.rowLabel}>Balance After Payment</Text><Text style={styles.rowValue}>₹{Math.max(0, Number(balance || 0) - amount).toFixed(2)}</Text></View>{!!error && <Text style={styles.error}>{error}</Text>}</View></ScrollView><View style={styles.bottom}><Pressable style={[styles.button, loading && { opacity: .6 }]} onPress={pay} disabled={loading}>{loading ? <ActivityIndicator color="#080808" /> : <Text style={styles.buttonText}>{balance !== null && balance >= amount ? `Pay ₹${amount.toFixed(2)} from Wallet` : 'Continue to Payment'}</Text>}</Pressable></View></View>;
};
export default PaymentTruckWalletScreen;
