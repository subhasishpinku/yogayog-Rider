import React, { useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import MapView, { Marker, Polyline } from 'react-native-maps';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';

const SERVICE_ID = 1;
const SUB_SERVICE_ID = 3;
const PACKAGE_TYPE_ID = 1;
const WEIGHT = 100;
const GOOGLE_PLACES_KEY = 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo';
const emptyLocation = (address) => ({ name: '', mobile: '', address, houseNo: '', city: '', state: '', pincode: '', lat: null, lng: null });
const normalize = (item = {}) => ({ id: item.id, name: String(item.name || ''), mobile: String(item.mobile || item.phone || ''), address: String(item.street || item.address || ''), houseNo: String(item.house_no ?? item.house_numb ?? item.house_number ?? ''), city: String(item.city || ''), state: String(item.state || ''), pincode: String(item.pin || item.pincode || ''), lat: Number.isFinite(Number(item.lat)) ? Number(item.lat) : null, lng: Number.isFinite(Number(item.lon ?? item.lng)) ? Number(item.lon ?? item.lng) : null, flag: String(item.flag || '') });
const requestError = (error) => error?.response?.data?.message || error?.message || 'Something went wrong.';

const TruckScreen = ({ navigation, route }) => {
  const home = useContext(HomeContext) || {};
  const { fetchBookingLocations, checkBookingPincode, saveBookingLocation, fetchBookingRates } = home;
  const [pickup, setPickup] = useState(emptyLocation('Fetching current location...'));
  const [drop, setDrop] = useState(emptyLocation('Tap to add destination'));
  const [saved, setSaved] = useState([]);
  const [locationMode, setLocationMode] = useState(null);
  const [detailsMode, setDetailsMode] = useState(null);
  const [draft, setDraft] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState('');
  const [placesMode, setPlacesMode] = useState(null);
  const [placeSearch, setPlaceSearch] = useState('');
  const [placeSuggestions, setPlaceSuggestions] = useState([]);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [bookingCustomerId, setBookingCustomerId] = useState(null);

  useEffect(() => {
    if (!route?.params?.openDropDetails) return undefined;

    const returnedPickup = route.params.pickup || pickup;
    const returnedDrop = route.params.drop || drop;
    setPickup(returnedPickup);
    setDrop(returnedDrop);
    setDraft({ ...returnedDrop });
    setDetailsMode('drop');
    navigation.setParams?.({ openDropDetails: false });
    return undefined;
  }, [navigation, pickup, drop, route?.params?.drop, route?.params?.openDropDetails, route?.params?.pickup]);

  useEffect(() => {
    AsyncStorage.getItem('bookingCustomerId')
      .then((id) => {
        setBookingCustomerId(id);
        console.log('[TruckScreen] bookingCustomerId:', id);
      })
      .catch((error) => console.log('[TruckScreen] bookingCustomerId load error:', error));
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
        setDraft((current) => (current ? fillDropContact(current) : current));
        console.log('[TruckScreen] pickup customer details:', {
          name: customer.name,
          mobile: customer.mobile,
        });
      })
      .catch((error) => console.log('[TruckScreen] bookingCustomer load error:', error));
  }, []);

  useEffect(() => { (async () => { try { const permission = await Location.requestForegroundPermissionsAsync(); if (!permission.granted) return; const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }); const [place] = await Location.reverseGeocodeAsync(current.coords); setPickup((old) => ({ ...old, address: [place?.street, place?.city].filter(Boolean).join(', ') || 'Current location', city: place?.city || '', state: place?.region || '', pincode: place?.postalCode || '', houseNo: place?.streetNumber || '', lat: current.coords.latitude, lng: current.coords.longitude })); } catch (_e) { setPickup((old) => ({ ...old, address: 'Unable to get current location' })); } })(); }, []);
  const openSaved = async (mode) => { setLocationMode(mode); setSearch(''); setError(''); setLocationLoading(true); try { const storedCustomerId = bookingCustomerId || await AsyncStorage.getItem('bookingCustomerId'); const customerId = Number(storedCustomerId); if (!Number.isInteger(customerId) || customerId <= 0) throw new Error('Customer ID is missing. Please select the customer again.'); console.log(`[TruckScreen] ${mode} saved locations customer_id:`, customerId); const result = await fetchBookingLocations(SERVICE_ID, customerId); setSaved((result || []).map(normalize).filter((item) => !item.flag || item.flag.toLowerCase() === mode || item.flag.toLowerCase() === (mode === 'pickup' ? 'pick' : 'drop'))); } catch (e) { setSaved([]); setError(requestError(e)); } finally { setLocationLoading(false); } };
  const openDetails = (mode) => { setDetailsMode(mode); setDraft({ ...(mode === 'pickup' ? pickup : drop) }); setError(''); };
  const openPlacesSearch = (mode) => { setPlacesMode(mode); setPlaceSearch(''); setPlaceSuggestions([]); };
  useEffect(() => {
    if (!placesMode || placeSearch.trim().length < 2) { setPlaceSuggestions([]); return undefined; }
    let active = true;
    const timer = setTimeout(async () => {
      setPlacesLoading(true);
      try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', { params: { input: placeSearch.trim(), key: GOOGLE_PLACES_KEY, components: 'country:in', location: '22.5726,88.3639', radius: 50000, strictbounds: true } });
        if (active) setPlaceSuggestions(response.data?.predictions || []);
      } catch (e) { if (active) setError(requestError(e)); }
      finally { if (active) setPlacesLoading(false); }
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [placesMode, placeSearch]);
  const selectPlaceSuggestion = async (suggestion) => {
    setPlacesLoading(true);
    try {
      const response = await axios.get('https://maps.googleapis.com/maps/api/place/details/json', { params: { place_id: suggestion.place_id, fields: 'formatted_address,address_components,geometry', key: GOOGLE_PLACES_KEY } });
      const result = response.data?.result || {};
      const components = result.address_components || [];
      const component = (type) => components.find((item) => item.types?.includes(type))?.long_name || '';
      setDraft((old) => ({ ...(old || emptyLocation('')), address: result.formatted_address || suggestion.description, houseNo: component('street_number') || old?.houseNo || '', city: component('locality') || component('postal_town') || component('administrative_area_level_2'), state: component('administrative_area_level_1'), pincode: component('postal_code'), lat: result.geometry?.location?.lat ?? old?.lat ?? null, lng: result.geometry?.location?.lng ?? old?.lng ?? null }));
      setPlacesMode(null);
    } catch (e) { setError(requestError(e)); }
    finally { setPlacesLoading(false); }
  };
  const updateDraft = (key, value) => setDraft((old) => ({ ...(old || emptyLocation('')), [key]: value }));
  const saveDetails = async () => { if (!draft?.address || draft.address === 'Tap to add destination' || draft.pincode.length !== 6 || !draft.name.trim() || !/^\d{10}$/.test(draft.mobile.trim()) || !draft.houseNo.trim() || !draft.city.trim() || !draft.state.trim()) { setError('Complete address, PIN, name, valid phone, house number, city and state.'); return; } setLoading(true); setError(''); try { const storedCustomerId = bookingCustomerId || await AsyncStorage.getItem('bookingCustomerId'); const customerId = Number(storedCustomerId); if (!Number.isInteger(customerId) || customerId <= 0) throw new Error('Customer ID is missing. Please select the customer again.'); console.log(`[TruckScreen] ${detailsMode} save customer_id:`, customerId); await saveBookingLocation({ type: detailsMode, payload: { customer_id: customerId, service_id: SERVICE_ID, name: draft.name.trim(), mobile: draft.mobile.trim(), street: draft.address.trim(), house_numb: draft.houseNo.trim(), city: draft.city.trim(), district: draft.city.trim(), state: draft.state.trim(), pin: draft.pincode.trim(), country: 'India', country_cde: 'IN', flag: detailsMode === 'pickup' ? 'pick' : 'drop', lat: draft.lat, lon: draft.lng } }); if (detailsMode === 'pickup') { setPickup(draft); } else { setDrop(draft); setDetailsMode(null); await chooseVehicle(pickup, draft); return; } setDetailsMode(null); } catch (e) { setError(requestError(e)); } finally { setLoading(false); } };
  const selectSaved = async (item) => { const selectedMode = locationMode; if (selectedMode === 'pickup') { setPickup(item); setLocationMode(null); } else { setDrop(item); setLocationMode(null); await chooseVehicle(pickup, item); } };
  const filteredSaved = useMemo(() => saved.filter((item) => `${item.name} ${item.address} ${item.city} ${item.pincode}`.toLowerCase().includes(search.toLowerCase())), [saved, search]);
  const chooseVehicle = async (pickupValue = pickup, dropValue = drop) => { if (!pickupValue.lat || !pickupValue.lng || !dropValue.lat || !dropValue.lng || pickupValue.pincode.length !== 6 || dropValue.pincode.length !== 6) { Alert.alert('Location required', 'Please complete pickup and drop address with valid PIN and map location.'); return; } setLoading(true); setError(''); try { await Promise.all([checkBookingPincode(pickupValue.pincode), checkBookingPincode(dropValue.pincode)]); const storedCustomerId = bookingCustomerId || await AsyncStorage.getItem('bookingCustomerId'); const customerId = Number(storedCustomerId); if (!Number.isInteger(customerId) || customerId <= 0) throw new Error('Customer ID is missing. Please select the customer again.'); console.log('[TruckScreen] rate customer_id:', customerId); const response = await fetchBookingRates({ service_id: SERVICE_ID, sub_service_id: SUB_SERVICE_ID, package_type_id: PACKAGE_TYPE_ID, weight: WEIGHT, pickup_lat: pickupValue.lat, pickup_lng: pickupValue.lng, drop_lat: dropValue.lat, drop_lng: dropValue.lng, pickup_pincode: pickupValue.pincode, delivery_pincode: dropValue.pincode }, customerId); const rates = (response?.rates || []).map((rate) => ({ ...rate, vehicle_type: rate.vehicle_type || rate.vehicleType, base_price: Number(rate.base_price || rate.basePrice || 0), price: Number(rate.price || 0), price_breakdown: rate.price_breakdown || {} })); if (!rates.length) throw new Error('No truck rates found.'); navigation.navigate(navigationStrings.CHOOSETRUCKSCREEN, { rates, pickup: pickupValue, drop: dropValue, distance: Number(response.distance || 0), weight: WEIGHT, customerId }); } catch (e) { setError(requestError(e)); } finally { setLoading(false); } };
  const addressCard = (mode, location) => { const isPickup = mode === 'pickup'; return <View style={styles.card}><View style={[styles.header, isPickup ? styles.pickupHeader : styles.dropHeader]}><View style={[styles.badge, !isPickup && styles.dropBadge]}><Text>{isPickup ? 'P' : 'D'}</Text></View><Text style={styles.headerText}>{isPickup ? 'PICKUP' : 'DROP'}</Text><Pressable style={styles.savedButton} onPress={() => openSaved(mode)}><Text style={styles.savedText}>▣ SAVED ADDRESS</Text></Pressable></View><Pressable style={styles.body} onPress={() => openDetails(mode)}><Text style={styles.bodyIcon}>▣</Text><View style={styles.copy}><Text style={styles.label}>{isPickup ? 'PICKUP' : 'DROP'}</Text><Text style={styles.value}>{location.address}</Text><Text style={styles.meta}>{[location.city, location.pincode, location.state].filter(Boolean).join(', ') || 'Pincode unavailable, State unavailable'}</Text></View><Text style={styles.edit}>✎ Edit</Text></Pressable></View>; };
  return <View style={styles.screen}><StatusBar style="dark" backgroundColor="#FFFFFF" /><View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={[styles.titleBarText, { marginTop: 9 }]}>Truck Delivery</Text><View style={styles.titleBarSpacer} /></View><ScrollView contentContainerStyle={styles.content}>{addressCard('pickup', pickup)}{addressCard('drop', drop)}{pickup.lat !== null && pickup.lng !== null && drop.lat !== null && drop.lng !== null && <MapView style={styles.map} initialRegion={{ latitude: (pickup.lat + drop.lat) / 2, longitude: (pickup.lng + drop.lng) / 2, latitudeDelta: 0.08, longitudeDelta: 0.08 }}><Polyline coordinates={[{ latitude: pickup.lat, longitude: pickup.lng }, { latitude: drop.lat, longitude: drop.lng }]} strokeColor="#111111" strokeWidth={4} /><Marker coordinate={{ latitude: pickup.lat, longitude: pickup.lng }} pinColor="#1C8DFF" /><Marker coordinate={{ latitude: drop.lat, longitude: drop.lng }} pinColor="#FFD400" /></MapView>}{!!error && <Text style={styles.error}>{error}</Text>}</ScrollView><View style={styles.bottom}><Pressable style={[styles.button, loading && { opacity: .6 }]} onPress={chooseVehicle} disabled={loading}>{loading ? <ActivityIndicator color="#080808" /> : <Text style={styles.buttonText}>Choose Vehicle →</Text>}</Pressable></View>
    <Modal visible={Boolean(locationMode)} transparent animationType="fade" onRequestClose={() => setLocationMode(null)}><View style={styles.modalBackdrop}><View style={styles.modal}><Text style={styles.modalTitle}>Select {locationMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.locationSearch}><Text>⌕</Text><TextInput value={search} onChangeText={setSearch} placeholder="Search address or city" style={styles.searchInput} /></View>{locationLoading ? <ActivityIndicator color="#7656A6" style={{ margin: 20 }} /> : <ScrollView style={styles.list}>{filteredSaved.map((item) => <Pressable key={`${item.id}-${item.address}`} style={styles.savedCard} onPress={() => selectSaved(item)}><View style={styles.initial}><Text style={styles.initialText}>{item.name.charAt(0).toUpperCase() || 'S'}</Text></View><View style={styles.savedCopy}><Text style={styles.savedName}>{item.name || 'Saved location'}</Text><Text style={styles.savedPhone}>{item.mobile}</Text><Text style={styles.savedAddress}>{[item.houseNo, item.address, item.city, item.pincode, item.state].filter(Boolean).join(', ')}</Text></View><Text>›</Text></Pressable>)}</ScrollView>}{!locationLoading && !filteredSaved.length && <Text style={styles.emptyLocations}>{error || 'Customer details not found'}</Text>}<Pressable onPress={() => setLocationMode(null)}><Text style={styles.cancel}>Cancel</Text></Pressable></View></View></Modal>
<Modal visible={Boolean(detailsMode)} transparent animationType="slide" onRequestClose={() => setDetailsMode(null)}><View style={styles.sheetBackdrop}><KeyboardAvoidingView behavior="padding" style={{ flex: 1, width: '100%', justifyContent: 'flex-end' }}><View style={styles.sheet}><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><View style={styles.handle} /><Text style={styles.modalTitle}>{detailsMode === 'pickup' ? 'Pickup details' : 'Drop details'}</Text><Pressable style={styles.locationSearch} onPress={() => openPlacesSearch(detailsMode)}><Text style={styles.searchInput}>{draft?.address || (detailsMode === 'pickup' ? 'Search pickup location' : 'Search drop location')}</Text><Text>⌕</Text></Pressable><View style={styles.fieldRow}><View style={styles.fieldWrap}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup PIN' : 'Drop PIN'}</Text><TextInput value={draft?.pincode || ''} onChangeText={(value) => updateDraft('pincode', value.replace(/\\D/g, '').slice(0, 6))} keyboardType="number-pad" style={styles.field} /></View><View style={styles.fieldWrap}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup House No' : 'Drop House No'}</Text><TextInput value={draft?.houseNo || ''} onChangeText={(value) => updateDraft('houseNo', value)} style={styles.field} /></View></View><View style={styles.fieldRow}><View style={styles.fieldWrap}><Text style={styles.fieldLabel}>City</Text><TextInput value={draft?.city || ''} onChangeText={(value) => updateDraft('city', value)} style={styles.field} /></View><View style={styles.fieldWrap}><Text style={styles.fieldLabel}>State</Text><TextInput value={draft?.state || ''} onChangeText={(value) => updateDraft('state', value)} style={styles.field} /></View></View><View style={styles.fieldRow}><View style={styles.fieldWrap}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup name' : 'Drop name'}</Text><TextInput value={draft?.name || ''} onChangeText={(value) => updateDraft('name', value)} style={styles.field} /></View><View style={styles.fieldWrap}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup phone' : 'Drop phone'}</Text><TextInput value={draft?.mobile || ''} onChangeText={(value) => updateDraft('mobile', value.replace(/\\D/g, '').slice(0, 10))} keyboardType="phone-pad" style={styles.field} /></View></View>{!!error && <Text style={styles.error}>{error}</Text>}<Pressable style={[styles.darkButton, loading && { opacity: .6 }]} onPress={saveDetails} disabled={loading}><Text style={styles.darkButtonText}>Confirm {detailsMode === 'pickup' ? 'Pickup' : 'Drop'} & Continue →</Text></Pressable></ScrollView></View></KeyboardAvoidingView></View></Modal>
    <Modal visible={Boolean(placesMode)} transparent animationType="fade" onRequestClose={() => setPlacesMode(null)}><View style={styles.modalBackdrop}><View style={styles.modal}><Text style={styles.modalTitle}>Choose {placesMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.placesSearch}><Text>⌕</Text><TextInput autoFocus value={placeSearch} onChangeText={setPlaceSearch} placeholder="Search address, city or pincode" style={styles.searchInput} /></View>{placesLoading ? <ActivityIndicator color="#7656A6" style={{ margin: 20 }} /> : <ScrollView style={styles.list}>{placeSuggestions.map((suggestion) => <Pressable key={suggestion.place_id} style={styles.placeSuggestion} onPress={() => selectPlaceSuggestion(suggestion)}><Text style={styles.placePin}>⌖</Text><Text style={styles.placeDescription}>{suggestion.description}</Text></Pressable>)}</ScrollView>}{!placesLoading && placeSearch.length >= 2 && !placeSuggestions.length && <Text style={styles.emptyLocations}>No matching locations found.</Text>}<Pressable onPress={() => setPlacesMode(null)}><Text style={styles.cancel}>Cancel</Text></Pressable></View></View></Modal>
  </View>;
};
export default TruckScreen;
