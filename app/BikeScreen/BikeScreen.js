import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import MapView, { Marker, Polyline } from 'react-native-maps';

import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';
import colors from './styles/colors';

const serviceId = 1;
const subServiceId = 2;
const packageTypeId = 1;
const googlePlacesApiKey = 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo';

const emptyLocation = (address) => ({ name: '', mobile: '', address, houseNo: '', city: '', state: '', pincode: '', lat: null, lng: null });
const numberOrNull = (value) => (Number.isFinite(Number(value)) ? Number(value) : null);
const normalizeLocation = (item = {}) => ({
  id: item.id,
  name: String(item.name || ''),
  mobile: String(item.mobile || item.phone || item.phone_number || ''),
  address: String(item.street || item.address || item.full_address || item.house_numb || item.house_no || ''),
  houseNo: String(item.house_no ?? item.house_numb ?? item.house_number ?? item.houseNo ?? item.house_no_number ?? ''),
  city: String(item.city || ''),
  state: String(item.state || ''),
  pincode: String(item.pin || item.pincode || ''),
  lat: numberOrNull(item.lat),
  lng: numberOrNull(item.lon ?? item.lng),
  flag: String(item.flag || ''),
});
const normalizeRate = (item = {}) => ({ vehicleType: String(item.vehicle_type || item.vehicleType || 'bike'), basePrice: Number(item.base_price || item.basePrice || 0), price: Number(item.price || item.final_price || 0) });
const displayAddress = (location) => {
  const address = location.houseNo && location.address && !location.address.toLowerCase().includes(location.houseNo.toLowerCase())
    ? `${location.houseNo}, ${location.address}`
    : location.address;
  return [address, location.city, location.pincode].filter(Boolean).join(', ');
};
const requestErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  if (data?.errors && typeof data.errors === 'object') {
    return Object.entries(data.errors).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`).join('\n');
  }
  return data?.message || error?.message || fallback;
};
const toOrderLocation = (location) => ({
  name: location.name?.trim() || '',
  mobile: location.mobile?.trim() || '',
  address: location.address || '',
  house_no: location.houseNo || '',
  city: location.city || '',
  state: location.state || '',
  pincode: location.pincode || '',
  lat: location.lat,
  lng: location.lng,
  country: 'India',
});
const distanceKm = (from, to) => {
  const radians = (value) => (value * Math.PI) / 180;
  const dLat = radians(to.lat - from.lat);
  const dLng = radians(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const BikeScreen = ({ navigation, route }) => {
  const home = useContext(HomeContext);
  const { fetchBookingLocations, checkBookingPincode, saveBookingLocation, fetchBookingRates, createBookingOrder, fetchBookingWalletBalance, payBookingFromWallet } = home || {};
  const [step, setStep] = useState('address');
  const [pickup, setPickup] = useState(emptyLocation('Fetching current location...'));
  const [drop, setDrop] = useState(emptyLocation('Tap to add destination'));
  const [savedLocations, setSavedLocations] = useState([]);
  const [locationMode, setLocationMode] = useState(null);
  const [placesMode, setPlacesMode] = useState(null);
  const [placeSuggestions, setPlaceSuggestions] = useState([]);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [detailsMode, setDetailsMode] = useState(null);
  const [draftLocation, setDraftLocation] = useState(null);
  const [search, setSearch] = useState('');
  const [rates, setRates] = useState([]);
  const [distance, setDistance] = useState(0);
  const [selectedVehicle, setSelectedVehicle] = useState(0);
  const [showAllVehicles, setShowAllVehicles] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [walletBalance, setWalletBalance] = useState(null);
  const [bookingCustomerId, setBookingCustomerId] = useState(null);

  useEffect(() => {
    if (!route?.params?.openDropDetails) return;
    const returnedPickup = route.params.pickup || emptyLocation('Fetching current location...');
    const returnedDrop = route.params.drop || emptyLocation('Tap to add destination');
    setPickup(returnedPickup);
    setDrop(returnedDrop);
    setDraftLocation({ ...returnedDrop });
    setDetailsMode('drop');
    navigation.setParams?.({ openDropDetails: false });
  }, [navigation, route?.params?.drop, route?.params?.openDropDetails, route?.params?.pickup]);

  useEffect(() => {
    AsyncStorage.getItem('bookingCustomerId')
      .then((id) => {
        setBookingCustomerId(id);
        console.log('[BikeScreen] bookingCustomerId:', id);
      })
      .catch((error) => console.log('[BikeScreen] bookingCustomerId load error:', error));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('bookingCustomer')
      .then((storedCustomer) => {
        if (!storedCustomer) return;

        const customer = JSON.parse(storedCustomer);
        setPickup((previous) => ({
          ...previous,
          name: String(customer.name || previous.name || ''),
          mobile: String(customer.mobile || previous.mobile || ''),
        }));
        // Prefill drop contact too, without overwriting details already entered.
        const fillDropContact = (previous) => ({
          ...previous,
          name: previous.name || String(customer.name || ''),
          mobile: previous.mobile || String(customer.mobile || ''),
        });
        setDrop(fillDropContact);
        setDraftLocation((current) => (current ? fillDropContact(current) : current));
        console.log('[BikeScreen] Pickup customer details:', {
          name: customer.name,
          mobile: customer.mobile,
        });
      })
      .catch((error) => console.log('[BikeScreen] bookingCustomer load error:', error));
  }, []);

  const loadCurrentPickup = useCallback(async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) throw new Error('Location permission is required');
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const [place] = await Location.reverseGeocodeAsync(current.coords);
      setPickup((previous) => ({
        ...previous,
        address: [place?.street, place?.subregion, place?.city].filter(Boolean).join(', ') || 'Current location',
        city: place?.city || place?.subregion || '',
        state: place?.region || '',
        pincode: place?.postalCode || '',
        houseNo: place?.streetNumber || '',
        lat: current.coords.latitude,
        lng: current.coords.longitude,
      }));
    } catch (error) {
      setPickup((previous) => ({ ...previous, address: error.message || 'Unable to get current location' }));
    }
  }, []);

  useEffect(() => { loadCurrentPickup(); }, [loadCurrentPickup]);

  const openLocationPicker = async (mode) => {
    setLocationMode(mode);
    setSearch('');
    setErrorMessage('');
    setLocationLoading(true);
    try {
      const storedCustomerId = bookingCustomerId || await AsyncStorage.getItem('bookingCustomerId');
      const customerId = Number(storedCustomerId);
      if (!Number.isInteger(customerId) || customerId <= 0) {
        throw new Error('Customer ID is missing. Please select the customer again.');
      }
      console.log(`[BikeScreen] ${mode} saved locations customer_id:`, customerId);
      const response = await fetchBookingLocations(serviceId, customerId);
      const normalized = (response || []).map(normalizeLocation);
      setSavedLocations(normalized.filter((item) => {
        const flag = item.flag.toLowerCase();
        if (!flag) return true;
        return mode === 'pickup'
          ? ['pickup', 'pick'].includes(flag)
          : ['drop', 'delivery'].includes(flag);
      }));
    } catch (error) {
      setErrorMessage(requestErrorMessage(error, 'Unable to load saved locations.'));
      setSavedLocations([]);
    } finally {
      setLocationLoading(false);
    }
  };

  const openDetails = (mode) => {
    setDetailsMode(mode);
    setDraftLocation({ ...(mode === 'pickup' ? pickup : drop) });
    setErrorMessage('');
  };

  const openPlacesSearch = (mode) => {
    setPlacesMode(mode);
    setSearch('');
    setPlaceSuggestions([]);
  };

  useEffect(() => {
    if (!placesMode || search.trim().length < 2) {
      setPlaceSuggestions([]);
      return undefined;
    }
    let active = true;
    const timer = setTimeout(async () => {
      setPlacesLoading(true);
      try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', {
          params: { input: search.trim(), key: googlePlacesApiKey, components: 'country:in', location: '22.5726,88.3639', radius: 50000, strictbounds: true },
        });
        if (active) setPlaceSuggestions((response.data?.predictions || []).filter((item) => item.description?.toLowerCase().includes('kolkata')));
      } catch (error) {
        if (active) setErrorMessage(error.message || 'Unable to search locations.');
      } finally {
        if (active) setPlacesLoading(false);
      }
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [placesMode, search]);

  const selectPlaceSuggestion = async (suggestion) => {
    try {
      setPlacesLoading(true);
      const response = await axios.get('https://maps.googleapis.com/maps/api/place/details/json', {
        params: { place_id: suggestion.place_id, fields: 'formatted_address,address_components,geometry', key: googlePlacesApiKey },
      });
      const result = response.data?.result;
      const components = result?.address_components || [];
      const component = (type) => components.find((item) => item.types?.includes(type))?.long_name || '';
      const location = {
        ...(detailsMode ? draftLocation : (placesMode === 'pickup' ? pickup : drop)),
        address: result?.formatted_address || suggestion.description,
        houseNo: component('street_number') || (detailsMode ? draftLocation?.houseNo : ''),
        city: component('locality') || component('postal_town') || component('administrative_area_level_2'),
        state: component('administrative_area_level_1'),
        pincode: component('postal_code'),
        lat: result?.geometry?.location?.lat ?? null,
        lng: result?.geometry?.location?.lng ?? null,
      };
      if (detailsMode) setDraftLocation(location);
      else if (placesMode === 'pickup') setPickup(location);
      else setDrop(location);
      setPlacesMode(null);
    } catch (error) {
      setErrorMessage(error.message || 'Unable to load selected location.');
    } finally {
      setPlacesLoading(false);
    }
  };

  const updateDraft = (key, value) => {
    setDraftLocation((current) => ({ ...(current || emptyLocation('')), [key]: value }));
  };

  const lookupPincode = async (mode, pincode) => {
    const cleanPincode = pincode.trim();
    if (cleanPincode.length !== 6 || !checkBookingPincode) return;
    setPincodeLoading(true);
    setErrorMessage('');
    try {
      const response = await checkBookingPincode(cleanPincode);
      const data = response?.data || response;
      const serviceable = response?.serviceable ?? data?.serviceable;
      const city = data?.city || data?.district || '';
      const state = data?.state || '';
      if (detailsMode) {
        setDraftLocation((current) => ({
          ...(current || emptyLocation('')),
          city: city || current?.city || '',
          state: state || current?.state || '',
          pincode: cleanPincode,
        }));
      } else if (mode === 'pickup') {
        setPickup((current) => ({ ...current, city: city || current.city, state: state || current.state, pincode: cleanPincode }));
      } else {
        setDrop((current) => ({ ...current, city: city || current.city, state: state || current.state, pincode: cleanPincode }));
      }
      if (serviceable === false) setErrorMessage(response?.message || 'This pincode is not serviceable.');
    } catch (error) {
      setErrorMessage(requestErrorMessage(error, 'Unable to check pincode serviceability.'));
    } finally {
      setPincodeLoading(false);
    }
  };

  const saveDetails = async () => {
    if (!draftLocation) return;
    const address = draftLocation.address.trim();
    const pincode = draftLocation.pincode.trim();
    if (!address || address === 'Tap to add destination') {
      setErrorMessage(`Please select a ${detailsMode === 'pickup' ? 'pickup' : 'drop'} location first.`);
      return;
    }
    if (pincode.length !== 6) {
      setErrorMessage(`Please enter a valid ${detailsMode === 'pickup' ? 'pickup' : 'drop'} PIN.`);
      return;
    }
    if (!draftLocation.name.trim() || !/^[0-9]{10}$/.test(draftLocation.mobile.trim()) || !draftLocation.houseNo.trim() || !draftLocation.city.trim() || !draftLocation.state.trim()) {
      setErrorMessage('Please complete name, valid 10-digit phone, house number, city and state.');
      return;
    }
    setErrorMessage('');
    const saved = await saveSelectedLocation(draftLocation, detailsMode);
    if (!saved) return;
    if (detailsMode === 'pickup') setPickup(draftLocation);
    if (detailsMode === 'drop') {
      setDrop(draftLocation);
      await chooseVehicle(pickup, draftLocation);
    }
    setDetailsMode(null);
  };

  const saveSelectedLocation = async (location, mode) => {
    try {
      const storedCustomerId = bookingCustomerId || await AsyncStorage.getItem('bookingCustomerId');
      const customerId = Number(storedCustomerId);
      if (!Number.isInteger(customerId) || customerId <= 0) {
        setErrorMessage('Customer ID is missing. Please select the customer again.');
        return false;
      }

      console.log(`[BikeScreen] ${mode} save customer_id:`, customerId);
      await saveBookingLocation({
        type: mode,
        payload: {
          customer_id: customerId,
          service_id: serviceId,
          name: location.name.trim(),
          mobile: location.mobile.trim(),
          street: location.address.trim(),
          house_numb: location.houseNo.trim(),
          city: location.city.trim(),
          district: location.district?.trim() || location.city.trim(),
          state: location.state.trim(),
          pin: location.pincode.trim(),
          flag: mode === 'pickup' ? 'pick' : 'drop',
          lat: location.lat,
          lon: location.lng,
          country: 'India',
          country_cde: 'IN',
        },
      });
      return true;
    } catch (error) {
      setErrorMessage(requestErrorMessage(error, 'Unable to save location.'));
      return false;
    }
  };

  const selectLocation = async (location) => {
    if (detailsMode) setDraftLocation(location);
    else if (locationMode === 'pickup') setPickup(location);
    else if (locationMode === 'drop') {
      setDrop(location);
      setLocationMode(null);
      await chooseVehicle(pickup, location);
      return;
    }
    setLocationMode(null);
  };

  const chooseVehicle = async (pickupValue = pickup, dropValue = drop) => {
    if (!pickupValue.lat || !pickupValue.lng || !dropValue.lat || !dropValue.lng) {
      Alert.alert('Location required', 'Please select valid pickup and drop locations.');
      return;
    }
    if (!pickupValue.pincode || !dropValue.pincode) {
      Alert.alert('Pincode required', 'Please select locations with valid pincodes.');
      return;
    }
    if (distanceKm(pickupValue, dropValue) > 30) {
      Alert.alert('Distance unavailable', 'Pickup and drop distance must be within 30 km.');
      return;
    }
    setLoading(true);
    setErrorMessage('');
    try {
      await Promise.all([checkBookingPincode(pickupValue.pincode), checkBookingPincode(dropValue.pincode)]);
      const storedCustomerId = bookingCustomerId || await AsyncStorage.getItem('bookingCustomerId');
      const customerId = Number(storedCustomerId);
      if (!Number.isInteger(customerId) || customerId <= 0) {
        throw new Error('Customer ID is missing. Please select the customer again.');
      }
      const response = await fetchBookingRates({ service_id: serviceId, sub_service_id: subServiceId, package_type_id: packageTypeId, weight: 20, pickup_lat: pickupValue.lat, pickup_lng: pickupValue.lng, drop_lat: dropValue.lat, drop_lng: dropValue.lng, pickup_pincode: pickupValue.pincode, delivery_pincode: dropValue.pincode }, customerId);
      console.log('[BikeScreen] passing customerId to ChooseBikeScreen:', customerId);
      const nextRates = (response.rates || []).map(normalizeRate);
      setRates(nextRates);
      setDistance(Number(response.distance || 0));
      setSelectedVehicle(0);
      navigation.navigate(navigationStrings.CHOOSEBIKESCREEN, {
        rates: nextRates,
        distance: Number(response.distance || 0),
        pickup: pickupValue,
        drop: dropValue,
        customerId,
      });
    } catch (error) {
      setErrorMessage(requestErrorMessage(error, 'Unable to calculate delivery rates.'));
    } finally {
      setLoading(false);
    }
  };

  const confirmBooking = async () => {
    const selectedRate = rates[selectedVehicle];
    if (!selectedRate) return;
    setLoading(true);
    try {
      setWalletBalance(await fetchBookingWalletBalance());
      setStep('wallet');
    } catch (error) {
      setErrorMessage(requestErrorMessage(error, 'Unable to load wallet balance.'));
      setWalletBalance(null);
      setStep('wallet');
    } finally {
      setLoading(false);
    }
  };

  const payFromWallet = async () => {
    const selectedRate = rates[selectedVehicle];
    if (!selectedRate || Number(walletBalance || 0) < selectedRate.price) {
      Alert.alert('Insufficient balance', 'Please use online payment or add money to your wallet.');
      return;
    }
    setLoading(true);
    try {
      await payBookingFromWallet(selectedRate.price);
      const response = await createBookingOrder({ order_type: 'local', payment_method: 'WALLET', price: selectedRate.price, pieces: 1, package_type_id: packageTypeId, service_id: serviceId, sub_service_id: subServiceId, pickup_date: new Date().toISOString().slice(0, 10), delivery_instructions: '', pickup: toOrderLocation(pickup), drop: toOrderLocation(drop) });
      Alert.alert('Booking confirmed', `Order ${response.order?.order_id || response.order?.id || ''} created successfully.`, [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (error) {
      Alert.alert('Payment failed', requestErrorMessage(error, 'Unable to complete wallet payment.'));
    } finally {
      setLoading(false);
    }
  };

  const filteredLocations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return savedLocations;
    return savedLocations.filter((item) => [item.name, item.address, item.city, item.pincode].join(' ').toLowerCase().includes(query));
  }, [savedLocations, search]);

  const renderAddressCard = (mode, location) => {
    const isPickup = mode === 'pickup';
    return (
      <View style={styles.addressCard}>
        <View style={[styles.addressHeader, isPickup ? styles.pickupHeader : styles.dropHeader]}>
          <View style={[styles.addressBadge, isPickup ? styles.pickupBadge : styles.dropBadge]}><Text style={styles.addressBadgeText}>{isPickup ? 'P' : 'D'}</Text></View>
          <Text style={styles.addressHeaderText}>{isPickup ? 'PICKUP' : 'DROP'}</Text>
          <Pressable style={styles.savedAddressButton} onPress={() => openLocationPicker(mode)}><Text style={styles.savedAddressText}>▣  SAVED ADDRESS</Text></Pressable>
        </View>
          <Pressable style={styles.addressBody} onPress={() => openDetails(mode)}>
          <Text style={[styles.mapIcon, isPickup && styles.pickupMapIcon]}>◫</Text>
          <View style={styles.addressCopy}><Text style={styles.addressLabel}>{isPickup ? 'PICKUP' : 'DROP'}</Text><Text style={styles.addressValue} numberOfLines={2}>{location.address || 'Tap to add destination'}</Text>{(location.city || location.pincode) && <Text style={styles.addressMeta}>{[location.city, location.pincode, location.state].filter(Boolean).join(', ')}</Text>}</View>
          <Pressable onPress={() => openDetails(mode)} hitSlop={8}><Text style={styles.editText}>✎ Edit</Text></Pressable>
        </Pressable>
      </View>
    );
  };

  const headerTitle = step === 'address' ? 'Bike Deliveries' : step === 'vehicle' ? 'Choose Vehicle' : 'Confirm Booking';
  const selectedRate = rates[selectedVehicle];

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />
      <View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>{headerTitle}</Text><View style={styles.titleBarSpacer} /></View>
      {step === 'vehicle' && <View style={styles.stepsHeader}><Text style={styles.stepDone}>✓ Address</Text><View style={styles.stepLine} /><Text style={styles.stepActive}>2 Vehicle</Text><View style={styles.stepLine} /><Text style={styles.stepMuted}>3 Confirm</Text></View>}
      {step === 'address' && <><ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>{renderAddressCard('pickup', pickup)}{renderAddressCard('drop', drop)}{pickup.lat && pickup.lng && drop.lat && drop.lng && <MapView style={styles.routeMap} userInterfaceStyle="light" mapType="standard" initialRegion={{ latitude: (pickup.lat + drop.lat) / 2, longitude: (pickup.lng + drop.lng) / 2, latitudeDelta: 0.08, longitudeDelta: 0.08 }}><Polyline coordinates={[{ latitude: pickup.lat, longitude: pickup.lng }, { latitude: drop.lat, longitude: drop.lng }]} strokeColor="#111111" strokeWidth={4} /><Marker coordinate={{ latitude: pickup.lat, longitude: pickup.lng }} pinColor="#1C8DFF" /><Marker coordinate={{ latitude: drop.lat, longitude: drop.lng }} pinColor="#FFD400" /></MapView>}{!!errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}</ScrollView><View style={styles.bottomBar}><Pressable style={[styles.primaryButton, loading && styles.disabledButton]} onPress={chooseVehicle} disabled={loading}>{loading ? <ActivityIndicator color="#080808" /> : <Text style={styles.primaryButtonText}>Choose Vehicle →</Text>}</Pressable></View></>}
      {step === 'vehicle' && <><ScrollView contentContainerStyle={styles.content}>{(showAllVehicles ? rates : rates.slice(0, 1)).map((rate, index) => <Pressable key={`${rate.vehicleType}-${index}`} style={[styles.vehicleCard, selectedVehicle === index && styles.vehicleCardSelected]} onPress={() => setSelectedVehicle(index)}><View style={styles.vehicleIcon}><Text style={styles.vehicleEmoji}>{rate.vehicleType.toLowerCase() === 'bike' ? '🏍️' : '🚚'}</Text></View><View style={styles.vehicleCopy}><Text style={styles.vehicleName}>{rate.vehicleType.toUpperCase()}</Text><Text style={styles.vehicleMeta}>Distance {distance.toFixed(2)} km</Text><Text style={styles.vehicleBase}>Base ₹{rate.basePrice.toFixed(2)} + GST</Text></View><View style={styles.vehicleFare}><Text style={styles.fareText}>₹{rate.price.toFixed(2)}</Text><Text style={styles.fareLabel}>est. fare</Text><View style={[styles.radio, selectedVehicle === index && styles.radioSelected]} /></View></Pressable>)}{rates.length > 1 && <Pressable style={styles.viewAllButton} onPress={() => setShowAllVehicles((current) => !current)}><Text style={styles.viewAllText}>{showAllVehicles ? 'Show fewer vehicles' : `View all vehicles (${rates.length})`}</Text></Pressable>}</ScrollView><View style={styles.bottomBar}><Pressable style={styles.primaryButton} onPress={() => setStep('confirm')}><Text style={styles.primaryButtonText}>Continue →</Text></Pressable></View></>}
      {step === 'confirm' && <><ScrollView contentContainerStyle={styles.content}><View style={styles.confirmCard}><Text style={styles.confirmLabel}>Pickup address</Text><Text style={styles.confirmValue}>{displayAddress(pickup)}</Text><Text style={styles.confirmTitle}>View booking details</Text><Text style={styles.confirmTotal}>Total ₹{selectedRate?.price.toFixed(2)}</Text></View><View style={styles.confirmCard}><Text style={styles.dropDetailsTitle}>DROP DETAILS</Text><Text style={styles.detailLabel}>Drop Name</Text><Text style={styles.detailValue}>{drop.name || 'Not provided'}</Text><Text style={styles.detailLabel}>Drop Phone Number</Text><Text style={styles.detailValue}>{drop.mobile || 'Not provided'}</Text><Text style={styles.detailLabel}>Drop House No</Text><Text style={styles.detailValue}>{drop.houseNo || 'Not provided'}</Text></View></ScrollView><View style={styles.bottomBar}><Pressable style={[styles.primaryButton, loading && styles.disabledButton]} onPress={confirmBooking} disabled={loading}>{loading ? <ActivityIndicator color="#080808" /> : <Text style={styles.primaryButtonText}>Confirm Booking</Text>}</Pressable></View></>}
      {step === 'wallet' && <><ScrollView contentContainerStyle={styles.content}><View style={styles.walletHero}><Text style={styles.walletLabel}>AVAILABLE BALANCE</Text><Text style={styles.walletAmount}>{walletBalance === null ? 'Unavailable' : `₹${Number(walletBalance).toFixed(2)}`}</Text></View><View style={styles.walletCard}><View style={styles.walletRow}><Text style={styles.walletRowLabel}>Booking Amount</Text><Text style={styles.walletRowValue}>₹{selectedRate?.price.toFixed(2)}</Text></View><View style={styles.walletDivider} /><View style={styles.walletRow}><Text style={styles.walletRowLabel}>Balance After Payment</Text><Text style={styles.walletRowValue}>₹{Math.max(0, Number(walletBalance || 0) - Number(selectedRate?.price || 0)).toFixed(2)}</Text></View>{!!errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}</View></ScrollView><View style={styles.bottomBar}><Pressable style={[styles.primaryButton, (loading || walletBalance === null || Number(walletBalance) < selectedRate?.price) && styles.disabledButton]} onPress={payFromWallet} disabled={loading || walletBalance === null || Number(walletBalance) < selectedRate?.price}>{loading ? <ActivityIndicator color="#080808" /> : <Text style={styles.primaryButtonText}>Pay ₹{selectedRate?.price.toFixed(2)} from Wallet</Text>}</Pressable></View></>}
      <Modal visible={Boolean(detailsMode)} transparent animationType="slide" onRequestClose={() => setDetailsMode(null)}><View style={styles.modalBackdrop}><KeyboardAvoidingView style={styles.keyboardAvoiding} behavior="padding"><View style={styles.detailsSheet}><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailsScrollContent}><View style={styles.sheetHandle} /><Text style={styles.modalTitle}>{detailsMode === 'pickup' ? 'Pickup details' : 'Drop details'}</Text><Pressable style={styles.searchBox} onPress={() => openPlacesSearch(detailsMode)}><Text style={styles.searchInput}>{draftLocation?.address || (detailsMode === 'pickup' ? 'Search pickup location' : 'Search drop location')}</Text><Text style={styles.searchIcon}>⌕</Text></Pressable><View style={styles.fieldRow}><View style={styles.labeledField}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup PIN' : 'Drop PIN'}</Text><View style={styles.fieldWithLoader}><TextInput placeholder={detailsMode === 'pickup' ? 'Pickup PIN' : 'Drop PIN'} value={draftLocation?.pincode || ''} onChangeText={(value) => { const cleanValue = value.replace(/[^0-9]/g, '').slice(0, 6); updateDraft('pincode', cleanValue); lookupPincode(detailsMode, cleanValue); }} keyboardType="number-pad" style={styles.field} />{pincodeLoading && <ActivityIndicator size="small" color={colors.background} style={styles.inlineLoader} />}</View></View><View style={styles.labeledField}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup House No' : 'Drop House No'}</Text><TextInput placeholder={detailsMode === 'pickup' ? 'Pickup House No' : 'Drop House No'} value={draftLocation?.houseNo || ''} onChangeText={(value) => updateDraft('houseNo', value)} style={styles.field} /></View></View><View style={styles.fieldRow}><View style={styles.labeledField}><Text style={styles.fieldLabel}>City</Text><TextInput placeholder="City" value={draftLocation?.city || ''} onChangeText={(value) => updateDraft('city', value)} style={styles.field} /></View><View style={styles.labeledField}><Text style={styles.fieldLabel}>State</Text><TextInput placeholder="State" value={draftLocation?.state || ''} onChangeText={(value) => updateDraft('state', value)} style={styles.field} /></View></View><View style={styles.fieldRow}><View style={styles.labeledField}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup name' : 'Drop name'}</Text><TextInput placeholder={detailsMode === 'pickup' ? 'Pickup name' : 'Drop name'} value={draftLocation?.name || ''} onChangeText={(value) => updateDraft('name', value)} style={styles.field} /></View><View style={styles.labeledField}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup phone' : 'Drop phone'}</Text><TextInput placeholder={detailsMode === 'pickup' ? 'Pickup phone' : 'Drop phone'} value={draftLocation?.mobile || ''} onChangeText={(value) => updateDraft('mobile', value)} keyboardType="phone-pad" style={styles.field} /></View></View>{!!errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}<Pressable style={[styles.sheetButton, pincodeLoading && styles.disabledButton]} onPress={saveDetails} disabled={pincodeLoading}><Text style={styles.sheetButtonText}>Confirm {detailsMode === 'pickup' ? 'Pickup' : 'Drop'} & Continue →</Text></Pressable></ScrollView></View></KeyboardAvoidingView></View></Modal>
      <Modal visible={Boolean(placesMode)} transparent animationType="fade" onRequestClose={() => setPlacesMode(null)}><View style={styles.placesBackdrop}><View style={styles.placesDialog}><Text style={styles.modalTitle}>Choose {placesMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.placesSearchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput autoFocus value={search} onChangeText={setSearch} placeholder="Search address, city or pincode" style={styles.placesInput} /></View>{placesLoading ? <ActivityIndicator color={colors.background} style={styles.modalLoader} /> : <ScrollView style={styles.placeSuggestionList}>{placeSuggestions.map((suggestion) => <Pressable key={suggestion.place_id} style={styles.placeSuggestion} onPress={() => selectPlaceSuggestion(suggestion)}><Text style={styles.placePin}>⌖</Text><Text style={styles.placeDescription}>{suggestion.description}</Text></Pressable>)}</ScrollView>}{!placesLoading && search.length >= 2 && !placeSuggestions.length && <Text style={styles.emptyText}>No matching locations found.</Text>}<Pressable style={styles.cancelButton} onPress={() => setPlacesMode(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable></View></View></Modal>
      <Modal visible={Boolean(locationMode)} transparent animationType="slide" onRequestClose={() => setLocationMode(null)}><View style={styles.placesBackdrop}><View style={styles.locationModal}><Text style={styles.modalTitle}>Select {locationMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.savedLocationSearchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput value={search} onChangeText={setSearch} placeholder="Search address or city" style={styles.searchInput} /></View>{locationLoading ? <ActivityIndicator color={colors.gold} style={styles.modalLoader} /> : <ScrollView style={styles.locationList}>{filteredLocations.map((location) => <Pressable key={`${location.id}-${location.address}`} style={styles.savedLocationCard} onPress={() => selectLocation(location)}><View style={styles.initialCircle}><Text style={styles.initialText}>{location.name.charAt(0).toUpperCase() || 'S'}</Text></View><View style={styles.savedLocationCopy}><Text style={styles.savedLocationName}>{location.name || 'Saved location'}</Text><Text style={styles.savedLocationPhone}>{location.mobile}</Text><Text style={styles.savedLocationAddress} numberOfLines={2}>{displayAddress(location)}</Text></View><Text style={styles.chevron}>›</Text></Pressable>)}</ScrollView>}{!locationLoading && !filteredLocations.length && <Text style={styles.emptyText}>{errorMessage || 'Customer details not found'}</Text>}<Pressable style={styles.cancelButton} onPress={() => setLocationMode(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable></View></View></Modal>
    </View>
  );
};

export default BikeScreen;
