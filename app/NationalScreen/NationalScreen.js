import React, { useContext, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker, Polyline } from 'react-native-maps';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from '../BikeScreen/styles/styles';
import colors from '../BikeScreen/styles/colors';
import { displayAddress, normalizeLocation, serviceId } from './nationalUtils';

const blank = (address) => ({ name: '', mobile: '', address, houseNo: '', city: '', state: '', pincode: '', lat: null, lng: null });
const googlePlacesApiKey = 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo';
// Kolkata by city name, or by its 700xxx PIN range.
const isKolkata = (location) => /kolkata|calcutta/i.test(String(location?.city || ''))
  || /^700\d{3}$/.test(String(location?.pincode || '').trim());
const NationalScreen = ({ navigation, route }) => {
  const home = useContext(HomeContext) || {};
  const { fetchBookingLocations, saveBookingLocation } = home;
  const [pickup, setPickup] = useState(blank('Tap to add pickup location'));
  const [drop, setDrop] = useState(blank('Tap to add destination'));
  const [mode, setMode] = useState(null);
  const [locations, setLocations] = useState([]);
  const [details, setDetails] = useState(null);
  const [draft, setDraft] = useState(null);
  const [customerId, setCustomerId] = useState(null);
  const [savedSearch, setSavedSearch] = useState('');
  const [placesMode, setPlacesMode] = useState(null);
  const [placesSearch, setPlacesSearch] = useState('');
  const [placeSuggestions, setPlaceSuggestions] = useState([]);

  useEffect(() => {
    if (!route?.params?.openDropDetails) return undefined;
    const incomingPickup = route.params.pickup ? { ...normalizeLocation(route.params.pickup), ...(route.params.pickup.houseNo ? { houseNo: String(route.params.pickup.houseNo) } : {}) } : null;
    const incomingDrop = route.params.drop ? { ...normalizeLocation(route.params.drop), ...(route.params.drop.houseNo ? { houseNo: String(route.params.drop.houseNo) } : {}) } : null;
    const timer = setTimeout(() => {
      if (incomingPickup) setPickup((previous) => ({ ...previous, ...incomingPickup }));
      if (incomingDrop) {
        setDrop((previous) => ({ ...previous, ...incomingDrop }));
        setDraft({ ...(incomingDrop || blank('Tap to add destination')) });
      } else {
        setDraft({ ...drop });
      }
      setDetails('drop');
      navigation.setParams?.({ openDropDetails: false });
    }, 150);
    return () => clearTimeout(timer);
  }, [navigation, route?.params?.openDropDetails]);

  const fetchCurrentPickup = async (baseLocation = pickup, updateDraft = true) => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) throw new Error('Location permission is required.');
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(async () => Location.getLastKnownPositionAsync({}));
      if (!position?.coords) throw new Error('Current coordinates are unavailable.');
      const [place] = await Location.reverseGeocodeAsync(position.coords);
      const currentPickup = {
        ...baseLocation,
        address: [place?.name || place?.street, place?.street && place?.name !== place?.street ? place.street : '', place?.subregion || place?.city].filter(Boolean).join(', ') || 'Current location',
        houseNo: place?.streetNumber || '',
        city: place?.city || place?.subregion || '',
        state: place?.region || '',
        pincode: place?.postalCode || '',
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      setPickup((previous) => ({ ...currentPickup, name: previous.name || currentPickup.name, mobile: previous.mobile || currentPickup.mobile }));
      if (updateDraft) setDraft((previous) => ({ ...currentPickup, name: previous?.name || currentPickup.name, mobile: previous?.mobile || currentPickup.mobile }));
      console.log('[NationalScreen] current pickup location:', currentPickup);
      return currentPickup;
    } catch (error) {
      console.log('[NationalScreen] current pickup location error:', error);
      return null;
    }
  };

  useEffect(() => { AsyncStorage.getItem('bookingCustomerId').then((id) => { setCustomerId(id); console.log('[NationalScreen] bookingCustomerId:', id); }); }, []);
  useEffect(() => {
    AsyncStorage.getItem('bookingCustomer').then((value) => {
      if (!value) return;
      const customer = JSON.parse(value);
      setPickup((previous) => ({
        ...previous,
        name: String(customer.name || previous.name || ''),
        mobile: String(customer.mobile || previous.mobile || ''),
      }));
      setDrop((previous) => ({
        ...previous,
        name: String(customer.name || previous.name || ''),
        mobile: String(customer.mobile || previous.mobile || ''),
      }));
      setDraft((previous) => previous ? ({
        ...previous,
        name: String(customer.name || previous.name || ''),
        mobile: String(customer.mobile || previous.mobile || ''),
      }) : previous);
      console.log('[NationalScreen] Pickup/Drop customer details:', { name: customer.name, mobile: customer.mobile });
    }).catch((error) => console.log('[NationalScreen] bookingCustomer load error:', error));
  }, []);
  useEffect(() => {
    // Returning from Confirm Order: keep the pickup that was already selected.
    if (route?.params?.openDropDetails && route.params.pickup) return;
    // Do not touch the open details sheet; it may be showing the drop address.
    if (pickup.address === 'Tap to add pickup location') fetchCurrentPickup(pickup, false);
  }, []);
  const openSaved = async (which) => {
    setMode(which); setLocations([]); setSavedSearch('');
    try {
      const id = Number(customerId || await AsyncStorage.getItem('bookingCustomerId'));
      if (!Number.isInteger(id) || id <= 0) throw new Error('Customer ID is missing. Please select the customer again.');
      const locationType = which === 'pickup' ? 'pick' : 'drop';
      console.log('[NationalScreen] loading saved locations:', { customer_id: id, service_id: serviceId, type: locationType });
      // The backend can return an inconsistent flag, so let the API type
      // parameter decide the list instead of hiding a valid address locally.
      const result = await fetchBookingLocations(serviceId, id, locationType);
      const normalized = (result || []).map(normalizeLocation);
      console.log('[NationalScreen] saved locations loaded:', { type: which, total: normalized.length });
      setLocations(normalized);
    } catch (error) { Alert.alert('Saved address', error.message || 'Unable to load saved addresses.'); }
  };
  useEffect(() => {
    if (!placesMode || placesSearch.trim().length < 2) { setPlaceSuggestions([]); return undefined; }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', { params: { input: placesSearch.trim(), key: googlePlacesApiKey, components: 'country:in', location: '22.5726,88.3639', radius: 50000 } });
        if (active) setPlaceSuggestions(response.data?.predictions || []);
      } catch (error) { if (active) Alert.alert('Location search', error.message || 'Unable to search location.'); }
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [placesMode, placesSearch]);
  const selectPlace = async (suggestion) => {
    try {
      const response = await axios.get('https://maps.googleapis.com/maps/api/place/details/json', { params: { place_id: suggestion.place_id, fields: 'formatted_address,address_components,geometry', key: googlePlacesApiKey } });
      const result = response.data?.result || {};
      const components = result.address_components || [];
      const get = (type) => components.find((item) => item.types?.includes(type))?.long_name || '';
      const selected = { ...(draft || blank('')), address: result.formatted_address || suggestion.description || '', houseNo: get('street_number') || draft?.houseNo || '', city: get('locality') || get('postal_town') || get('administrative_area_level_2'), state: get('administrative_area_level_1'), pincode: get('postal_code'), lat: result.geometry?.location?.lat ?? null, lng: result.geometry?.location?.lng ?? null };
      setDraft(selected); setPlacesMode(null); setPlacesSearch(''); setPlaceSuggestions([]);
    } catch (error) { Alert.alert('Location search', error.message || 'Unable to load selected address.'); }
  };
  const openDetails = async (which) => {
    const current = which === 'pickup' ? pickup : drop;
    setDetails(which);
    setDraft({
      ...current,
      houseNo: which === 'drop'
        ? ''
        : String(current.houseNo || current.house_no || current.house_numb || current.house_number || ''),
    });
    if (which !== 'pickup' || current.address !== 'Tap to add pickup location') return;
    const currentPickup = await fetchCurrentPickup(current);
    if (!currentPickup) Alert.alert('Pickup location', 'Unable to fetch current pickup address.');
  };
  const saveDraft = async () => {
    if (!draft?.address || !draft.pincode) return Alert.alert('Address required', 'Please select an address and enter PIN.');

    const type = details === 'pickup' ? 'pickup' : 'drop';
    const storedCustomerId = customerId || await AsyncStorage.getItem('bookingCustomerId');
    const resolvedCustomerId = Number(storedCustomerId);
    if (!Number.isInteger(resolvedCustomerId) || resolvedCustomerId <= 0) {
      Alert.alert('Customer ID missing', 'Please select the customer again.');
      return;
    }
    const payload = {
      customer_id: resolvedCustomerId,
      name: String(draft.name || '').trim(),
      mobile: String(draft.mobile || '').trim(),
      service_id: serviceId,
      house_numb: String(draft.houseNo || '').trim(),
      street: String(draft.address || '').trim(),
      city: String(draft.city || '').trim(),
      district: String(draft.city || '').trim(),
      state: String(draft.state || '').trim(),
      pin: String(draft.pincode || '').trim(),
      country: 'India',
      country_cde: 'IN',
      flag: type === 'pickup' ? 'pick' : 'drop',
      lat: draft.lat ?? 0,
      lon: draft.lng ?? 0,
    };

    try {
      await saveBookingLocation({ type, payload });
      console.log(`[NationalScreen] ${type} address saved:`, payload);
      if (type === 'pickup') {
        setPickup(draft);
      } else {
        setDrop(draft);
        const completeDrop = Boolean(draft.address && draft.city && draft.state && draft.pincode);
        if (completeDrop) goToPackage(pickup, draft);
      }
      setDetails(null);
    } catch (error) {
      console.log(`[NationalScreen] ${type} address save error:`, error.response?.data || error.message);
      Alert.alert('Address save failed', error.response?.data?.message || error.message || 'Unable to save address.');
    }
  };
  const goToPackage = (pickupValue = pickup, dropValue = drop) => {
    if (isKolkata(pickupValue) && isKolkata(dropValue)) {
      Alert.alert('National booking unavailable', 'Pickup and drop are both in Kolkata. Please choose a pickup or drop location outside Kolkata.');
      return;
    }
    const fullDropAddress = [dropValue.address, dropValue.city, dropValue.state, dropValue.pincode].filter(Boolean).join(', ');
    navigation.navigate(navigationStrings.SELECTNATIONALPACKAGE, {
      pickup: pickupValue,
      drop: { ...dropValue, address: fullDropAddress || dropValue.address },
      customerId,
    });
  };
  const card = (which, value) => <View style={[styles.addressCard, { marginBottom: 10, borderRadius: 16 }]}>
    <View style={[styles.addressHeader, { height: 40, margin: 7, marginBottom: 0 }, which === 'pickup' ? styles.pickupHeader : styles.dropHeader]}><View style={[styles.addressBadge, { width: 25, height: 25 }, which === 'pickup' ? styles.pickupBadge : styles.dropBadge]}><Text style={styles.addressBadgeText}>{which === 'pickup' ? 'P' : 'D'}</Text></View><Text style={styles.addressHeaderText}>{which.toUpperCase()}</Text><Pressable style={styles.savedAddressButton} onPress={() => openSaved(which)}><Text style={styles.savedAddressText}>▣ SAVED ADDRESS</Text></Pressable></View>
    <Pressable style={[styles.addressBody, { minHeight: 92, padding: 10 }]} onPress={() => openDetails(which)}><Text style={[styles.mapIcon, { fontSize: 28 }, which === 'pickup' && styles.pickupMapIcon]}>◫</Text><View style={[styles.addressCopy, { marginLeft: 14 }]}><Text style={styles.addressLabel}>{which.toUpperCase()}</Text><Text style={[styles.addressValue, { marginTop: 3, fontSize: 16 }]} numberOfLines={2}>{value.address}</Text>{value.city ? <Text style={[styles.addressMeta, { marginTop: 3 }]}>{value.city}</Text> : null}{value.pincode ? <Text style={[styles.addressMeta, { marginTop: 2 }]}>PIN: {value.pincode}</Text> : null}</View><Text style={styles.editText}>✎ Edit</Text></Pressable>
  </View>;
  return <View style={styles.screen}><StatusBar style="dark" backgroundColor={colors.white} /><View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>National Details</Text><View style={styles.titleBarSpacer} /></View><ScrollView contentContainerStyle={[styles.content, { paddingTop: 8, paddingBottom: 10 }]}>{card('pickup', pickup)}{card('drop', drop)}{pickup.lat&&pickup.lng&&drop.lat&&drop.lng&&<MapView style={[styles.routeMap, { height: 350, marginBottom: 10, borderRadius: 0 }]} initialRegion={{ latitude:(pickup.lat+drop.lat)/2, longitude:(pickup.lng+drop.lng)/2, latitudeDelta:0.5, longitudeDelta:0.5 }}><Marker coordinate={{ latitude:pickup.lat, longitude:pickup.lng }} pinColor="#2487E8"/><Marker coordinate={{ latitude:drop.lat, longitude:drop.lng }} pinColor="#F0D400"/><Polyline coordinates={[{ latitude:pickup.lat, longitude:pickup.lng },{ latitude:drop.lat, longitude:drop.lng }]} strokeColor="#111" strokeWidth={4}/></MapView>}</ScrollView><View style={[styles.bottomBar, { paddingBottom: 60, paddingTop: 4 }]}><Pressable style={styles.primaryButton} onPress={() => goToPackage()}><Text style={styles.primaryButtonText}>NEXT →</Text></Pressable></View>
    <Modal visible={Boolean(mode)} transparent animationType="fade" onRequestClose={() => setMode(null)}><View style={styles.placesBackdrop}><View style={styles.locationModal}><Text style={styles.modalTitle}>Select {mode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.savedAddressSearchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput style={styles.searchInput} placeholder="Search address or city" value={savedSearch} onChangeText={setSavedSearch}/></View><ScrollView>{locations.filter((item) => !savedSearch.trim() || displayAddress(item).toLowerCase().includes(savedSearch.toLowerCase()) || item.name.toLowerCase().includes(savedSearch.toLowerCase())).length ? locations.filter((item) => !savedSearch.trim() || displayAddress(item).toLowerCase().includes(savedSearch.toLowerCase()) || item.name.toLowerCase().includes(savedSearch.toLowerCase())).map((item, index) => <Pressable key={`${item.id || index}`} style={styles.savedLocationCard} onPress={() => { if (mode === 'pickup') { setPickup(item); } else { setDrop(item); if (item.address && item.city && item.state && item.pincode) { goToPackage(pickup, item); } } setMode(null); }}><View style={styles.initialCircle}><Text style={styles.initialText}>{(item.name || '?').charAt(0)}</Text></View><View style={styles.savedLocationCopy}><Text style={styles.savedLocationName}>{item.name}</Text><Text style={styles.savedLocationPhone}>{item.mobile}</Text><Text style={styles.savedLocationAddress} numberOfLines={3}>{displayAddress(item)}</Text></View><Text style={styles.chevron}>›</Text></Pressable>) : <Text style={styles.emptyText}>Customer details not found</Text>}</ScrollView><Pressable style={styles.cancelButton} onPress={() => setMode(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable></View></View></Modal>
    <Modal visible={Boolean(details)} transparent animationType="slide" onRequestClose={() => setDetails(null)}><View style={styles.modalBackdrop}><KeyboardAvoidingView style={styles.keyboardAvoiding} behavior="padding"><View style={styles.detailsSheet}><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailsScrollContent}><View style={styles.sheetHandle}/><Text style={styles.modalTitle}>{details === 'pickup' ? 'Pickup' : 'Drop'} details</Text><Pressable style={styles.searchBox} onPress={() => { setPlacesMode(details); setPlacesSearch(''); setPlaceSuggestions([]); }}><Text style={styles.searchInput}>{draft?.address || (details === 'pickup' ? 'Tap to add pickup location' : 'Tap to add destination')}</Text><Text style={styles.searchIcon}>⌕</Text></Pressable>{[[['pincode','PIN'],['houseNo','House No']],[['city','City'],['state','State']],[['name','Name'],['mobile','Phone']]].map((row, index) => <View style={styles.fieldRow} key={index}>{row.map(([key, hint]) => <View key={key} style={styles.labeledField}><Text style={styles.fieldLabel}>{details === 'pickup' ? 'Pickup' : 'Drop'} {hint}</Text><TextInput style={styles.field} placeholder={`${details === 'pickup' ? 'Pickup' : 'Drop'} ${hint}`} value={draft?.[key] || ''} onChangeText={(value) => setDraft((old) => ({ ...old, [key]: value }))} keyboardType={key === 'pincode' || key === 'mobile' ? 'phone-pad' : 'default'}/></View>)}</View>)}<Pressable style={styles.sheetButton} onPress={saveDraft}><Text style={styles.sheetButtonText}>Confirm {details === 'pickup' ? 'Pickup' : 'Drop'} & Continue →</Text></Pressable></ScrollView></View></KeyboardAvoidingView></View></Modal>
    <Modal visible={Boolean(placesMode)} transparent animationType="fade" onRequestClose={() => setPlacesMode(null)}><View style={styles.placesBackdrop}><View style={styles.placesDialog}><Text style={styles.modalTitle}>Choose {placesMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.placesSearchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput autoFocus style={styles.placesInput} placeholder="Search address, city or pincode" value={placesSearch} onChangeText={setPlacesSearch}/></View><ScrollView style={styles.placeSuggestionList}>{placeSuggestions.map((item) => <Pressable key={item.place_id} style={styles.placeSuggestion} onPress={() => selectPlace(item)}><Text style={styles.placePin}>⌖</Text><Text style={styles.placeDescription}>{item.description}</Text></Pressable>)}{placesSearch.length > 1 && !placeSuggestions.length ? <Text style={styles.emptyText}>No location suggestions</Text> : null}</ScrollView><Pressable style={styles.cancelButton} onPress={() => setPlacesMode(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable></View></View></Modal>
  </View>;
};
export default NationalScreen;
