import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, Image, Modal, PanResponder, Pressable, RefreshControl, ScrollView, Switch, Text, TextInput, View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Camera, CameraView } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import MapView, { Callout, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import navigationStrings from '../constants/navigationStrings';
import { useAuth } from '../contexts/AuthContext';
import { useHome } from '../contexts/HomeContext';
import colors from './styles/colors';
import styles from './styles/styles';
import { startLiveLocation } from '../Services/LocationService';
import {
  startBackgroundLocation,
  stopBackgroundLocation,
} from '../Services/BackgroundLocation';
const fallbackLocation = { latitude: 22.5186, longitude: 88.3477 };
const RIDER_AVAILABILITY_KEY = 'riderAvailability';
const LIVE_LOCATION_ORDER_ID_KEY = 'YOGAYOG_LIVE_LOCATION_ORDER_ID';
const LIVE_LOCATION_FLAG_KEY = 'YOGAYOG_LIVE_LOCATION_FLAG';
const barcodeImage = require('../image/barcode.png');
const googlePlacesApiKey = 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo';
const normalizePaymentMode = (value) => String(value || 'prepaid').toLowerCase().replace(/[\s_-]/g, '') === 'postpaid' ? 'postpaid' : 'prepaid';

const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
};

const AnimatedOrderCard = ({ order, navigation, assignedBlinkOpacity }) => {
  const isAssigned = String(order.status || '').toLowerCase() === 'assigned';
  console.log('Rendering order card for order:', order.code, 'Status:', order.status, 'isAssigned:', isAssigned);
  const statusText = order.status
    ? String(order.status).toLowerCase() === 'rider_accepted'
      ? 'Rider Accepted'
      : order.status.replace(/_/g, ' ')
    : 'Order';
  const statusStyle = [
    styles.orderStatus,
    order.status === 'delivered' && styles.deliveredStatus,
    isAssigned && styles.assignedStatus,
  ];

  return (
    <View>
      <Pressable
        style={styles.orderCard}
        onPress={() => {
          const normalizedStatus = String(order.status || '').toLowerCase();
          const targetScreen = normalizedStatus === 'assigned' || normalizedStatus === 'delivered'
            ? navigationStrings.ACCEPTREJECTORDER
            : navigationStrings.ORDERCHAINSCREEN;

          navigation.navigate(targetScreen, {
            order,
            orderId: order.id || order.order_pk_id,
          });
        }}
      >
        <Text style={styles.orderMeta}>Order #{order.code} · {order.customer_name || 'Customer'}</Text>
        <Text style={styles.orderDetail}>📞 {order.customer_phone || 'Phone unavailable'}</Text>
        <Text style={styles.orderDetail}>Pickup: {order.pickup_area || 'Not available'}</Text>
        <Text style={styles.orderDetail}>Drop: {order.drop_area || 'Not available'}</Text>
        <Text style={styles.fare}>₹{Number(order.amount || 0).toFixed(2)}</Text>
        <Text style={styles.fareLabel}>{statusText}</Text>
        {!isAssigned && (
          <Pressable
            style={{
              alignSelf: 'flex-end',
              marginTop: 8,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 10,
              backgroundColor: colors.gold,
            }}
            onPress={(event) => {
              event.stopPropagation?.();
              navigation.navigate(navigationStrings.RESCHEDULEDELIVERY, {
                order,
                id: order.id || order.order_pk_id,
                orderId: order.id || order.order_pk_id,
              });
            }}
          >
            <Text style={{ color: '#080808', fontSize: 11, fontWeight: '900' }}>Reschedule</Text>
          </Pressable>
        )}
        <Text style={styles.orderDate}>
          {order.created_at || ''}
          {order.status ? (isAssigned ? (
            <Animated.Text style={[statusStyle, { opacity: assignedBlinkOpacity }]}>
              {'  '}{statusText}
            </Animated.Text>
          ) : (
            <Text style={statusStyle}>{'  '}{statusText}</Text>
          )) : null}
        </Text>
      </Pressable>
    </View>
  );
};

const HomeScreen = ({ navigation, onNavigateToTab, profile: preloadedProfile }) => {
  const openQrScanner = async () => {
    try {
      const permission = await Camera.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Camera permission required', 'Please allow camera access to scan a QR or barcode.');
        return;
      }

      setHasScanned(false);
      setIsScannerVisible(true);
    } catch (error) {
      Alert.alert('Scanner unavailable', error?.message || 'Unable to open the QR scanner.');
    }
  };

  const { width: windowWidth } = useWindowDimensions();
  const deviceWidth = windowWidth || Dimensions.get('window').width;
  const isCompactWidth = deviceWidth <= 360;
  const responsiveContentStyle = { paddingHorizontal: isCompactWidth ? 6 : 10 };
  const mapRef = useRef(null);
  const riderMarkerRef = useRef(null);
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [riderAddress, setRiderAddress] = useState('');
  const [isAddressLoading, setIsAddressLoading] = useState(false);
  const [isLocationModalVisible, setIsLocationModalVisible] = useState(false);
  const [isOfflineDialogVisible, setIsOfflineDialogVisible] = useState(false);
  const [offlineDialogMessage, setOfflineDialogMessage] = useState('');
  const [isScannerVisible, setIsScannerVisible] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [isOnlineUpdating, setIsOnlineUpdating] = useState(false);
  const [isNewBookingDialogVisible, setIsNewBookingDialogVisible] = useState(false);
  const [newBookingPhone, setNewBookingPhone] = useState('');
  const [newBookingLoading, setNewBookingLoading] = useState(false);
  const [newBookingError, setNewBookingError] = useState('');
  const [newBookingSuccess, setNewBookingSuccess] = useState('');
  const [newBookingCustomer, setNewBookingCustomer] = useState(null);
  const [customerPickerType, setCustomerPickerType] = useState(null);
  const [isNewBookingAddressSearchVisible, setIsNewBookingAddressSearchVisible] = useState(false);
  const [newBookingAddressSearch, setNewBookingAddressSearch] = useState('');
  const [newBookingAddressSuggestions, setNewBookingAddressSuggestions] = useState([]);
  const [newBookingAddressLoading, setNewBookingAddressLoading] = useState(false);
  const [isNewBookingExpanded, setIsNewBookingExpanded] = useState(false);
  const newBookingSheetDragY = useRef(new Animated.Value(0)).current;
  const newBookingLookupPhoneRef = useRef('');
  const newBookingSheetPanResponder = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 8,
    onPanResponderGrant: () => {
      newBookingSheetDragY.setValue(0);
    },
    onPanResponderMove: (_, gesture) => {
      const clampedDy = Math.max(-180, Math.min(280, gesture.dy));
      newBookingSheetDragY.setValue(clampedDy);
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dy < -50) setIsNewBookingExpanded(true);
      if (gesture.dy > 70) setIsNewBookingExpanded(false);
      Animated.spring(newBookingSheetDragY, {
        toValue: 0,
        tension: 80,
        friction: 10,
        useNativeDriver: true,
      }).start();
    },
  })).current;
  const assignedBlinkOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const newBookingIconOpacity = useRef(new Animated.Value(1)).current;
  const handWave = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  const handleBarcodeScanned = ({ data, type }) => {
    if (hasScanned) return;

    setHasScanned(true);
    setIsScannerVisible(false);
    Alert.alert('Scan successful', data || `${type} detected`);
  };

  useEffect(() => {
    const logoAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, {
          toValue: 1.08,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );

    logoAnimation.start();

    return () => logoAnimation.stop();
  }, [logoScale]);

  useEffect(() => {
    const handAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(handWave, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.timing(handWave, { toValue: -1, duration: 180, useNativeDriver: true }),
        Animated.timing(handWave, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.delay(1200),
      ])
    );

    handAnimation.start();
    return () => handAnimation.stop();
  }, [handWave]);

  useEffect(() => {
    const iconBlinkAnimation = Animated.loop(
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(newBookingIconOpacity, {
          toValue: 0.25,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(newBookingIconOpacity, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }),
      ])
    );

    iconBlinkAnimation.start();
    return () => iconBlinkAnimation.stop();
  }, [newBookingIconOpacity]);

  const handRotation = handWave.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-18deg', '0deg', '18deg'],
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const {
    fetchRiderProfile,
    riderProfile: authRiderProfile,
  } = useAuth();
  const {
    fetchRiderProfile: fetchHomeRiderProfile,
    fetchRiderOrders,
    fetchRiderTodaysEarnings,
    updateRiderOnlineStatus,
    riderOnlineStatus,
    riderOrders,
    todayEarnings,
    todayDelivered,
    earningsByPeriod,
    fetchCustomerDetailsByMobile,
    registerBookingCustomer,
  } = useHome();
  const riderProfile = preloadedProfile || authRiderProfile;
  const isOnline = riderOnlineStatus;
  const [optimisticOnlineStatus, setOptimisticOnlineStatus] = useState(null);
  const displayedOnlineStatus = optimisticOnlineStatus ?? isOnline;

  const openAllProfile = async () => {
    try {
      await fetchHomeRiderProfile();
    } catch (error) {
      console.log('[HomeScreen] profile preload error:', error.message);
    }

    navigation.navigate(navigationStrings.ALLPROFILESCREEN);
  };

  useEffect(() => {
    if (optimisticOnlineStatus !== null && optimisticOnlineStatus === isOnline) {
      setOptimisticOnlineStatus(null);
    }
  }, [isOnline, optimisticOnlineStatus]);

  const handleRefresh = async () => {
    setIsRefreshing(true);

    try {
      await Promise.allSettled([
        fetchRiderProfile(),
        fetchRiderOrders(),
        fetchRiderTodaysEarnings(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  };

  const todaySummary = earningsByPeriod.today || {};
  const todayCodAmount = Number(todaySummary.total_cod_amount || 0);
  const activeOrdersCount = riderOrders.filter((order) => {
    const status = String(order.status || '').toLowerCase();
    return !['delivered', 'cancelled', 'canceled', 'non_delivery', 'rto'].includes(status);
  }).length;
  const availableOrders = riderOrders.filter(
    (order) => String(order.status || '').toLowerCase() === 'assigned'
  );

  useEffect(() => {
    if (preloadedProfile) return;
    fetchRiderProfile().catch(() => {});
  }, [fetchRiderProfile, preloadedProfile]);

  useEffect(() => {
    if (!isOnline) {
      return undefined;
    }

    fetchRiderOrders().catch(() => {});
  }, [fetchRiderOrders, isOnline]);

  useEffect(() => {
    fetchRiderTodaysEarnings().catch(() => {});
  }, [fetchRiderTodaysEarnings]);
  useEffect(() => {
    let subscription;
    let mounted = true;

    async function trackLocation() {
      try {
        const sub = await startLiveLocation((lat, lng) => {
          if (mounted) {
            setLatitude(lat);
            setLongitude(lng);
            console.log('Updated Location:', lat, lng);
          }
        });

        if (mounted) {
          subscription = sub;
        } else {
          sub.remove();
        }
      } catch (error) {
        console.log('Location error:', error);
      }
    }

    trackLocation();

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);
  const riderName = riderProfile?.name || '';
  const hasRiderName = Boolean(String(riderProfile?.name || '').trim());
  const riderInitials = riderName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const riderLocation = latitude !== null && longitude !== null
    ? { latitude, longitude }
    : fallbackLocation;
  const hasAssignedOrder = riderOrders.some(
    (order) => String(order.status || '').toLowerCase() === 'assigned'
  );

  useEffect(() => {
    if (!hasAssignedOrder) {
      assignedBlinkOpacity.setValue(1);
      return undefined;
    }

    const blinkAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(assignedBlinkOpacity, {
          toValue: 0.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(assignedBlinkOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );

    blinkAnimation.start();
    return () => blinkAnimation.stop();
  }, [assignedBlinkOpacity, hasAssignedOrder]);

  const loadRiderAddress = async () => {
    setIsAddressLoading(true);

    try {
      const results = await Location.reverseGeocodeAsync(riderLocation);
      const place = results[0];
      const address = place
        ? [place.name, place.street, place.district, place.city, place.region, place.postalCode]
          .filter(Boolean)
          .join(', ')
        : 'Address unavailable';

      setRiderAddress(address);
      console.log('Rider marker pressed. Fetching address...address:', address);
      setIsLocationModalVisible(true);

    } catch (error) {
      console.log('Address lookup error:', error);
      setRiderAddress('Address unavailable');
    } finally {
      setIsAddressLoading(false);
    }
  };

  const focusRiderLocation = () => {
    mapRef.current?.animateToRegion(
      {
        ...riderLocation,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      },
      500
    );
  };

  const handleRiderMarkerPress = () => {
    riderMarkerRef.current?.showCallout();
    loadRiderAddress();
  };

  const handleLocationPillPress = () => {
    focusRiderLocation();
    loadRiderAddress();
  };

  const logCurrentLocation = async (label) => {
    try {
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude: currentLatitude, longitude: currentLongitude } = currentLocation.coords;

      setLatitude(currentLatitude);
      setLongitude(currentLongitude);
      console.log(`${label} Latitude1:`, currentLatitude);
      console.log(`${label} Longitude1:`, currentLongitude);
    } catch (error) {
      console.log(`${label} location error:`, error.message);
    }
  };

  const startTracking = async () => {
    try {
      await startBackgroundLocation();
      console.log('Background tracking started');
      await logCurrentLocation('Background');
    } catch (error) {
      console.log('Tracking error:', error.message);
    }
  };
  const stopTracking = async () => {
    try {
      await stopBackgroundLocation();
      console.log('Background tracking stopped');
      await logCurrentLocation('Background');
    } catch (error) {
      console.log('Stop error:', error.message);
    }
  };
  const handleOnlineToggle = async (nextIsOnline) => {
    if (isOnlineUpdating || nextIsOnline === displayedOnlineStatus) return;

    setIsOnlineUpdating(true);
    setOptimisticOnlineStatus(nextIsOnline);

    try {
      if (!nextIsOnline) {
      try {
        const [liveLocationFlag, liveLocationOrderId] = await Promise.all([
          AsyncStorage.getItem(LIVE_LOCATION_FLAG_KEY),
          AsyncStorage.getItem(LIVE_LOCATION_ORDER_ID_KEY),
        ]);

        if (['start', 'on_the_way'].includes(liveLocationFlag)) {
          // const message = `Order ${liveLocationOrderId || ''} is still active. Complete delivery before going offline.`.trim();
          const message = `Order is still active. Complete delivery before going offline.`.trim();

          setOfflineDialogMessage(message);
          setIsOfflineDialogVisible(true);

          setOptimisticOnlineStatus(null);
          return;
        }
      } catch (error) {
        console.log('Live location status check error:', error);
      }
    }

    try {
      await updateRiderOnlineStatus(nextIsOnline);
      await AsyncStorage.setItem(
        RIDER_AVAILABILITY_KEY,
        nextIsOnline ? 'online' : 'offline'
      );
    } catch (error) {
      console.log('Online status update error:', error);
      setOptimisticOnlineStatus(null);
      return;
    }

      if (nextIsOnline) {
        await startTracking();
        return;
      }

      await stopTracking();
    } finally {
      setIsOnlineUpdating(false);
    }
  };

  const openNewBookingDialog = () => {
    setNewBookingPhone('');
    setNewBookingError('');
    setNewBookingSuccess('');
    setNewBookingCustomer({ name: '', mobile: '', email: '', acc_type: 'Individual', payment_mode: 'prepaid', address: '', city: '', pin: '', state: '' });
    setCustomerPickerType(null);
    newBookingLookupPhoneRef.current = '';
    setIsNewBookingAddressSearchVisible(false);
    setNewBookingAddressSearch('');
    setNewBookingAddressSuggestions([]);
    setIsNewBookingExpanded(true);
    setIsNewBookingDialogVisible(true);
  };

  const handleNewBooking = async (phoneOverride = newBookingPhone) => {
    const mobile = phoneOverride.replace(/\D/g, '');
    if (!/^\d{10}$/.test(mobile)) {
      setNewBookingError('Enter a valid 10-digit phone number.');
      return;
    }

    setNewBookingLoading(true);
    setNewBookingError('');
    try {
      const customer = await fetchCustomerDetailsByMobile(mobile);
      setNewBookingCustomer(customer);
      setNewBookingSuccess('');
    } catch (error) {
      setNewBookingCustomer((current) => ({ ...(current || {}), id: null }));
      setNewBookingError(error?.response?.data?.message || error?.message || 'Customer details not found.');
    } finally {
      setNewBookingLoading(false);
    }
  };

  const handleNewBookingPhoneChange = (value) => {
    const mobile = value.replace(/\D/g, '').slice(0, 10);
    setNewBookingPhone(mobile);
    setNewBookingError('');
    setNewBookingSuccess('');
    setNewBookingCustomer((current) => ({
      ...(current || {}),
      id: null,
      name: '',
      mobile: '',
      email: '',
      address: '',
      city: '',
      pin: '',
      state: '',
      acc_type: 'Individual',
      payment_mode: 'prepaid',
    }));

    if (mobile.length < 10) {
      newBookingLookupPhoneRef.current = '';
      return;
    }

    if (newBookingLookupPhoneRef.current === mobile || newBookingLoading) return;
    newBookingLookupPhoneRef.current = mobile;
    handleNewBooking(mobile);
  };

  const updateNewBookingCustomer = (key, value) => {
    setNewBookingCustomer((current) => ({ ...(current || {}), [key]: value }));
  };

  useEffect(() => {
    if (!isNewBookingAddressSearchVisible || newBookingAddressSearch.trim().length < 2) {
      setNewBookingAddressSuggestions([]);
      return undefined;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setNewBookingAddressLoading(true);
      try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', {
          params: {
            input: newBookingAddressSearch.trim(),
            key: googlePlacesApiKey,
            components: 'country:in',
            location: '22.5726,88.3639',
            radius: 50000,
            strictbounds: true,
          },
        });
        if (active) setNewBookingAddressSuggestions(response.data?.predictions || []);
      } catch (error) {
        if (active) setNewBookingError(error?.message || 'Unable to search addresses.');
      } finally {
        if (active) setNewBookingAddressLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isNewBookingAddressSearchVisible, newBookingAddressSearch]);

  const selectNewBookingAddressSuggestion = async (suggestion) => {
    setNewBookingAddressLoading(true);
    try {
      const response = await axios.get('https://maps.googleapis.com/maps/api/place/details/json', {
        params: {
          place_id: suggestion.place_id,
          fields: 'formatted_address,address_components,geometry',
          key: googlePlacesApiKey,
        },
      });
      const result = response.data?.result || {};
      const components = result.address_components || [];
      const component = (type) => components.find((item) => item.types?.includes(type))?.long_name || '';
      updateNewBookingCustomer('address', result.formatted_address || suggestion.description || '');
      updateNewBookingCustomer('city', component('locality') || component('postal_town') || component('administrative_area_level_2'));
      updateNewBookingCustomer('pin', component('postal_code'));
      updateNewBookingCustomer('state', component('administrative_area_level_1'));
      setIsNewBookingAddressSearchVisible(false);
    } catch (error) {
      setNewBookingError(error?.message || 'Unable to load selected address.');
    } finally {
      setNewBookingAddressLoading(false);
    }
  };

  const openCustomerBooking = () => {
    if (!newBookingCustomer?.id) return;
    setIsNewBookingDialogVisible(false);
    navigation.navigate(navigationStrings.NEWBOOKING, {
      customerId: newBookingCustomer.id,
      customer: newBookingCustomer,
    });
  };

  const registerNewBookingCustomer = async () => {
    const customer = newBookingCustomer || {};
    const mobile = String(newBookingPhone || customer.mobile || '').replace(/\D/g, '');
    if (!customer.name?.trim() || !/^\S+@\S+\.\S+$/.test(String(customer.email || '').trim())) {
      setNewBookingError('Enter customer name and a valid email.');
      return;
    }
    if (!/^\d{10}$/.test(mobile) || !customer.address?.trim() || !customer.city?.trim() || !customer.state?.trim() || !String(customer.pin || '').trim()) {
      setNewBookingError('Complete mobile, address, city, PIN and state.');
      return;
    }
    setNewBookingLoading(true);
    setNewBookingError('');
    try {
      const registered = await registerBookingCustomer({
        name: customer.name.trim(),
        email: customer.email.trim(),
        client_type: String(customer.acc_type || 'Individual').toLowerCase(),
        payment_mode: normalizePaymentMode(customer.payment_mode),
        markup_type: 'percent',
        address: customer.address.trim(),
        city: customer.city.trim(),
        state: customer.state.trim(),
        pincode: String(customer.pin).trim(),
        mobile,
      });
      setNewBookingCustomer((current) => ({ ...(current || {}), ...registered, id: registered.id }));
      setNewBookingSuccess('Account created successfully');
      setNewBookingError('');
    } catch (error) {
      setNewBookingError(error?.response?.data?.message || error?.message || 'Customer registration failed.');
    } finally {
      setNewBookingLoading(false);
    }
  };
  const canOpenNewBooking = Boolean(newBookingCustomer?.id || newBookingSuccess);
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />
      <View style={styles.header}>
        {/* <View style={styles.ring} /> */}
        <View style={styles.greetingRow}>
          <Animated.Image
            source={require('../../assets/yogayoglogo2.png')}
            style={[styles.logo, { transform: [{ scale: logoScale }] }]}
            resizeMode="contain"
          />
          {/* <Text style={styles.greeting}>
            {getTimeBasedGreeting()}{' '}
            <Animated.Text style={{ marginLeft: 5, color: '#FFFFFF', fontSize: 25, transform: [{ rotate: handRotation }] }}>
              ✋︎
            </Animated.Text>
          </Text> */}
          <View style={styles.headerActions}>
            <Pressable
              accessibilityLabel="Open QR payment scanner"
              accessibilityRole="button"
              style={styles.qrButton}
              onPress={openQrScanner}
            >
              <Image
                source={barcodeImage}
                style={styles.qrButtonImage}
                resizeMode="contain"
                accessibilityLabel="QR and barcode scanner"
              />
            </Pressable>
            <Pressable
              style={styles.walletButton}
              onPress={() => navigation.navigate(navigationStrings.WITHDRAWEARNINGS)}
            >
              <Text style={styles.walletButtonText}>Wallet</Text>
            </Pressable>
          </View>
          <Pressable
            style={[styles.avatar, styles.headerAvatar]}
            onPress={openAllProfile}
          >
            <Text style={styles.avatarText}>{riderInitials}</Text>
          </Pressable>
        </View>
       
        {/* <Text style={styles.vehicle}>🏍️ {vehicleDetails || 'Bike · KA 01 AB 1234'}</Text>  */}
      </View>

      <Animated.ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, responsiveContentStyle]}
        refreshControl={(
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.gold]}
            tintColor={colors.gold}
          />
        )}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
      {hasRiderName && (
        <View style={styles.nameHomeRow}>
          <Text style={styles.name}>{riderName}</Text>
          <Pressable
            accessibilityLabel="Open new booking"
            accessibilityRole="button"
            style={styles.newBookingButton}
            onPress={openNewBookingDialog}
          >
            <Animated.Text style={[styles.newBookingIcon, { opacity: newBookingIconOpacity }]}>📦</Animated.Text>
            <Text style={styles.newBookingButtonText}>New Booking</Text>
          </Pressable>
        </View>
      )}
      <View style={styles.statusCard}>
        <View>
          <Text style={styles.statusTitle}>Status: <Text style={displayedOnlineStatus ? styles.online : styles.offline}>{displayedOnlineStatus ? 'Online' : 'Offline'}</Text></Text>
          <Text style={styles.statusSubtext}>
            {displayedOnlineStatus ? 'You are receiving new orders' : 'You are offline and not receiving new orders'}
          </Text>
        </View>
        <Switch
          value={displayedOnlineStatus}
          onValueChange={handleOnlineToggle}
          thumbColor={colors.white}
          trackColor={{ false: '#F54927', true: colors.green }}
          style={{ transform: [{ scaleX: 1.20 }, { scaleY: 1.20 }] }}
        />
      </View>

      <Text style={styles.sectionTitle}>Today&apos;s Working Details</Text>
      <View style={styles.metrics}>
        <View style={styles.metricRow}>
          <Pressable style={[styles.metricCard, styles.metricCardRow]} onPress={() => onNavigateToTab('earnings')}>
            <Text style={styles.earnings}>₹{todayEarnings.toFixed(2)}</Text>
            <Text style={styles.metricLabel}>Today&apos;s Earnings</Text>
          </Pressable>
          <Pressable style={[styles.metricCard, styles.metricCardRow]} onPress={() => onNavigateToTab('active', 'today_payment_done')}>
            <Text style={styles.deliveries}>{todayDelivered}</Text>
            <Text style={styles.metricLabel}>Deliveries Done</Text>
          </Pressable>
        </View>
        <View style={styles.metricRow}>
          <View style={[styles.metricCard, styles.metricCardRow]}><Text style={styles.codCollected}>₹{todayCodAmount.toFixed(2)}</Text><Text style={styles.metricLabel}>COD Collected</Text></View>
          <Pressable style={[styles.metricCard, styles.metricCardRow]} onPress={() => onNavigateToTab('active', 'order_in_queue')}>
            <Text style={styles.activeOrders}>{activeOrdersCount}</Text>
            <Text style={styles.metricLabel}>Orders in Queue</Text>
          </Pressable>
        </View>
      </View>

      {/* <Text style={styles.sectionTitle}>Your Location</Text> */}
       {/* <Pressable style={styles.locationPill} onPress={handleLocationPillPress}>
          <Text style={styles.locationText}>
            📍 {latitude !== null && longitude !== null ? 'Live rider location' : 'Jodhpur Park, Kolkata'}
          </Text>
        </Pressable> */}
      {/* <View style={styles.map}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.mapFill}
          initialRegion={{ ...fallbackLocation, latitudeDelta: 0.012, longitudeDelta: 0.012 }}
          showsUserLocation={latitude !== null && longitude !== null}
          showsMyLocationButton={false}
          showsCompass={false}
          toolbarEnabled={false}
        >
          <Marker
            ref={riderMarkerRef}
            coordinate={riderLocation}
            anchor={{ x: 0.5, y: 1 }}
            title="Live rider location"
            onPress={handleRiderMarkerPress}
          >
            <View style={styles.riderMarker}>
              <View style={styles.riderMarkerDot} />
            </View>
            <Callout>
              <View style={styles.locationCallout}>
                <Text style={styles.calloutTitle}>Live rider location</Text>
                <Text style={styles.calloutCoordinates}>
                  {riderLocation.latitude.toFixed(6)}, {riderLocation.longitude.toFixed(6)}
                </Text>
                <Text style={styles.calloutAddress}>
                  {isAddressLoading ? 'Loading address...' : riderAddress || 'Tap marker to load address'}
                </Text>
              </View>
            </Callout>
          </Marker>
        </MapView> */}
        {/* <Pressable style={styles.locationPill} onPress={handleRiderMarkerPress}>
          <Text style={styles.locationText}>
            📍 {latitude !== null && longitude !== null ? 'Live rider location' : 'Jodhpur Park, Kolkata'}
          </Text>
        </Pressable> */}
      {/* </View> */}

      {isOnline ? (
        <>
          <View style={styles.orderHeading}><Text style={styles.sectionTitle}>Available Orders</Text><Text style={styles.nearby}>{availableOrders.length} orders</Text></View>
          {availableOrders.length > 0 ? availableOrders.map((order) => (
            <AnimatedOrderCard
              key={order.id || order.order_pk_id}
              assignedBlinkOpacity={assignedBlinkOpacity}
              navigation={navigation}
              order={order}
            />
          )) : (
            <View style={styles.offlineCard}>
              <Text style={styles.offlineTitle}>No orders available</Text>
            </View>
          )}
        </>
      ) : (
        <View style={styles.offlineCard}>
          <Text style={styles.sleepingIcon}>😴</Text>
          <Text style={styles.offlineTitle}>You are Offline</Text>
          <Text style={styles.offlineText}>Go online to receive new orders</Text>
        </View>
      )}

      <Modal
        visible={isLocationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLocationModalVisible(false)}
      >
        <View style={styles.locationModalBackdrop}>
          <View style={styles.locationModalCard}>
            <View style={styles.locationModalHeader}>
              <Text style={styles.locationModalIcon}>📍</Text>
              <View>
                <Text style={styles.locationModalTitle}>Live rider location</Text>
                <Text style={styles.locationModalSubtitle}>Current GPS position</Text>
              </View>
            </View>

            <Text style={styles.locationModalLabel}>ADDRESS</Text>
            <Text style={styles.locationModalAddress}>{riderAddress || 'Address unavailable'}</Text>

            {/* <View style={styles.coordinatesRow}>
              <View style={styles.coordinateBox}>
                <Text style={styles.coordinateLabel}>LATITUDE</Text>
                <Text style={styles.coordinateValue}>{riderLocation.latitude.toFixed(6)}</Text>
              </View>
              <View style={styles.coordinateBox}>
                <Text style={styles.coordinateLabel}>LONGITUDE</Text>
                <Text style={styles.coordinateValue}>{riderLocation.longitude.toFixed(6)}</Text>
              </View>
            </View> */}

            <Pressable
              style={styles.locationModalButton}
              onPress={() => setIsLocationModalVisible(false)}
            >
              <Text style={styles.locationModalButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isOfflineDialogVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOfflineDialogVisible(false)}
      >
        <View style={styles.offlineDialogBackdrop}>
          <View style={styles.offlineDialogCard}>
            <View style={styles.offlineDialogIcon}>
              <Text style={styles.offlineDialogIconText}>!</Text>
            </View>
            <Text style={styles.offlineDialogTitle}>Cannot go offline</Text>
            <Text style={styles.offlineDialogMessage}>{offlineDialogMessage}</Text>
            <Pressable
              style={styles.offlineDialogButton}
              onPress={() => setIsOfflineDialogVisible(false)}
            >
              <Text style={styles.offlineDialogButtonText}>Got it</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isScannerVisible}
        animationType="slide"
        onRequestClose={() => setIsScannerVisible(false)}
      >
        <View style={styles.scannerModal}>
          <CameraView
            style={styles.scannerCamera}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'code93', 'upc_a', 'upc_e', 'pdf417', 'datamatrix'],
            }}
            onBarcodeScanned={handleBarcodeScanned}
          />
          <View style={styles.scannerOverlay}>
            <View style={styles.scannerHeader}>
              <Text style={styles.scannerTitle}>Scan QR / Barcode</Text>
              <Pressable
                accessibilityLabel="Close scanner"
                accessibilityRole="button"
                onPress={() => setIsScannerVisible(false)}
                style={styles.scannerCloseButton}
              >
                <Text style={styles.scannerCloseText}>×</Text>
              </Pressable>
            </View>
            <View style={styles.scannerFrame} />
            <Text style={styles.scannerHint}>Place the QR code or barcode inside the frame</Text>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isNewBookingDialogVisible}
        transparent
        animationType="fade"
        onRequestClose={() => !newBookingLoading && setIsNewBookingDialogVisible(false)}
      >
        <View style={styles.newBookingDialogBackdrop}>
          <ScrollView
            style={styles.newBookingDialogScroll}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            nestedScrollEnabled
            contentContainerStyle={styles.newBookingDialogScrollContent}
            showsVerticalScrollIndicator={false}
          >
          <Animated.View
            style={[
              styles.newBookingDialog,
              isNewBookingExpanded ? styles.newBookingDialogExpanded : styles.newBookingDialogCollapsed,
              { transform: [{ translateY: newBookingSheetDragY }] },
            ]}
          >
            <Pressable
              accessibilityRole="adjustable"
              accessibilityLabel="Drag to expand New Booking"
              style={styles.newBookingSheetHandleArea}
              {...newBookingSheetPanResponder.panHandlers}
            >
              <View style={styles.newBookingSheetHandle} />
            </Pressable>
            <Text style={styles.newBookingDialogTitle}>New Booking</Text>
            <Text style={styles.newBookingDialogSubtitle}>Enter customer phone number</Text>
            <TextInput
              value={newBookingPhone}
              onChangeText={handleNewBookingPhoneChange}
              placeholder="Customer phone number"
              placeholderTextColor="#92929A"
              keyboardType="phone-pad"
              maxLength={10}
              autoFocus
              style={styles.newBookingPhoneInput}
            />
            <View style={styles.newBookingCustomerCard}>
              <Text style={styles.newBookingCustomerTitle}>Customer details</Text>
              <View style={styles.newBookingCustomerFieldRow}>
                <TextInput
                  value={newBookingCustomer?.name || ''}
                  onChangeText={(value) => updateNewBookingCustomer('name', value)}
                  placeholder="Name"
                  placeholderTextColor="#92929A"
                  style={[styles.newBookingCustomerInput, styles.newBookingCustomerHalfInput]}
                />
                <TextInput
                  value={newBookingCustomer?.mobile || ''}
                  onChangeText={(value) => updateNewBookingCustomer('mobile', value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="Mobile"
                  placeholderTextColor="#92929A"
                  keyboardType="phone-pad"
                  style={[styles.newBookingCustomerInput, styles.newBookingCustomerHalfInput]}
                />
              </View>
              <View style={styles.newBookingCustomerFieldRow}>
                <Pressable
                  style={[styles.newBookingCustomerInput, styles.newBookingCustomerHalfInput]}
                  onPress={() => setCustomerPickerType('account')}
                >
                  <Text style={styles.newBookingAccountTypeLabel}>Account Type</Text>
                  <Text style={styles.newBookingAccountTypeValue}>{newBookingCustomer?.acc_type || 'Individual'} ▾</Text>
                </Pressable>
                <Pressable
                  style={[styles.newBookingCustomerInput, styles.newBookingCustomerHalfInput]}
                  onPress={() => setCustomerPickerType('payment')}
                >
                  <Text style={styles.newBookingAccountTypeLabel}>Payment Mode</Text>
                  <Text style={styles.newBookingAccountTypeValue}>{normalizePaymentMode(newBookingCustomer?.payment_mode) === 'postpaid' ? 'Postpaid' : 'Prepaid'} ▾</Text>
                </Pressable>
              </View>
              <TextInput
                value={newBookingCustomer?.email || ''}
                onChangeText={(value) => updateNewBookingCustomer('email', value)}
                placeholder="Email"
                placeholderTextColor="#92929A"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.newBookingCustomerInput}
              />
              <Pressable
                style={styles.newBookingCustomerInput}
                onPress={() => {
                  setNewBookingError('');
                  setNewBookingAddressSearch(newBookingCustomer?.address || '');
                  setNewBookingAddressSuggestions([]);
                  setIsNewBookingAddressSearchVisible(true);
                }}
              >
                <Text style={newBookingCustomer?.address ? styles.newBookingAddressValue : styles.newBookingAddressPlaceholder}>
                  {newBookingCustomer?.address || 'Address'}
                </Text>
              </Pressable>
              <View style={styles.newBookingCustomerFieldRow}>
                <TextInput
                  value={newBookingCustomer?.city || ''}
                  onChangeText={(value) => updateNewBookingCustomer('city', value)}
                  placeholder="City"
                  placeholderTextColor="#92929A"
                  style={[styles.newBookingCustomerInput, styles.newBookingCustomerHalfInput]}
                />
                <TextInput
                  value={newBookingCustomer?.pin || ''}
                  onChangeText={(value) => updateNewBookingCustomer('pin', value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="PIN"
                  placeholderTextColor="#92929A"
                  keyboardType="number-pad"
                  style={[styles.newBookingCustomerInput, styles.newBookingCustomerHalfInput]}
                />
              </View>
              <TextInput
                value={newBookingCustomer?.state || ''}
                onChangeText={(value) => updateNewBookingCustomer('state', value)}
                placeholder="State"
                placeholderTextColor="#92929A"
                style={styles.newBookingCustomerInput}
              />
            </View>
            {!!newBookingError && <Text style={styles.newBookingDialogError}>{newBookingError}</Text>}
            {!!newBookingSuccess && <Text style={[styles.newBookingDialogSuccess, { color: '#16833B' }]}>{newBookingSuccess}</Text>}
            <View style={styles.newBookingDialogActions}>
              <Pressable
                style={styles.newBookingCancelButton}
                onPress={() => setIsNewBookingDialogVisible(false)}
                disabled={newBookingLoading}
              >
                <Text style={styles.newBookingCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.newBookingContinueButton, newBookingLoading && { opacity: 0.6 }]}
                onPress={canOpenNewBooking ? openCustomerBooking : registerNewBookingCustomer}
                disabled={newBookingLoading}
              >
                {newBookingLoading ? <ActivityIndicator color="#080808" /> : <Text style={styles.newBookingContinueText}>{canOpenNewBooking ? 'Open New Booking' : 'Register'}</Text>}
              </Pressable>
            </View>
          </Animated.View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={Boolean(customerPickerType)}
        transparent
        animationType="fade"
        onRequestClose={() => setCustomerPickerType(null)}
      >
        <Pressable style={styles.newBookingAccountTypeBackdrop} onPress={() => setCustomerPickerType(null)}>
          <View style={styles.newBookingAccountTypePicker}>
            <Text style={styles.newBookingAccountTypeTitle}>{customerPickerType === 'payment' ? 'Select Payment Mode' : 'Select Account Type'}</Text>
            {(customerPickerType === 'payment' ? ['prepaid', 'postpaid'] : ['Individual', 'Business', 'Ecommerce']).map((type) => (
              <Pressable
                key={type}
                style={styles.newBookingAccountTypeOption}
                onPress={() => {
                  updateNewBookingCustomer(customerPickerType === 'payment' ? 'payment_mode' : 'acc_type', type);
                  setCustomerPickerType(null);
                }}
              >
                <Text style={styles.newBookingAccountTypeOptionText}>{customerPickerType === 'payment' ? (type === 'prepaid' ? 'Prepaid' : 'Postpaid') : type}</Text>
                {((customerPickerType === 'payment' ? normalizePaymentMode(newBookingCustomer?.payment_mode) === type : newBookingCustomer?.acc_type === type)) ? <Text style={styles.newBookingAccountTypeCheck}>✓</Text> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={isNewBookingAddressSearchVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsNewBookingAddressSearchVisible(false)}
      >
        <View style={styles.newBookingAddressSearchBackdrop}>
          <View style={styles.newBookingAddressSearchDialog}>
            <Text style={styles.newBookingAddressSearchTitle}>Search Address</Text>
            <View style={styles.newBookingAddressSearchBox}>
              <Text style={styles.newBookingAddressSearchIcon}>⌕</Text>
              <TextInput
                autoFocus
                value={newBookingAddressSearch}
                onChangeText={setNewBookingAddressSearch}
                placeholder="Search address, city or pincode"
                placeholderTextColor="#92929A"
                style={styles.newBookingAddressSearchInput}
              />
            </View>
            {newBookingAddressLoading ? (
              <ActivityIndicator color="#7656A6" style={styles.newBookingAddressSearchLoader} />
            ) : (
              <ScrollView
                style={styles.newBookingAddressSuggestionList}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {newBookingAddressSuggestions.map((suggestion) => (
                  <Pressable
                    key={suggestion.place_id}
                    style={styles.newBookingAddressSuggestion}
                    onPress={() => selectNewBookingAddressSuggestion(suggestion)}
                  >
                    <Text style={styles.newBookingAddressSuggestionIcon}>⌖</Text>
                    <Text style={styles.newBookingAddressSuggestionText}>{suggestion.description}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {!newBookingAddressLoading && newBookingAddressSearch.trim().length >= 2 && !newBookingAddressSuggestions.length && (
              <Text style={styles.newBookingAddressEmpty}>No matching addresses found.</Text>
            )}
            <Pressable
              style={styles.newBookingAddressCancel}
              onPress={() => setIsNewBookingAddressSearchVisible(false)}
            >
              <Text style={styles.newBookingAddressCancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      </Animated.ScrollView>
    </View>
  );
};

export default HomeScreen;



