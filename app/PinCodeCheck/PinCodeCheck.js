import React, { useContext, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';

const PinCodeCheck = ({ navigation }) => {
  const { checkBookingPincode } = useContext(HomeContext) || {};
  const [pincode, setPincode] = useState('');
  const [serviceType, setServiceType] = useState('All');
  const [checking, setChecking] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState(null);
  const [recentChecks, setRecentChecks] = useState([]);

  const checkPincode = async () => {
    const cleanPincode = pincode.replace(/\D/g, '').slice(0, 6);
    setPincode(cleanPincode);
    if (checking || cleanPincode.length !== 6 || !checkBookingPincode) return;
    setChecking(true);
    setErrorMessage('');
    setResult(null);
    try {
      const response = await checkBookingPincode(cleanPincode);
      const serviceable = response?.serviceable !== false && response?.data?.serviceable !== false;
      const city = response?.city || response?.data?.city || response?.pincode?.city || '';
      const message = response?.message || response?.data?.message || (serviceable ? `${serviceType} · Serviceable` : 'Sorry, this pincode is not serviceable.');
      const nextResult = { pincode: cleanPincode, city, serviceType, serviceable, message };
      setResult(nextResult);
      setRecentChecks((current) => [{ pincode: cleanPincode, city, serviceType, serviceable, message }, ...current.filter((item) => item.pincode !== cleanPincode)].slice(0, 8));
      navigation.navigate(navigationStrings.CHECKCODEPINSERVICE, { result: nextResult, apiResponse: response });
    } catch (error) {
      const message = error.message || 'Something went wrong while checking the pincode.';
      setErrorMessage(message);
      setRecentChecks((current) => [{ pincode: cleanPincode, city: '', serviceType, serviceable: false, message }, ...current.filter((item) => item.pincode !== cleanPincode)].slice(0, 8));
    } finally { setChecking(false); }
  };

  return <View style={styles.screen}><StatusBar style="dark" backgroundColor="#FFFFFF" translucent={false}/><View style={styles.titleBar}><Pressable accessibilityRole="button" accessibilityLabel="Go back" style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>PIN Code Check</Text><View style={styles.titleBarSpacer}/></View><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"><Text style={styles.fieldLabel}>DESTINATION PIN CODE</Text><View style={styles.inputRow}><TextInput value={pincode} onChangeText={(value) => { setPincode(value.replace(/\D/g, '').slice(0, 6)); setErrorMessage(''); }} placeholder="Enter PIN code" placeholderTextColor="#8A8A8A" keyboardType="number-pad" maxLength={6} style={styles.pincodeInput}/><Pressable style={[styles.checkButton, (checking || pincode.length !== 6) && styles.disabled]} onPress={checkPincode} disabled={checking || pincode.length !== 6}>{checking ? <ActivityIndicator color="#111111"/> : <Text style={styles.checkButtonText}>Check</Text>}</Pressable></View>{errorMessage ? <Text style={styles.errorBanner}>{errorMessage}</Text> : null}{result?.serviceable ? <Text style={styles.resultBanner}>✓ {result.message}</Text> : null}<Text style={styles.fieldLabel}>SERVICE TYPE</Text><View style={styles.serviceRow}>{['All', 'National'].map((item) => <Pressable key={item} onPress={() => setServiceType(item)} style={[styles.serviceChip, serviceType === item && styles.serviceChipSelected]}><Text style={[styles.serviceChipText, serviceType === item && styles.serviceChipTextSelected]}>{item}</Text></Pressable>)}</View><View style={styles.recentHeader}><Text style={styles.recentTitle}>Recent Checks</Text></View>{recentChecks.length ? recentChecks.map((item, index) => <View key={`${item.pincode}-${index}`} style={styles.recentRow}><View style={[styles.statusIcon, item.serviceable ? styles.successIcon : styles.errorIcon]}><Text style={styles.statusIconText}>{item.serviceable ? '✓' : '×'}</Text></View><View style={styles.recentCopy}><Text style={styles.recentPincode}>{item.pincode}{item.city ? ` – ${item.city}` : ' –'}</Text><Text style={[styles.recentMessage, item.serviceable ? styles.successText : styles.errorText]}>{item.message}</Text></View></View>) : <Text style={styles.emptyText}>No recent checks</Text>}</ScrollView></View>;
};

export default PinCodeCheck;
