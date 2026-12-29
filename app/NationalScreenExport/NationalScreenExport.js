import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import MapView, { Marker, Polyline } from 'react-native-maps';
import HomeContext from '../contexts/HomeContext';
import navigationStrings from '../constants/navigationStrings';
import styles from '../BikeScreen/styles/styles';
import colors from '../BikeScreen/styles/colors';

const pickupServiceId = 7;
const dropServiceId = 9;
const indianStateTokens = ['westbengal', 'maharashtra', 'delhi', 'karnataka', 'kerala', 'tamilnadu', 'tamilnadu', 'gujarat', 'bihar', 'assam', 'punjab', 'uttarpradesh', 'odisha', 'rajasthan', 'madhyapradesh', 'telangana', 'andhrapradesh', 'jharkhand', 'chhattisgarh', 'goa', 'haryana', 'himachalpradesh', 'uttarakhand', 'sikkim', 'tripura', 'meghalaya', 'manipur', 'mizoram', 'nagaland', 'arunachalpradesh'];
const foreignCountryTokens = ['unitedkingdom', 'uk', 'england', 'london', 'unitedstates', 'usa', 'canada', 'australia', 'newzealand', 'france', 'germany', 'italy', 'spain', 'singapore', 'malaysia', 'uae', 'dubai', 'qatar', 'saudiarabia', 'japan', 'china', 'bangladesh', 'nepal', 'bhutan', 'srilanka', 'pakistan'];
const googlePlacesApiKey = 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo';
const countryCodes = { india: 'IN', in: 'IN', ind: 'IN', australia: 'AU', canada: 'CA', 'unitedkingdom': 'GB', uk: 'GB', england: 'GB', 'unitedstates': 'US', usa: 'US', singapore: 'SG', malaysia: 'MY', 'newzealand': 'NZ', france: 'FR', germany: 'DE', italy: 'IT', spain: 'ES', japan: 'JP', china: 'CN', bangladesh: 'BD', nepal: 'NP', bhutan: 'BT', 'srilanka': 'LK', pakistan: 'PK', uae: 'AE', dubai: 'AE', qatar: 'QA', 'saudiarabia': 'SA' };
const blankLocation = (address) => ({ id: null, name: '', mobile: '', address, houseNo: '', city: '', state: '', country: '', pincode: '', lat: null, lng: null, flag: '' });
const locationAddress = (location) => [location.houseNo, location.address, location.city, location.state, location.country].filter(Boolean).join(', ');
const countryCodeFor = (country, existingCode = '') => {
  const normalized = String(country || '').trim().toLowerCase().replace(/[\s._-]/g, '');
  return String(existingCode || countryCodes[normalized] || '').trim().toUpperCase();
};
const normalizeLocation = (item = {}) => ({ id: item.id ?? null, name: String(item.name ?? item.contact_name ?? item.receiver_name ?? ''), mobile: String(item.mobile ?? item.phone ?? item.phone_number ?? item.contact_phone ?? ''), address: item.street ?? item.address ?? '', houseNo: item.house_numb ?? item.house_no ?? item.houseNo ?? '', city: item.city ?? '', state: item.state ?? '', country: item.country ?? '', country_cde: item.country_cde ?? item.countryCode ?? '', pincode: String(item.pin ?? item.pincode ?? ''), lat: Number(item.lat) || null, lng: Number(item.lon ?? item.lng) || null, flag: String(item.flag ?? '').toLowerCase() });
const isPickup = (flag) => ['pick', 'pickup'].includes(flag);
const isDrop = (flag) => ['drop', 'delivery'].includes(flag);
const normalizedCountry = (location) => String(location.country || '').trim().toLowerCase().replace(/[\s._-]/g, '');
const locationText = (location) => `${location.address} ${location.houseNo} ${location.city} ${location.state} ${location.country}`.toLowerCase().replace(/[\s._-]/g, '');
const isIndiaLocation = (location) => ['india', 'in', 'ind'].includes(normalizedCountry(location));
const hasIndianState = (location) => {
  const text = locationText(location);
  return indianStateTokens.some((token) => text.includes(token));
};
const hasForeignCountry = (location) => {
  const text = locationText(location);
  return foreignCountryTokens.some((token) => text.includes(token));
};

// Google returns the country as the last term of every suggestion.
const isIndiaSuggestion = (item) => /^india$/i.test(String(item?.terms?.[item.terms.length - 1]?.value || String(item?.description || '').split(',').pop()).trim());

const NationalScreenExport = ({ navigation, route }) => {
  const home = useContext(HomeContext) || {};
  const { fetchBookingLocations, saveBookingLocation } = home;
  const [pickup, setPickup] = useState(blankLocation('Tap to add pickup location'));
  const [drop, setDrop] = useState(blankLocation('Tap to add destination'));
  const [customerId, setCustomerId] = useState(null);
  const [savedMode, setSavedMode] = useState(null);
  const [savedLocations, setSavedLocations] = useState([]);
  const [savedSearch, setSavedSearch] = useState('');
  const [detailsMode, setDetailsMode] = useState(null);
  const [draft, setDraft] = useState(null);
  const [placesMode, setPlacesMode] = useState(null);
  const [placesSearch, setPlacesSearch] = useState('');
  const [placeSuggestions, setPlaceSuggestions] = useState([]);

  useEffect(() => {
    if (!route?.params?.openDropDetails) return undefined;
    const incomingPickup = route.params.pickup ? normalizeLocation(route.params.pickup) : null;
    const incomingDrop = route.params.drop ? normalizeLocation(route.params.drop) : null;
    const timer = setTimeout(() => {
      if (incomingPickup) setPickup((previous) => ({ ...previous, ...incomingPickup }));
      if (incomingDrop) {
        setDrop((previous) => ({ ...previous, ...incomingDrop }));
        setDraft({ ...incomingDrop });
      } else {
        setDraft({ ...drop });
      }
      setDetailsMode('drop');
      navigation.setParams?.({ openDropDetails: false });
    }, 150);
    return () => clearTimeout(timer);
  }, [navigation, route?.params?.openDropDetails]);

  const loadCurrentPickup = useCallback(async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) throw new Error('Location permission is required');
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const [place] = await Location.reverseGeocodeAsync(current.coords);
      setPickup((previous) => ({
        ...previous,
        address: [place?.street, place?.subregion, place?.city].filter(Boolean).join(', ') || 'Current location',
        houseNo: place?.streetNumber || '',
        city: place?.city || place?.subregion || '',
        state: place?.region || '',
        country: place?.country || 'India',
        pincode: place?.postalCode || '',
        lat: current.coords.latitude,
        lng: current.coords.longitude,
      }));
      console.log('[NationalScreenExport] current pickup location:', { latitude: current.coords.latitude, longitude: current.coords.longitude, address: place?.name || place?.street });
    } catch (error) {
      console.log('[NationalScreenExport] current pickup location error:', error);
      setPickup((previous) => ({ ...previous, address: error.message || 'Unable to get current location' }));
    }
  }, []);

  useEffect(() => { loadCurrentPickup(); }, [loadCurrentPickup]);

  useEffect(() => { AsyncStorage.getItem('bookingCustomerId').then((id) => { setCustomerId(id); console.log('[NationalScreenExport] bookingCustomerId:', id); }).catch((error) => console.log('[NationalScreenExport] bookingCustomerId load error:', error)); }, []);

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
        setDrop((previous) => ({
          ...previous,
          name: String(previous.name || customer.name || ''),
          mobile: String(previous.mobile || customer.mobile || ''),
        }));
        console.log('[NationalScreenExport] Pickup/Drop customer details:', { name: customer.name, mobile: customer.mobile });
      })
      .catch((error) => console.log('[NationalScreenExport] bookingCustomer load error:', error));
  }, []);

  const openSavedLocations = async (which) => {
    setSavedMode(which); setSavedSearch(''); setSavedLocations([]);
    try {
      const id = Number(customerId || await AsyncStorage.getItem('bookingCustomerId'));
      const serviceId = which === 'pickup' ? pickupServiceId : dropServiceId;
      console.log('[NationalScreenExport] loading saved locations:', { customer_id: id, service_id: serviceId, type: which });
      const response = await fetchBookingLocations(serviceId, id);
      const locations = (response || []).map(normalizeLocation);
      const filtered = locations.filter((item) => {
        if (item.flag && (which === 'pickup' ? !isPickup(item.flag) : !isDrop(item.flag))) return false;
        if (which === 'pickup') return isIndiaLocation(item) && !hasForeignCountry(item);
        const text = locationText(item);
        return !isIndiaLocation(item) && !text.includes('india') && !hasIndianState(item);
      });
      console.log('[NationalScreenExport] filtered saved locations:', { type: which, total: locations.length, visible: filtered.length });
      setSavedLocations(filtered);
    } catch (error) { console.log('[NationalScreenExport] saved locations error:', error); Alert.alert('Saved address', error.message || 'Unable to load saved addresses.'); }
  };

  useEffect(() => {
    if (!placesMode || placesSearch.trim().length < 2) { setPlaceSuggestions([]); return undefined; }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', { params: { input: placesSearch.trim(), key: googlePlacesApiKey, ...(placesMode === 'drop'
          // Export drop: search worldwide instead of around Kolkata.
          ? { location: '0,0', radius: 20000000, language: 'en' }
          : { location: '22.5726,88.3639', radius: 50000 }) } });
        const predictions = response.data?.predictions || [];
        if (active) setPlaceSuggestions(placesMode === 'drop' ? predictions.filter((item) => !isIndiaSuggestion(item)) : predictions);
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
      if (placesMode === 'drop' && components.some((item) => item.types?.includes('country') && item.short_name === 'IN')) {
        Alert.alert('Drop location', 'Please choose a drop location outside India.');
        return;
      }
      const selected = { ...(draft || blankLocation('')), address: result.formatted_address || suggestion.description || '', houseNo: get('street_number') || draft?.houseNo || '', city: get('locality') || get('postal_town') || get('administrative_area_level_2'), state: get('administrative_area_level_1'), country: get('country'), pincode: get('postal_code'), lat: result.geometry?.location?.lat ?? null, lng: result.geometry?.location?.lng ?? null };
      setDraft(selected);
      setPlacesMode(null); setPlacesSearch(''); setPlaceSuggestions([]);
    } catch (error) { Alert.alert('Location search', error.message || 'Unable to load selected address.'); }
  };

  const openDetails = (which) => { const current = which === 'pickup' ? pickup : drop; setDetailsMode(which); setDraft({ ...current, name: String(current.name || ''), mobile: String(current.mobile || '') }); };
  const goToPackage = (pickupValue = pickup, dropValue = drop) => {
    const fullDropAddress = [dropValue.address, dropValue.city, dropValue.state, dropValue.pincode].filter(Boolean).join(', ');
    navigation.navigate(navigationStrings.NATIONALEXPORTSELECTPACKAGE, {
      pickup: pickupValue,
      drop: { ...dropValue, address: fullDropAddress || dropValue.address },
      customerId,
    });
  };
  const saveDetails = async () => {
    if (!draft?.address || !draft.pincode) return Alert.alert('Address required', 'Please select an address and enter PIN.');
    const resolvedCustomerId = Number(customerId || await AsyncStorage.getItem('bookingCustomerId'));
    if (!Number.isInteger(resolvedCustomerId) || resolvedCustomerId <= 0) {
      Alert.alert('Customer ID missing', 'Please select the customer again.');
      return;
    }
    const type = detailsMode === 'pickup' ? 'pickup' : 'drop';
    const country = String(draft.country || (type === 'pickup' ? 'India' : '')).trim();
    const payload = {
      customer_id: resolvedCustomerId,
      name: String(draft.name || '').trim(),
      mobile: String(draft.mobile || '').trim(),
      service_id: 9,
      house_numb: String(draft.houseNo || '').trim(),
      street: String(draft.address || '').trim(),
      city: String(draft.city || '').trim(),
      district: String(draft.city || '').trim(),
      state: String(draft.state || '').trim(),
      pin: String(draft.pincode || '').trim(),
      country,
      country_cde: countryCodeFor(country, draft.country_cde) || 'UN',
      lat: draft.lat ?? 0,
      lon: draft.lng ?? 0,
      flag: type === 'pickup' ? 'pick' : 'drop',
    };
    try {
      await saveBookingLocation({ type, payload });
      console.log(`[NationalScreenExport] ${type} address saved:`, payload);
      if (type === 'pickup') {
        setPickup({ ...draft, country: country || draft.country });
      } else {
        const savedDrop = { ...draft, country: country || draft.country };
        setDrop(savedDrop);
        if (savedDrop.address && savedDrop.city && savedDrop.state && savedDrop.pincode) goToPackage(pickup, savedDrop);
      }
      setDetailsMode(null);
    } catch (error) {
      console.log(`[NationalScreenExport] ${type} address save error:`, error.response?.data || error.message);
      Alert.alert('Address save failed', error.response?.data?.message || error.message || 'Unable to save address.');
    }
  };
  const openAddressSearch = () => { setPlacesMode(detailsMode); setPlacesSearch(''); setPlaceSuggestions([]); };

  const renderAddressCard = (which, value) => (
    <View style={[styles.addressCard, { marginBottom: 10, borderRadius: 16 }]} key={which}>
      <View style={[styles.addressHeader, { height: 40, margin: 7, marginBottom: 0 }, which === 'pickup' ? styles.pickupHeader : styles.dropHeader]}><View style={[styles.addressBadge, { width: 25, height: 25 }, which === 'pickup' ? styles.pickupBadge : styles.dropBadge]}><Text style={styles.addressBadgeText}>{which === 'pickup' ? 'P' : 'D'}</Text></View><Text style={styles.addressHeaderText}>{which.toUpperCase()}</Text><Pressable style={styles.savedAddressButton} onPress={() => openSavedLocations(which)}><Text style={styles.savedAddressText}>▣ SAVED ADDRESS</Text></Pressable></View>
      <Pressable style={[styles.addressBody, { minHeight: 92, padding: 10 }]} onPress={() => openDetails(which)}><Text style={[styles.mapIcon, { fontSize: 28 }, which === 'pickup' && styles.pickupMapIcon]}>◫</Text><View style={[styles.addressCopy, { marginLeft: 14 }]}><Text style={styles.addressLabel}>{which.toUpperCase()}</Text><Text style={[styles.addressValue, { marginTop: 3, fontSize: 16 }]} numberOfLines={2}>{value.address}</Text>{value.name ? <Text style={[styles.addressMeta, { marginTop: 3 }]} numberOfLines={1}>{value.name}</Text> : null}{value.mobile ? <Text style={[styles.addressMeta, { marginTop: 2 }]} numberOfLines={1}>{value.mobile}</Text> : null}{value.city ? <Text style={[styles.addressMeta, { marginTop: 3 }]}>{value.city}</Text> : null}{value.pincode ? <Text style={[styles.addressMeta, { marginTop: 2 }]}>PIN: {value.pincode}</Text> : null}</View><Text style={styles.editText}>✎ Edit</Text></Pressable>
    </View>
  );

  const filteredSaved = savedLocations.filter((item) => { const query = savedSearch.trim().toLowerCase(); return !query || `${item.name} ${item.mobile} ${locationAddress(item)}`.toLowerCase().includes(query); });

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} />
      <View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>International Export Details</Text><View style={styles.titleBarSpacer} /></View>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: 8, paddingBottom: 70 }]}>{renderAddressCard('pickup', pickup)}{renderAddressCard('drop', drop)}{pickup.lat && pickup.lng && drop.lat && drop.lng ? <MapView style={[styles.routeMap, { height: 340, marginBottom: 10, borderRadius: 0 }]} initialRegion={{ latitude: (pickup.lat + drop.lat) / 2, longitude: (pickup.lng + drop.lng) / 2, latitudeDelta: 30, longitudeDelta: 30 }}><Marker coordinate={{ latitude: pickup.lat, longitude: pickup.lng }} pinColor="#2487E8"/><Marker coordinate={{ latitude: drop.lat, longitude: drop.lng }} pinColor="#F0D400"/><Polyline coordinates={[{ latitude: pickup.lat, longitude: pickup.lng }, { latitude: drop.lat, longitude: drop.lng }]} strokeColor="#111" strokeWidth={4}/></MapView> : null}</ScrollView>
      <View style={[styles.bottomBar, { paddingBottom: 60, paddingTop: 4 }]}><Pressable style={styles.primaryButton} onPress={goToPackage}><Text style={styles.primaryButtonText}>Next →</Text></Pressable></View>

      <Modal visible={Boolean(savedMode)} transparent animationType="fade" onRequestClose={() => setSavedMode(null)}><View style={styles.placesBackdrop}><View style={styles.locationModal}><Text style={styles.modalTitle}>Select {savedMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.savedAddressSearchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput style={styles.searchInput} placeholder="Search address or city" value={savedSearch} onChangeText={setSavedSearch}/></View><ScrollView keyboardShouldPersistTaps="handled" style={styles.placeSuggestionList}>{filteredSaved.length ? filteredSaved.map((item, index) => <Pressable key={`${item.id || index}`} style={styles.savedLocationCard} onPress={() => { if (savedMode === 'pickup') { setPickup(item); } else { setDrop(item); if (item.address && item.city && item.state && item.pincode) goToPackage(pickup, item); } setSavedMode(null); }}><View style={styles.initialCircle}><Text style={styles.initialText}>{(item.name || '?').charAt(0)}</Text></View><View style={styles.savedLocationCopy}><Text style={styles.savedLocationName}>{item.name || 'Saved address'}</Text><Text style={styles.savedLocationPhone}>{item.mobile}</Text><Text style={styles.savedLocationAddress} numberOfLines={3}>{locationAddress(item)}</Text></View><Text style={styles.chevron}>›</Text></Pressable>) : <Text style={styles.emptyText}>Customer details not found</Text>}</ScrollView><Pressable style={styles.cancelButton} onPress={() => setSavedMode(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable></View></View></Modal>

      <Modal visible={Boolean(detailsMode)} transparent animationType="slide" onRequestClose={() => setDetailsMode(null)}><View style={styles.modalBackdrop}><KeyboardAvoidingView style={styles.keyboardAvoiding} behavior="padding"><View style={styles.detailsSheet}><ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailsScrollContent}><View style={styles.sheetHandle}/><Text style={styles.modalTitle}>{detailsMode === 'pickup' ? 'Pickup' : 'Drop'} details</Text><Pressable style={styles.searchBox} onPress={openAddressSearch}><Text style={styles.searchInput} numberOfLines={1}>{draft?.address || (detailsMode === 'pickup' ? 'Tap to add pickup location' : 'Tap to add destination')}</Text><Text style={styles.searchIcon}>⌕</Text></Pressable>{[[['pincode', 'PIN'], ['houseNo', 'House No']], [['city', 'City'], ['state', 'State']], [['name', 'Name'], ['mobile', 'Phone']], [['country', 'Country']]].map((row, rowIndex) => <View style={styles.fieldRow} key={rowIndex}>{row.map(([key, label]) => <View style={[styles.labeledField, row.length === 1 && { flex: 1 }]} key={key}><Text style={styles.fieldLabel}>{detailsMode === 'pickup' ? 'Pickup' : 'Drop'} {label}</Text><TextInput style={styles.field} placeholder={`${detailsMode === 'pickup' ? 'Pickup' : 'Drop'} ${label}`} value={draft?.[key] || ''} onChangeText={(value) => setDraft((current) => ({ ...current, [key]: value }))} keyboardType={key === 'pincode' || key === 'mobile' ? 'phone-pad' : 'default'}/></View>)}</View>)}<Pressable style={styles.sheetButton} onPress={saveDetails}><Text style={styles.sheetButtonText}>Confirm {detailsMode === 'pickup' ? 'Pickup' : 'Drop'} & Continue →</Text></Pressable></ScrollView></View></KeyboardAvoidingView></View></Modal>

      <Modal visible={Boolean(placesMode)} transparent animationType="fade" onRequestClose={() => setPlacesMode(null)}><View style={styles.placesBackdrop}><View style={styles.placesDialog}><Text style={styles.modalTitle}>Choose {placesMode === 'pickup' ? 'Pickup' : 'Drop'} Location</Text><View style={styles.placesSearchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput autoFocus style={styles.placesInput} placeholder="Search address, city or pincode" value={placesSearch} onChangeText={setPlacesSearch}/></View><ScrollView keyboardShouldPersistTaps="handled" style={styles.placeSuggestionList}>{placeSuggestions.map((item) => <Pressable key={item.place_id} style={styles.placeSuggestion} onPress={() => selectPlace(item)}><Text style={styles.placePin}>⌖</Text><Text style={styles.placeDescription}>{item.description}</Text></Pressable>)}{placesSearch.length > 1 && !placeSuggestions.length ? <Text style={styles.emptyText}>No location suggestions</Text> : null}</ScrollView><Pressable style={styles.cancelButton} onPress={() => setPlacesMode(null)}><Text style={styles.cancelText}>Cancel</Text></Pressable></View></View></Modal>
    </View>
  );
};

export default NationalScreenExport;
