import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';

import { useHome } from '../contexts/HomeContext';
import colors from './styles/colors';
import styles from './styles/styles';
import navigationStrings from '../constants/navigationStrings';

const WalletScreen = ({ route }) => {
  const navigation = useNavigation();
  const { fetchRiderOrderPaymentDetails } = useHome();
  const internalOrderId = route?.params?.id;
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPaymentDetails = useCallback(async () => {
    if (!internalOrderId) {
      setError('Internal order ID is missing.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const details = await fetchRiderOrderPaymentDetails(internalOrderId);
      setPaymentDetails(details);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load payment details.');
    } finally {
      setLoading(false);
    }
  }, [fetchRiderOrderPaymentDetails, internalOrderId]);

  useEffect(() => {
    loadPaymentDetails();
  }, [loadPaymentDetails]);

  const amount = Number(paymentDetails?.original_price || 0);
  const paymentMethod = String(paymentDetails?.payment_method || route?.params?.paymentMethod || '').toLowerCase();
  const paymentTitle = paymentMethod
    ? paymentMethod.includes('wallet') ? 'Wallet' : 'Online'
    : 'Wallet';

  return (
    <View style={styles.screen}>
        <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />

      <View style={styles.titleBar}>
        <Pressable
          style={styles.titleBarBack}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.titleBarBackText}>‹</Text>
        </Pressable>
        <Text style={styles.titleBarText}>{paymentTitle}</Text>
        <View style={styles.titleBarSpacer} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.gold} style={styles.loading} />
      ) : error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Could not load payment details</Text>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={loadPaymentDetails}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>ORDER AMOUNT</Text>
            <Text style={styles.amount}>₹{amount.toFixed(2)}</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{paymentDetails?.payment_status || 'Pending'}</Text>
            </View>
          </View>

          <View style={styles.detailsCard}>
            <Text style={styles.sectionTitle}>Order information</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order ID</Text>
              <Text style={styles.detailValue}>{paymentDetails?.order_id || route?.params?.orderId || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment method</Text>
              <Text style={styles.detailValue}>{paymentDetails?.payment_method || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment status</Text>
              <Text style={styles.detailValue}>{paymentDetails?.payment_status || 'N/A'}</Text>
            </View>
          </View>

          <Text style={styles.footerText}>Payment information fetched from the order record.</Text>
        </View>
      )}
    </View>
  );
};

export default WalletScreen
