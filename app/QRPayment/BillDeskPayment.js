import React, { useContext, useMemo, useState } from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
} from 'react-native';
import { WebView } from 'react-native-webview';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';

const BillDeskPayment = ({ route, navigation }) => {
  const { billdesk } = route.params || {};
  const home = useContext(HomeContext) || {};
  const [finishing, setFinishing] = useState(false);
  const [loading, setLoading] = useState(true);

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

  const handleNavigation = async (event) => {
    if ((!route.params?.national && !route.params?.nationalExport && !route.params?.nationalDomestic) || finishing) return;
    const url = String(event.nativeEvent?.url || '').toLowerCase();
    if (!/(success|approved|completed|transactionstatus)/.test(url)) return;
    setFinishing(true);
    try {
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
      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#FFC800" />
          <Text style={styles.loadingText}>
            Loading BillDesk Payment...
          </Text>
        </View>
      )}

      <WebView
        source={paymentSource}
        javaScriptEnabled
        domStorageEnabled
        onLoadEnd={() => setLoading(false)}
        onError={() => setLoading(false)}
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
