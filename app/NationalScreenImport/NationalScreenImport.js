import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, BackHandler, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import MapView, { Marker, Polyline } from 'react-native-maps';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from '../BikeScreen/styles/styles';
import colors from '../BikeScreen/styles/colors';
import ImportTitleBar from './ImportTitleBar';

const PICKUP_SERVICE_ID = 8;
const DROP_SERVICE_ID = 8;
const INDIAN_STATE_TOKENS = ['westbengal', 'maharashtra', 'delhi', 'karnataka', 'kerala', 'tamilnadu', 'gujarat', 'bihar', 'assam', 'punjab', 'uttarpradesh', 'odisha', 'rajasthan', 'madhyapradesh', 'telangana', 'andhrapradesh', 'jharkhand', 'chhattisgarh', 'goa', 'haryana', 'himachalpradesh', 'uttarakhand', 'sikkim', 'tripura', 'meghalaya', 'manipur', 'mizoram', 'nagaland', 'arunachalpradesh'];
const FOREIGN_COUNTRY_TOKENS = ['unitedkingdom', 'uk', 'england', 'london', 'unitedstates', 'usa', 'canada', 'australia', 'newzealand', 'france', 'germany', 'italy', 'spain', 'singapore', 'malaysia', 'uae', 'dubai', 'qatar', 'saudiarabia', 'japan', 'china', 'bangladesh', 'nepal', 'bhutan', 'srilanka', 'pakistan'];
const GOOGLE_PLACES_KEY = 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo';
const emptyLocation = (address) => ({ id: null, name: '', mobile: '', address, houseNo: '', city: '', state: '', country: '', pincode: '', lat: null, lng: null, flag: '' });
const countryCodeFor = (country, existingCode = '') => {
  const key = String(country || '').trim().toLowerCase().replace(/[\s._-]/g, '');
  const codes = {
    india: 'IN', australia: 'AU', unitedkingdom: 'GB', uk: 'GB', england: 'GB',
    unitedstates: 'US', usa: 'US', canada: 'CA', newzealand: 'NZ', singapore: 'SG',
    malaysia: 'MY', uae: 'AE', emirates: 'AE', dubai: 'AE', qatar: 'QA',
    saudiarabia: 'SA', japan: 'JP', china: 'CN', bangladesh: 'BD', nepal: 'NP',
    bhutan: 'BT', srilanka: 'LK', pakistan: 'PK', france: 'FR', germany: 'DE',
    italy: 'IT', spain: 'ES',
  };
  if (codes[key]) return codes[key];
  const existing = String(existingCode || '').trim().toUpperCase();
  if (/^[A-Z]{2,3}$/.test(existing) && !['NULL', 'NUL'].includes(existing)) return existing.slice(0, 2);
  return 'IN';
};
const normalize = (item = {}) => ({ id: item.id ?? null, name: String(item.name ?? ''), mobile: String(item.mobile ?? item.phone ?? ''), address: String(item.street ?? item.address ?? ''), houseNo: String(item.house_numb ?? item.house_no ?? item.houseNo ?? ''), city: String(item.city ?? ''), state: String(item.state ?? ''), country: String(item.country || item.country_name || ''), country_cde: countryCodeFor(item.country || item.country_name, item.country_cde), pincode: String(item.pin ?? item.pincode ?? ''), lat: Number.isFinite(Number(item.lat)) ? Number(item.lat) : null, lng: Number.isFinite(Number(item.lon ?? item.lng)) ? Number(item.lon ?? item.lng) : null, flag: String(item.flag ?? '').toLowerCase() });
const houseNumberFromAddress = (address = '') => {
  const firstPart = String(address).split(',')[0].trim();
  const match = firstPart.match(/^(?:house\s*no\.?|h\.?\s*no\.?|flat|plot|#)?\s*([A-Za-z]?\d+[A-Za-z]?(?:[-/]\w+)?)/i);
  return match?.[1] || '';
};
const addressText = (item) => [item.houseNo, item.address, item.city, item.state, item.country].filter(Boolean).join(', ');
const normalizedText = (item) => addressText(item).toLowerCase().replace(/[\s._-]/g, '');
const isIndia = (item) => {
  const country = String(item.country || '').trim().toLowerCase().replace(/[\s._-]/g, '');
  const text = normalizedText(item);
  // Match the Flutter import flow: a known foreign country always stays out
  // of the India-only Drop saved-address list, even if another field contains
  // an India-like token.
  if (FOREIGN_COUNTRY_TOKENS.some((token) => text.includes(token))) return false;
  return ['india', 'in', 'ind'].includes(country) || text.includes('india') || INDIAN_STATE_TOKENS.some((token) => text.includes(token));
};
const isForeign = (item) => {
  const country = String(item.country || '').trim().toLowerCase().replace(/[\s._-]/g, '');
  const text = normalizedText(item);
  if (['india', 'in', 'ind'].includes(country) || text.includes('india') || INDIAN_STATE_TOKENS.some((token) => text.includes(token))) return false;
  return Boolean(country) || FOREIGN_COUNTRY_TOKENS.some((token) => text.includes(token));
};

// Google returns the country as the last term of every suggestion.
const isIndiaSuggestion = (item) => /^india$/i.test(String(item?.terms?.[item.terms.length - 1]?.value || String(item?.description || '').split(',').pop()).trim());

const NationalScreenImport = ({ navigation }) => {
  const { fetchBookingLocations, saveBookingLocation } = useContext(HomeContext) || {};
  const [pickup, setPickup] = useState(emptyLocation('Tap to add pickup location'));
  const [drop, setDrop] = useState(emptyLocation('Tap to add destination'));
  const [customerId, setCustomerId] = useState(null);
  const [savedMode, setSavedMode] = useState(null);
  const [savedLocations, setSavedLocations] = useState([]);
  const [savedSearch, setSavedSearch] = useState('');
  const [detailsMode, setDetailsMode] = useState(null);
  const [draft, setDraft] = useState(null);
  const [placesMode, setPlacesMode] = useState(null);
  const [placesSearch, setPlacesSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [savingDetails, setSavingDetails] = useState(false);

  const loadCurrentDrop = useCallback(async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) throw new Error('Location permission is required');
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const [place] = await Location.reverseGeocodeAsync(current.coords);
      setDrop((previous) => {
        // Do not replace a saved address or an address already selected in the
        // Drop details sheet when the asynchronous current-location request
        // finishes after the user has edited the form.
        if (previous.address && previous.address !== 'Tap to add destination') return previous;
        return {
          ...previous,
          address: [place?.street, place?.subregion, place?.city].filter(Boolean).join(', ') || 'Current location',
          houseNo: place?.streetNumber || previous.houseNo || '',
          city: place?.city || place?.subregion || previous.city || '',
          state: place?.region || previous.state || '',
          country: place?.country || previous.country || 'India',
          pincode: place?.postalCode || previous.pincode || '',
          lat: current.coords.latitude,
          lng: current.coords.longitude,
        };
      });
      console.log('[NationalScreenImport] current drop location:', { latitude: current.coords.latitude, longitude: current.coords.longitude, address: place?.name || place?.street });
    } catch (error) {
      console.log('[NationalScreenImport] current drop location error:', error);
    }
  }, []);

  useEffect(() => { loadCurrentDrop(); }, [loadCurrentDrop]);

  useEffect(() => {
    AsyncStorage.getItem('bookingCustomerId').then((id) => { setCustomerId(id); console.log('[NationalScreenImport] bookingCustomerId:', id); }).catch((error) => console.log('[NationalScreenImport] bookingCustomerId load error:', error));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem('bookingCustomer').then((value) => {
      if (!value) return;
      const customer = JSON.parse(value);
      setDrop((previous) => ({ ...previous, name: String(customer.name || previous.name || ''), mobile: String(customer.mobile || previous.mobile || '') }));
      // Prefill pickup contact too, without overwriting details already entered.
      const fillPickupContact = (previous) => ({ ...previous, name: previous.name || String(customer.name || ''), mobile: previous.mobile || String(customer.mobile || '') });
      setPickup(fillPickupContact);
      setDraft((current) => (current ? fillPickupContact(current) : current));
      console.log('[NationalScreenImport] Drop customer details:', { name: customer.name, mobile: customer.mobile });
    }).catch((error) => console.log('[NationalScreenImport] bookingCustomer load error:', error));
  }, []);

  useEffect(() => {
    if (!placesMode) return undefined;
    const blockLocationModalBack = () => true;
    const subscription = BackHandler.addEventListener('hardwareBackPress', blockLocationModalBack);
    const keyboardSubscription = Keyboard.addListener('keyboardDidHide', () => setPlacesMode(null));
    return () => {
      subscription.remove();
      keyboardSubscription.remove();
    };
  }, [placesMode]);

  const openSavedLocations = async (type) => {
    setSavedMode(type); setSavedSearch(''); setSavedLocations([]);
    try {
      const id = Number(customerId || await AsyncStorage.getItem('bookingCustomerId'));
      if (!Number.isInteger(id) || id <= 0) throw new Error('Customer ID is missing. Please select the customer again.');
      const serviceId = type === 'pickup' ? PICKUP_SERVICE_ID : DROP_SERVICE_ID;
      console.log('[NationalScreenImport] loading saved locations:', { service_id: serviceId, type });
      // Import saved addresses must always be requested with the customer ID.
      // Calling /locations without it causes: "Customer details not found".
      console.log('[NationalScreenImport] locations with customer_id:', { customer_id: id, service_id: serviceId, type });
      const response = await fetchBookingLocations(serviceId, id, type === 'pickup' ? 'pick' : 'drop');
      // Import saved-location API sometimes returns the opposite flag (for example,
      // an India address with `flag: pick`). Use the country/address rules below
      // instead of rejecting a valid location because of that inconsistent flag.
      const locations = (response || []).map(normalize);
      const filtered = locations.filter((item) => type === 'pickup' ? isForeign(item) : isIndia(item));
      console.log('[NationalScreenImport] filtered saved locations:', { type, total: locations.length, visible: filtered.length });
      setSavedLocations(filtered);
    } catch (error) {
      setSavedLocations([]);
      console.log('[NationalScreenImport] saved locations error:', error);
      Alert.alert('Saved address', error.message || 'Unable to load saved addresses.');
    }
  };

  useEffect(() => {
    if (!placesMode || placesSearch.trim().length < 2) { setSuggestions([]); return undefined; }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', { params: { input: placesSearch.trim(), key: GOOGLE_PLACES_KEY, ...(placesMode === 'pickup'
          // Import pickup: search worldwide instead of around Kolkata.
          ? { location: '0,0', radius: 20000000, language: 'en' }
          : { location: '22.5726,88.3639', radius: 50000 }) } });
        const predictions = response.data?.predictions || [];
        if (active) setSuggestions(placesMode === 'pickup' ? predictions.filter((item) => !isIndiaSuggestion(item)) : predictions);
      } catch (error) { if (active) Alert.alert('Location search', error.message || 'Unable to search location.'); }
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [placesMode, placesSearch]);

  const selectPlace = async (suggestion) => {
    try {
      const response = await axios.get('https://maps.googleapis.com/maps/api/place/details/json', { params: { place_id: suggestion.place_id, fields: 'formatted_address,address_components,geometry', key: GOOGLE_PLACES_KEY } });
      const result = response.data?.result || {};
      const components = result.address_components || [];
      const get = (type) => components.find((item) => item.types?.includes(type))?.long_name || '';
      if (placesMode === 'pickup' && components.some((item) => item.types?.includes('country') && item.short_name === 'IN')) {
        Alert.alert('Pickup location', 'Please choose a pickup location outside India.');
        return;
      }
      setDraft((previous) => ({ ...(previous || emptyLocation('')), address: result.formatted_address || suggestion.description || '', houseNo: get('street_number') || previous?.houseNo || '', city: get('locality') || get('postal_town') || get('administrative_area_level_2'), state: get('administrative_area_level_1'), country: get('country'), pincode: get('postal_code'), lat: result.geometry?.location?.lat ?? previous?.lat ?? null, lng: result.geometry?.location?.lng ?? previous?.lng ?? null }));
      setPlacesMode(null); setPlacesSearch(''); setSuggestions([]);
    } catch (error) { Alert.alert('Location search', error.message || 'Unable to load selected address.'); }
  };

  const openDetails = useCallback((type) => {
    const location = type === 'pickup' ? pickup : drop;
    setDetailsMode(type);
    setDraft({ ...location, houseNo: location.houseNo || houseNumberFromAddress(location.address) });
  }, [drop, pickup]);
  const openAddressSearch = () => { setPlacesMode(detailsMode); setPlacesSearch(''); setSuggestions([]); };
  // Opens the package screen without Next once pickup and drop are both complete.
  const continueIfComplete = (pickupValue, dropValue) => {
    const pickupReady = pickupValue.address && pickupValue.address !== 'Tap to add pickup location' && pickupValue.city && pickupValue.pincode;
    const dropReady = dropValue.address && dropValue.address !== 'Tap to add destination' && dropValue.city && dropValue.state && dropValue.pincode;
    if (!pickupReady || !dropReady) return;
    navigation.navigate(navigationStrings.NATIONALSCREENIMPORTSELECTPACKAGE, { pickup: pickupValue, drop: dropValue, customerId, importMode: true });
  };
  const saveDetails = async () => {
    const address = String(draft?.address || '').trim();
    const pincode = String(draft?.pincode || '').trim();
    if (!address || !pincode) return Alert.alert('Address required', 'Please select an address and enter PIN.');
    const savedDraft = {
      ...emptyLocation(detailsMode === 'pickup' ? 'Tap to add pickup location' : 'Tap to add destination'),
      ...draft,
      address,
      pincode,
      houseNo: String(draft?.houseNo || houseNumberFromAddress(address) || '').trim(),
      name: String(draft?.name || '').trim(),
      mobile: String(draft?.mobile || '').trim(),
    };
    try {
      const storedId = customerId || await AsyncStorage.getItem('bookingCustomerId');
      const id = Number(storedId);
      if (!Number.isInteger(id) || id <= 0) throw new Error('Customer ID is missing. Please select the customer again.');
      if (typeof saveBookingLocation !== 'function') throw new Error('Location save service is unavailable.');

      setSavingDetails(true);
      const type = detailsMode;
      const serviceId = type === 'pickup' ? PICKUP_SERVICE_ID : DROP_SERVICE_ID;
      const country = String(savedDraft.country || '').trim();
      const countryCode = countryCodeFor(country, savedDraft.country_cde);
      const payload = {
        customer_id: id,
        service_id: serviceId,
        name: savedDraft.name,
        mobile: savedDraft.mobile,
        street: savedDraft.address,
        house_numb: savedDraft.houseNo,
        city: savedDraft.city,
        district: savedDraft.city,
        state: savedDraft.state,
        pin: savedDraft.pincode,
        country,
        country_cde: countryCode,
        lat: savedDraft.lat,
        lon: savedDraft.lng,
        flag: type === 'pickup' ? 'pick' : 'drop',
      };
      console.log(`[NationalScreenImport] ${type} save payload:`, payload);
      await saveBookingLocation({ type, payload });
      if (type === 'pickup') setPickup(savedDraft); else setDrop(savedDraft);
      console.log(`[NationalScreenImport] ${type} details saved:`, savedDraft);
      setDetailsMode(null);
      continueIfComplete(type === 'pickup' ? savedDraft : pickup, type === 'pickup' ? drop : savedDraft);
    } catch (error) {
      console.log(`[NationalScreenImport] ${detailsMode} details save error:`, error);
      Alert.alert('Address save failed', error.message || 'Unable to save address.');
    } finally {
      setSavingDetails(false);
    }
  };
  const selectSavedLocation = (item) => {
    const selected = { ...item, houseNo: item.houseNo || houseNumberFromAddress(item.address) };
    if (savedMode === 'pickup') setPickup(selected); else setDrop(selected);
    setSavedMode(null);
    continueIfComplete(savedMode === 'pickup' ? selected : pickup, savedMode === 'pickup' ? drop : selected);
  };

  const renderAddressCard = (type, value) => (
    <View style={styles.addressCard} key={type}>
      <View style={[styles.addressHeader, type === 'pickup' ? styles.pickupHeader : styles.dropHeader]}><View style={[styles.addressBadge, type === 'pickup' ? styles.pickupBadge : styles.dropBadge]}><Text style={styles.addressBadgeText}>{type === 'pickup' ? 'P' : 'D'}</Text></View><Text style={styles.addressHeaderText}>{type.toUpperCase()}</Text><Pressable style={styles.savedAddressButton} onPress={() => openSavedLocations(type)}><Text style={styles.savedAddressText}>▣ SAVED ADDRESS</Text></Pressable></View>
      <Pressable style={styles.addressBody} onPress={() => openDetails(type)}><Text style={[styles.mapIcon, type === 'pickup' && styles.pickupMapIcon]}>◫</Text><View style={styles.addressCopy}><Text style={styles.addressLabel}>{type.toUpperCase()}</Text><Text style={styles.addressValue} numberOfLines={2}>{value.address}</Text>{value.city ? <Text style={styles.addressMeta}>{value.city}</Text> : null}{value.pincode ? <Text style={styles.addressMeta}>PIN: {value.pincode}</Text> : null}</View><Text style={styles.editText}>✎ Edit</Text></Pressable>
    </View>
  );

  const visibleSaved = useMemo(() => { const query = savedSearch.trim().toLowerCase(); return savedLocations.filter((item) => !query || `${item.name} ${item.mobile} ${addressText(item)}`.toLowerCase().includes(query)); }, [savedLocations, savedSearch]);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} />
      <ImportTitleBar navigation={navigation} title="International Import Details" />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: 8, paddingBottom: 30 }]} keyboardShouldPersistTaps="handled">{renderAddressCard('pickup', pickup)}{renderAddressCard('drop', drop)}{pickup.lat && pickup.lng && drop.lat && drop.lng ? <MapView style={[styles.routeMap, { height: 340 }]} initialRegion={{ latitude: (pickup.lat + drop.lat) / 2, longitude: (pickup.lng + drop.lng) / 2, latitudeDelta: 30, longitudeDelta: 30 }}><Marker coordinate={{ latitude: pickup.lat, longitude: pickup.lng }} pinColor="#2487E8"/><Marker coordinate={{ latitude: drop.lat, longitude: drop.lng }} pinColor="#F0D400"/><Polyline coordinates={[{ latitude: pickup.lat, longitude: pickup.lng }, { latitude: drop.lat, longitude: drop.lng }]} strokeColor="#111" strokeWidth={4}/></MapView> : null}</ScrollView>
      <View style={styles.bottomBar}><Pressable style={styles.primaryButton} onPress={() => navigation.navigate(navigationStrings.NATIONALSCREENIMPORTSELECTPACKAGE, { pickup, drop, customerId, importMode: true })}><Text style={styles.primaryButtonText}>Next →</Text></Pressable></View>

      <Modal visible={Boolean(savedMode)} transparent animationType="fade" onRequestClose={() => setSavedMode(null)}><View style={styles.placesBackdrop}><View style={styles.locationModal}><Text style={styles.modalTitle}>Select International {savedMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.savedLocationSearchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput style={styles.searchInput} placeholder="Search country, state, city" value={savedSearch} onChangeText={setSavedSearch}/></View><ScrollView keyboardShouldPersistTaps="handled" style={styles.placeSuggestionList}>{visibleSaved.length ? visibleSaved.map((item, index) => <Pressable key={`${item.id || index}`} style={styles.savedLocationCard} onPress={() => selectSavedLocation(item)}><View style={styles.initialCircle}><Text style={styles.initialText}>{(item.name || '?').charAt(0).toUpperCase()}</Text></View><View style={styles.savedLocationCopy}><Text style={styles.savedLocationName}>{item.name || 'Saved address'}</Text><Text style={styles.savedLocationPhone}>{item.mobile}</Text><Text style={styles.savedLocationAddress} numberOfLines={3}>{addressText(item)}</Text></View><Text style={styles.chevron}>›</Text></Pressable>) : <Text style={styles.emptyText}>No saved address found</Text>}</ScrollView><Pressable style={styles.cancelButton} onPress={() => setSavedMode(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable></View></View></Modal>

      <Modal visible={Boolean(detailsMode)} transparent animationType="slide" onRequestClose={() => { if (!savingDetails) setDetailsMode(null); }}><View style={styles.modalBackdrop}><KeyboardAvoidingView style={styles.keyboardAvoiding} behavior="padding" keyboardVerticalOffset={0}><View style={styles.detailsSheet}><ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailsScrollContent}><View style={styles.sheetHandle}/><Text style={styles.modalTitle}>{detailsMode === 'pickup' ? 'Pickup' : 'Drop'} details</Text><Pressable style={styles.searchBox} onPress={openAddressSearch}><Text style={styles.searchInput} numberOfLines={1}>{draft?.address || (detailsMode === 'pickup' ? 'Tap to add pickup location' : 'Tap to add destination')}</Text><Text style={styles.searchIcon}>⌕</Text></Pressable>{[[['pincode', 'PIN'], ['houseNo', 'House No']], [['name', 'Name'], ['mobile', 'Phone']], [['city', 'City'], ['state', 'State']], [['country', 'Country']]].map((row, rowIndex) => <View style={styles.fieldRow} key={rowIndex}>{row.map(([key, label]) => <View style={[styles.labeledField, row.length === 1 && { flex: 1 }]} key={key}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup' : 'Drop'} {label}</Text><TextInput style={styles.field} placeholder={`${detailsMode === 'pickup' ? 'Pickup' : 'Drop'} ${label}`} value={draft?.[key] || ''} onChangeText={(value) => setDraft((previous) => ({ ...previous, [key]: value }))} keyboardType={key === 'pincode' || key === 'mobile' ? 'phone-pad' : 'default'}/></View>)}</View>)}</ScrollView><Pressable disabled={savingDetails} style={[styles.sheetButton, savingDetails && { opacity: 0.6 }]} onPress={saveDetails}><Text style={styles.sheetButtonText}>{savingDetails ? 'Saving address...' : `Confirm ${detailsMode === 'pickup' ? 'Pickup' : 'Drop'} & Continue →`}</Text></Pressable></View></KeyboardAvoidingView></View></Modal>

      <Modal visible={Boolean(placesMode)} transparent animationType="fade" onRequestClose={() => setPlacesMode(null)}><KeyboardAvoidingView style={styles.placesBackdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}><View style={styles.placesDialog}><Text style={styles.modalTitle}>Choose {placesMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.placesSearchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput autoFocus style={styles.placesInput} placeholder="Search address, city or pincode" value={placesSearch} onChangeText={setPlacesSearch}/></View><ScrollView keyboardShouldPersistTaps="handled" style={styles.placeSuggestionList}>{suggestions.map((item) => <Pressable key={item.place_id} style={styles.placeSuggestion} onPress={() => selectPlace(item)}><Text style={styles.placePin}>⌖</Text><Text style={styles.placeDescription}>{item.description}</Text></Pressable>)}{placesSearch.length > 1 && !suggestions.length ? <Text style={styles.emptyText}>No location suggestions</Text> : null}</ScrollView><Pressable style={styles.cancelButton} onPress={() => setPlacesMode(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable></View></KeyboardAvoidingView></Modal>
    </View>
  );
};

export default NationalScreenImport;
