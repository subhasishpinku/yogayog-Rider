import React, { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import HomeContext from '../contexts/HomeContext';
import styles from './styles/styles';
import colors from './styles/colors';

const bookingOptions = [
  { label: 'Bike', image: require('../image/bike4.gif'), route: navigationStrings.BIKESCREEN },
  { label: 'Truck', image: require('../image/truck.gif'), route: navigationStrings.TRUCKSCREEN },
  { label: 'National', image: require('../image/bus.gif'), route: navigationStrings.NATIONALSCREEN },
  { label: 'International\nExport', image: require('../image/airplan.gif'), route: navigationStrings.NATIONALSCREENEXPORT },
  { label: 'International\nImport', image: require('../image/airplan.gif'), route: navigationStrings.NATIONALSCREENIMPORT },
];
const pincodeIcon = require('../image/pincode-lock.png');

const NewBooking = ({ navigation }) => {
  const paymentTitle = 'New Booking';
  const { fetchAgentBookings } = useContext(HomeContext) || {};
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (typeof fetchAgentBookings !== 'function') throw new Error('Booking service is unavailable.');
        const result = await fetchAgentBookings();
        if (active) setBookings(Array.isArray(result) ? result : []);
      } catch (error) {
        if (active) setBookingError(error?.message || 'Unable to load bookings.');
      } finally {
        if (active) setLoadingBookings(false);
      }
    })();
    return () => { active = false; };
  }, [fetchAgentBookings]);

  const bookingAddress = (location = {}) => location.area || location.address || location.city || '—';
  const bookingTitle = (booking) => booking.service_name || booking.sub_service_name || 'Booking';
  const bookingNumber = (booking) => booking.order_no || booking.order_id || booking.id || '—';
  const bookingDate = (booking) => booking.order_date || booking.created_at || '';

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
      
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Wallet Top-up"
          onPress={() => navigation.navigate(navigationStrings.WALLETTOPUP)}
          style={{ width: 90, height: 90, alignItems: 'center', justifyContent: 'center', marginLeft: 2, borderRadius: 12, transform: [{ translateY: 8 }] }}
        >
          <Text style={{ color: '#080808', fontSize: 36, lineHeight: 38 }}>▣</Text>
          <Text style={{ color: '#080808', fontSize: 10, fontWeight: '900', lineHeight: 10, marginTop: -1 }}>Wallet Top-up</Text>
        </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Pincode check" style={styles.titleBarAction} onPress={() => navigation.navigate(navigationStrings.PINCODECHECK)}>
          <Image source={pincodeIcon} style={styles.titleBarActionImage} resizeMode="contain" />
          <Text style={styles.titleBarActionLabel}>Pin Code Check</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.bookingOptionsRow}>
        {bookingOptions.map((option) => (
          <Pressable
            key={option.label}
            accessibilityRole="button"
            accessibilityLabel={`Open ${option.label.replace('\n', ' ')}`}
            style={styles.bookingOption}
            onPress={() => navigation.navigate(option.route)}
          >
            <View style={styles.bookingOptionIconCircle}>
              <Image source={option.image} style={styles.bookingOptionImage} resizeMode="contain" />
            </View>
            <Text style={styles.bookingOptionLabel}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.bookingsSection}>
        <Text style={styles.bookingsSectionTitle}>Your Bookings</Text>
        {!loadingBookings && bookingError ? <Text style={styles.bookingMessage}>{bookingError}</Text> : null}
        {!loadingBookings && !bookingError && !bookings.length ? <Text style={styles.bookingMessage}>No bookings found</Text> : null}
        {bookings.map((booking, index) => <View key={`${booking.id || booking.order_id || index}`} style={styles.bookingCard}>
          <View style={styles.bookingCardTop}><View><Text style={styles.bookingCardTitle}>{bookingTitle(booking)}</Text><Text style={styles.bookingOrderNumber}>Order: {bookingNumber(booking)}</Text></View><Text style={styles.bookingStatus}>{booking.status_text || booking.status || 'Created'}</Text></View>
          <View style={styles.bookingRoute}><View style={styles.bookingRouteBlock}><Text style={styles.bookingRouteLabel}>PICKUP</Text><Text style={styles.bookingRouteValue} numberOfLines={2}>{bookingAddress(booking.pickup)}</Text></View><Text style={styles.bookingArrow}>→</Text><View style={[styles.bookingRouteBlock, styles.bookingDropBlock]}><Text style={styles.bookingRouteLabel}>DROP</Text><Text style={styles.bookingRouteValue} numberOfLines={2}>{bookingAddress(booking.drop)}</Text></View></View>
          <View style={styles.bookingCardBottom}><Text style={styles.bookingDate}>{bookingDate(booking)}</Text><Text style={styles.bookingAmount}>Rs {Number(booking.amount || 0).toFixed(2)}</Text></View>
          <View style={styles.bookingMeta}><Text>{booking.payment_mode || '—'}</Text><Text>{booking.payment_status || 'Pending'}</Text></View>
        </View>)}
      </View>
      </ScrollView>
      {loadingBookings ? <View style={styles.bookingPageLoader} pointerEvents="none"><ActivityIndicator color={colors.background} size="large" /></View> : null}
    </View>
  );
};

export default NewBooking;
