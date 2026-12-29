import React, { useContext, useMemo, useRef, useState } from 'react';
import {
  View,
  ActivityIndicator,
  Alert,
  Text,
  StyleSheet,
  Platform,
  ToastAndroid,
} from 'react-native';
import { WebView } from 'react-native-webview';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';

const isPaymentResultUrl = (url) => /^https?:\/\/([^/]+\.)?yogayog\.net\//i.test(String(url || ''));

// Reads the raw JSON returned by the payment callback page.
// BillDesk auth_status: 0300 = success, 0002 = pending, anything else = failed.
const getPaymentResult = (text) => {
  const authStatus = text.match(/auth_status[\\"\s]*:[\\"\s]*(\w+)/i)?.[1];
  if (authStatus) return authStatus === '0300' ? 'success' : authStatus === '0002' ? 'pending' : 'failed';
  return /"success"\s*:\s*true|"status"\s*:\s*"success"/i.test(text) ? 'success' : 'failed';
};

const BillDeskPayment = ({ route, navigation }) => {
  const { billdesk } = route.params || {};
  const home = useContext(HomeContext) || {};
  const webViewRef = useRef(null);
  const [finishing, setFinishing] = useState(false);
  const [loading, setLoading] = useState(true);
  const isWalletTopUp = Boolean(route.params?.walletTopUp);
  const isExportBooking = !isWalletTopUp && Boolean(route.params?.nationalExport);
  const isImportBooking = !isWalletTopUp && !isExportBooking && Boolean(route.params?.nationalImport);
  // These flows hide the raw callback JSON and act on the payment result inside it.
  const usesPaymentResult = isWalletTopUp || isExportBooking || isImportBooking;
  const walletResultHandledRef = useRef(false);
  const [walletProcessing, setWalletProcessing] = useState(false);

  const redirect = billdesk?.links?.find(
    item => item.rel === 'redirect'
  );

  const paymentSource = useMemo(() => {
    if (!redirect?.href || !redirect?.parameters) {
      return null;
    }

    const body = Object.entries(redirect.parameters)
      .map(
        ([key, value]) =>
          `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
      )
      .join('&');

    // react-native-webview does not support source.headers for POST requests.
    // BillDesk's redirect parameters are submitted as the POST form body.
    return { uri: redirect.href, method: 'POST', body };
  }, [redirect]);

  const handleWalletTopUpResult = async (text) => {
    if (walletResultHandledRef.current) return;
    walletResultHandledRef.current = true;
    setWalletProcessing(true);

    const result = getPaymentResult(text);
    if (result !== 'success') {
      Alert.alert(
        result === 'pending' ? 'Payment pending' : 'Payment failed',
        result === 'pending'
          ? 'Your payment is still being processed. The wallet has not been recharged yet.'
          : 'The payment was not completed. The wallet has not been recharged.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
        { cancelable: false }
      );
      return;
    }

    try {
      const recharge = await home.rechargeRiderWallet({
        customerId: route.params?.customerId,
        amount: route.params?.amount,
        orderId: route.params?.orderId,
      });
      const message = recharge?.message || 'Your wallet has been recharged successfully.';
      navigation.replace(navigationStrings.NEWBOOKING, { walletTopUp: true, recharge });
      if (Platform.OS === 'android') {
        ToastAndroid.show(message, ToastAndroid.LONG);
      } else {
        Alert.alert('Wallet recharge successful', message);
      }
    } catch (error) {
      console.log('[Wallet Top-up] recharge-wallet error:', error.response?.data || error.message);
      Alert.alert(
        'Wallet recharge failed',
        `Your payment was received, but the wallet could not be updated. Please contact support before paying again.\n\n${error.response?.data?.message || error.message || ''}`.trim(),
        [{ text: 'OK', onPress: () => navigation.goBack() }],
        { cancelable: false }
      );
    }
  };

  // Creates the export/import booking once the payment succeeds.
  const handleBookingResult = async (text) => {
    if (walletResultHandledRef.current) return;
    walletResultHandledRef.current = true;
    setWalletProcessing(true);

    const result = getPaymentResult(text);
    if (result !== 'success') {
      Alert.alert(
        result === 'pending' ? 'Payment pending' : 'Payment failed',
        result === 'pending'
          ? 'Your payment is still being processed. The booking has not been created yet.'
          : 'The payment was not completed. The booking has not been created.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
        { cancelable: false }
      );
      return;
    }

    try {
      const order = await home.createBookingOrder({ ...route.params.orderPayload, payment_method: 'ONLINE' });
      navigation.replace(isImportBooking ? navigationStrings.BOOKINGSUCCESSNATIONALSCREENIMPORT : navigationStrings.NATIONALEXPORTSUCCESSSCREEN, { order, amount: route.params?.amount, customerId: route.params?.customerId });
    } catch (error) {
      console.log(`[National ${isImportBooking ? 'Import' : 'Export'} BillDesk] order creation error:`, error.response?.data || error.message);
      Alert.alert(
        'Booking not confirmed',
        `Your payment was received, but the booking could not be confirmed. Please contact support before paying again.\n\n${error.response?.data?.message || error.message || ''}`.trim(),
        [{ text: 'OK', onPress: () => navigation.goBack() }],
        { cancelable: false }
      );
    }
  };

  const handleNavigation = async (event) => {
    if (usesPaymentResult || finishing) return;
    const url = String(event.nativeEvent?.url || '').toLowerCase();
    if (!/(success|approved|completed|transactionstatus|callback)/.test(url)) return;
    setFinishing(true);
    try {
      if (!route.params?.national && !route.params?.nationalExport && !route.params?.nationalDomestic) return;
      const order = await home.createBookingOrder({ ...route.params.orderPayload, payment_method: 'ONLINE' });
      const successRoute = route.params?.nationalExport ? navigationStrings.NATIONALEXPORTSUCCESSSCREEN : route.params?.nationalDomestic ? navigationStrings.NATIONALSUCCESSSCREEN : navigationStrings.BOOKINGNATIONALSUCESS;
      navigation.replace(successRoute, { order, amount: route.params?.amount, customerId: route.params?.customerId });
    } catch (error) {
      setFinishing(false);
      console.log('[National BillDesk] order creation error:', error);
    }
  };

  if (!paymentSource) {
    return (
      <View style={styles.center}>
        <Text>Invalid BillDesk payment details.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {(loading || walletProcessing) && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#FFC800" />
          <Text style={styles.loadingText}>
            {walletProcessing ? (!isWalletTopUp ? 'Confirming your booking...' : 'Updating your wallet...') : 'Loading BillDesk Payment...'}
          </Text>
        </View>
      )}

      <WebView
        ref={webViewRef}
        source={paymentSource}
        javaScriptEnabled
        domStorageEnabled
        onLoadStart={(event) => {
          // Cover the callback page before its raw JSON becomes visible.
          if (usesPaymentResult && isPaymentResultUrl(event.nativeEvent?.url)) setWalletProcessing(true);
        }}
        onLoadEnd={() => {
          setLoading(false);
          if (usesPaymentResult) {
            webViewRef.current?.injectJavaScript(`
              (function () {
                var source = document.querySelector('pre') || document.body;
                var text = source ? (source.textContent || '').trim() : '';
                var isJson = text.charAt(0) === '{' || text.charAt(0) === '[';
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'wallet-page', text: isJson ? text : '' }));
              })();
              true;
            `);
            return;
          }
          webViewRef.current?.injectJavaScript(`
            (function () {
              var body = document.body ? (document.body.innerText || '') : '';
              var trimmed = body.trim();
              if ((trimmed.indexOf('{') === 0 || trimmed.indexOf('[') === 0) && /"success"\\s*:\\s*true|"status"\\s*:\\s*"success"/i.test(trimmed)) {
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'payment-success' }));
              }
            })();
            true;
          `);
        }}
        onError={() => {
          setLoading(false);
          if (!walletResultHandledRef.current) setWalletProcessing(false);
        }}
        onMessage={(event) => {
          try {
            const message = JSON.parse(event.nativeEvent.data || '{}');
            if (usesPaymentResult) {
              if (message.type !== 'wallet-page') return;
              if (message.text) (isWalletTopUp ? handleWalletTopUpResult : handleBookingResult)(message.text);
              else if (!walletResultHandledRef.current) setWalletProcessing(false);
              return;
            }
            if (message.type === 'payment-success') {
              handleNavigation({ nativeEvent: { url: 'https://courier.yogayog.net/api/payment/callback/success' } });
            }
          } catch (error) {
            console.log('[BillDesk] callback message parse error:', error.message);
          }
        }}
        onShouldStartLoadWithRequest={(request) => {
          if (usesPaymentResult) return true;
          const nextUrl = String(request.url || '').toLowerCase();
          if (/(success|approved|completed|transactionstatus|callback)/.test(nextUrl)) {
            handleNavigation({ nativeEvent: { url: request.url } });
            return false;
          }
          return true;
        }}
        onNavigationStateChange={handleNavigation}
        onHttpError={event => {
          console.log('Payment HTTP error:', event.nativeEvent.statusCode);
        }}
        style={styles.webview}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webview: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 12,
    color: '#333333',
  },
});

export default BillDeskPayment;
