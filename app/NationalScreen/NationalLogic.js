// import 'dart:async';
// import 'dart:convert';

// import 'package:dio/dio.dart';
// import 'package:flutter/foundation.dart';
// import 'package:flutter/gestures.dart';
// import 'package:flutter/material.dart';
// import 'package:flutter/services.dart';
// import 'package:shared_preferences/shared_preferences.dart';
// import 'package:geocoding/geocoding.dart';
// import 'package:geolocator/geolocator.dart';
// import 'package:google_maps_flutter/google_maps_flutter.dart' as gmaps;
// import 'package:yogayog/choosecourier/choose_courier.dart';
// import 'package:yogayog/bikescreen/provider/bikescreen_provider.dart';
// import 'package:yogayog/core/services/bikescreen_service.dart';
// import 'package:yogayog/core/services/home_service.dart';
// import 'package:yogayog/nationaldetails/provider/national_provider.dart';
// import 'package:yogayog/core/services/national_service.dart';
// import 'package:provider/provider.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/nationaldetails/national_details_next.dart';
// import 'package:yogayog/nationaldetails/shipment_details.dart';

// class _PlaceSuggestion {
//   const _PlaceSuggestion({required this.placeId, required this.description});
//   final String placeId;
//   final String description;
// }

// class _GeoLocation {
//   const _GeoLocation({
//     required this.address,
//     this.houseNumber = '',
//     required this.city,
//     required this.pincode,
//     required this.state,
//     this.latitude,
//     this.longitude,
//     this.clear = false,
//   });
//   final String address;
//   final String houseNumber;
//   final String city;
//   final String pincode;
//   final String state;
//   final double? latitude;
//   final double? longitude;
//   final bool clear;
// }

// String _houseNumberFromAddress(String address) {
//   final firstPart = address.split(',').first.trim();
//   final match = RegExp(
//     r'^(?:house\s*no\.?|h\.?\s*no\.?|flat|plot|#)?\s*([A-Za-z]?\d+[A-Za-z]?(?:[-/]\w+)?)',
//     caseSensitive: false,
//   ).firstMatch(firstPart);
//   return match?.group(1) ?? '';
// }

// class _PlaceSearchDialog extends StatefulWidget {
//   const _PlaceSearchDialog({
//     this.title = 'Choose Pickup Location',
//     required this.searchPlaces,
//     required this.getPlaceDetails,
//   });

//   final Future<List<_PlaceSuggestion>> Function(String) searchPlaces;
//   final Future<_GeoLocation> Function(String) getPlaceDetails;
//   final String title;

//   @override
//   State<_PlaceSearchDialog> createState() => _PlaceSearchDialogState();
// }

// class _PlaceSearchDialogState extends State<_PlaceSearchDialog> {
//   final _searchController = TextEditingController();
//   Timer? _debounce;
//   List<_PlaceSuggestion> _suggestions = [];
//   String? _error;
//   bool _loading = false;

//   @override
//   void dispose() {
//     _debounce?.cancel();
//     _searchController.dispose();
//     super.dispose();
//   }

//   void _onSearchChanged(String value) {
//     _debounce?.cancel();
//     if (value.trim().length < 2) {
//       setState(() {
//         _suggestions = [];
//         _error = null;
//       });
//       return;
//     }
//     _debounce = Timer(const Duration(milliseconds: 400), () async {
//       if (!mounted) return;
//       setState(() => _loading = true);
//       try {
//         final suggestions = await widget.searchPlaces(value);
//         if (!mounted) return;
//         setState(() {
//           _suggestions = suggestions;
//           _error = null;
//           _loading = false;
//         });
//       } catch (error) {
//         if (!mounted) return;
//         setState(() {
//           _error = error.toString().replaceFirst('Exception: ', '');
//           _loading = false;
//         });
//       }
//     });
//   }

//   Future<void> _selectPlace(_PlaceSuggestion suggestion) async {
//     setState(() => _loading = true);
//     try {
//       final location = await widget.getPlaceDetails(suggestion.placeId);
//       if (mounted) Navigator.pop(context, location);
//     } catch (error) {
//       if (!mounted) return;
//       setState(() {
//         _error = error.toString().replaceFirst('Exception: ', '');
//         _loading = false;
//       });
//     }
//   }

//   @override
//   Widget build(BuildContext context) {
//     return AlertDialog(
//       title: Text(widget.title),
//       content: ConstrainedBox(
//         constraints: BoxConstraints(
//           maxHeight: MediaQuery.sizeOf(context).height * 0.45,
//         ),
//         child: SingleChildScrollView(
//           child: SizedBox(
//             width: double.maxFinite,
//             child: Column(
//               mainAxisSize: MainAxisSize.min,
//               children: [
//                 TextField(
//                   controller: _searchController,
//                   autofocus: true,
//                   onChanged: _onSearchChanged,
//                   decoration: const InputDecoration(
//                     hintText: 'Search address, city or pincode',
//                     prefixIcon: Icon(Icons.search),
//                     border: OutlineInputBorder(),
//                   ),
//                 ),
//                 const SizedBox(height: 8),
//                 if (_loading) const LinearProgressIndicator(),
//                 if (_error != null)
//                   Text(_error!, style: const TextStyle(color: Colors.red)),
//                 if (_suggestions.isNotEmpty)
//                   Column(
//                     children: _suggestions.take(4).map((suggestion) {
//                       return ListTile(
//                         leading: const Icon(Icons.location_on_outlined),
//                         title: Text(suggestion.description),
//                         onTap: () => _selectPlace(suggestion),
//                       );
//                     }).toList(),
//                   ),
//               ],
//             ),
//           ),
//         ),
//       ),
//       actions: [
//         TextButton(
//           onPressed: () => Navigator.pop(context),
//           child: const Text('Cancel'),
//         ),
//       ],
//     );
//   }
// }

// class _PickupEditDialog extends StatefulWidget {
//   const _PickupEditDialog({
//     this.title = 'Edit Pickup Location',
//     required this.initialAddress,
//     this.initialHouseNumber = '',
//     required this.initialCity,
//     required this.initialPincode,
//     required this.initialState,
//     required this.initialLatitude,
//     required this.initialLongitude,
//     required this.searchPlaces,
//     required this.getPlaceDetails,
//     required this.getPincodeLocation,
//     this.nameController,
//     this.phoneController,
//   });

//   final String title;
//   final String initialAddress;
//   final String initialHouseNumber;
//   final String initialCity;
//   final String initialPincode;
//   final String initialState;
//   final double? initialLatitude;
//   final double? initialLongitude;
//   final Future<List<_PlaceSuggestion>> Function(String) searchPlaces;
//   final Future<_GeoLocation> Function(String) getPlaceDetails;
//   final Future<_GeoLocation> Function(String) getPincodeLocation;
//   final TextEditingController? nameController;
//   final TextEditingController? phoneController;

//   @override
//   State<_PickupEditDialog> createState() => _PickupEditDialogState();
// }

// class _PickupEditDialogState extends State<_PickupEditDialog> {
//   late final TextEditingController _addressController;
//   late final TextEditingController _houseNumberController;
//   late final TextEditingController _cityController;
//   late final TextEditingController _pincodeController;
//   late final TextEditingController _stateController;
//   late final TextEditingController _latitudeController;
//   late final TextEditingController _longitudeController;
//   late final TextEditingController _nameController;
//   late final TextEditingController _phoneController;
//   Timer? _debounce;
//   List<_PlaceSuggestion> _suggestions = [];
//   String? _error;
//   double? _latitude;
//   double? _longitude;
//   bool _pincodeLoading = false;

//   @override
//   void initState() {
//     super.initState();
//     _addressController = TextEditingController(text: widget.initialAddress);
//     _houseNumberController = TextEditingController(
//       text: widget.initialHouseNumber,
//     );
//     _cityController = TextEditingController(text: widget.initialCity);
//     _pincodeController = TextEditingController(text: widget.initialPincode);
//     _stateController = TextEditingController(text: widget.initialState);
//     _latitude = widget.initialLatitude;
//     _longitude = widget.initialLongitude;
//     _latitudeController = TextEditingController(
//       text: _latitude?.toString() ?? '',
//     );
//     _longitudeController = TextEditingController(
//       text: _longitude?.toString() ?? '',
//     );
//     _nameController = widget.nameController ?? TextEditingController();
//     _phoneController = widget.phoneController ?? TextEditingController();
//   }

//   @override
//   void dispose() {
//     _debounce?.cancel();
//     _addressController.dispose();
//     _houseNumberController.dispose();
//     _cityController.dispose();
//     _pincodeController.dispose();
//     _stateController.dispose();
//     _latitudeController.dispose();
//     _longitudeController.dispose();
//     if (widget.nameController == null) _nameController.dispose();
//     if (widget.phoneController == null) _phoneController.dispose();
//     super.dispose();
//   }

//   void _searchAddress(String value) {
//     _debounce?.cancel();
//     if (value.trim().length < 2) {
//       setState(() => _suggestions = []);
//       return;
//     }
//     _debounce = Timer(const Duration(milliseconds: 400), () async {
//       try {
//         final result = await widget.searchPlaces(value);
//         if (!mounted) return;
//         setState(() {
//           _suggestions = result;
//           _error = null;
//         });
//       } catch (error) {
//         if (!mounted) return;
//         setState(
//           () => _error = error.toString().replaceFirst('Exception: ', ''),
//         );
//       }
//     });
//   }

//   Future<void> _selectAddress(_PlaceSuggestion suggestion) async {
//     try {
//       final location = await widget.getPlaceDetails(suggestion.placeId);
//       if (!mounted) return;
//       setState(() {
//         _addressController.text = location.address;
//         _houseNumberController.text = _houseNumberFromAddress(location.address);
//         _cityController.text = location.city;
//         _pincodeController.text = location.pincode;
//         _stateController.text = location.state;
//         _latitude = location.latitude;
//         _longitude = location.longitude;
//         _latitudeController.text = _latitude?.toString() ?? '';
//         _longitudeController.text = _longitude?.toString() ?? '';
//         _suggestions = [];
//         _error = null;
//       });
//     } catch (error) {
//       if (!mounted) return;
//       setState(() => _error = error.toString().replaceFirst('Exception: ', ''));
//     }
//   }

//   Future<void> _onPincodeChanged(String value) async {
//     if (!RegExp(r'^\d{6}$').hasMatch(value.trim())) return;
//     setState(() {
//       _pincodeLoading = true;
//       _error = null;
//     });
//     try {
//       final location = await widget.getPincodeLocation(value.trim());
//       if (!mounted) return;
//       setState(() {
//         _addressController.text = location.address;
//         _houseNumberController.text = _houseNumberFromAddress(location.address);
//         _cityController.text = location.city;
//         _stateController.text = location.state;
//         _latitude = location.latitude;
//         _longitude = location.longitude;
//         _latitudeController.text = _latitude?.toString() ?? '';
//         _longitudeController.text = _longitude?.toString() ?? '';
//         _pincodeLoading = false;
//       });
//     } catch (error) {
//       if (!mounted) return;
//       setState(() {
//         _addressController.clear();
//         _houseNumberController.clear();
//         _cityController.clear();
//         _stateController.clear();
//         _latitude = null;
//         _longitude = null;
//         _latitudeController.clear();
//         _longitudeController.clear();
//         _error = error.toString().replaceFirst('Exception: ', '');
//         _pincodeLoading = false;
//       });
//     }
//   }

//   Widget _field(
//     TextEditingController controller,
//     String label, {
//     TextInputType? type,
//     ValueChanged<String>? onChanged,
//     bool readOnly = false,
//   }) {
//     return Padding(
//       padding: const EdgeInsets.only(bottom: 10),
//       child: TextField(
//         controller: controller,
//         keyboardType: type,
//         onChanged: onChanged,
//         readOnly: readOnly,
//         decoration: InputDecoration(
//           labelText: label,
//           border: const OutlineInputBorder(),
//         ),
//       ),
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     return AlertDialog(
//       title: Text(widget.title),
//       content: SingleChildScrollView(
//         child: Column(
//           mainAxisSize: MainAxisSize.min,
//           children: [
//             _field(_addressController, 'Address', onChanged: _searchAddress),
//             _field(_houseNumberController, 'House Number'),
//             if (widget.nameController != null) ...[
//               _field(
//                 _nameController,
//                 widget.title == 'Edit Drop Location'
//                     ? 'Drop Name'
//                     : 'Pickup Name',
//               ),
//               _field(
//                 _phoneController,
//                 widget.title == 'Edit Drop Location'
//                     ? 'Drop Phone'
//                     : 'Pickup Phone',
//                 type: TextInputType.phone,
//               ),
//             ],
//             if (_error != null)
//               Text(_error!, style: const TextStyle(color: Colors.red)),
//             if (_suggestions.isNotEmpty)
//               Column(
//                 children: _suggestions.take(4).map((suggestion) {
//                   return ListTile(
//                     dense: true,
//                     leading: const Icon(Icons.location_on_outlined),
//                     title: Text(suggestion.description),
//                     onTap: () => _selectAddress(suggestion),
//                   );
//                 }).toList(),
//               ),
//             _field(_cityController, 'City'),
//             _field(
//               _pincodeController,
//               widget.title == 'Edit Drop Location' ? 'Drop PIN' : 'Pickup PIN',
//               type: TextInputType.number,
//               onChanged: _onPincodeChanged,
//             ),
//             if (_pincodeLoading) const LinearProgressIndicator(),
//             _field(_stateController, 'State'),
//           ],
//         ),
//       ),
//       actions: [
//         TextButton(
//           onPressed: () => Navigator.pop(
//             context,
//             const _GeoLocation(
//               address: '',
//               city: '',
//               pincode: '',
//               state: '',
//               latitude: null,
//               longitude: null,
//               clear: true,
//             ),
//           ),
//           child: const Text('Clear'),
//         ),
//         TextButton(
//           onPressed: () => Navigator.pop(context),
//           child: const Text('Cancel'),
//         ),
//         ElevatedButton(
//           onPressed: () => Navigator.pop(
//             context,
//             _GeoLocation(
//               address: _addressController.text.trim(),
//               houseNumber: _houseNumberController.text.trim(),
//               city: _cityController.text.trim(),
//               pincode: _pincodeController.text.trim(),
//               state: _stateController.text.trim(),
//               latitude: _latitude,
//               longitude: _longitude,
//             ),
//           ),
//           child: const Text('Save'),
//         ),
//       ],
//     );
//   }
// }

// class PackageBox {
//   final lengthController = TextEditingController();
//   final breadthController = TextEditingController();
//   final heightController = TextEditingController();

//   double get volumetricWeight {
//     final length = double.tryParse(lengthController.text) ?? 0;
//     final breadth = double.tryParse(breadthController.text) ?? 0;
//     final height = double.tryParse(heightController.text) ?? 0;
//     return (length * breadth * height) / 5000;
//   }

//   void dispose() {
//     lengthController.dispose();
//     breadthController.dispose();
//     heightController.dispose();
//   }
// }

// class NationalDetails extends StatefulWidget {
//   const NationalDetails({super.key});

//   @override
//   State<NationalDetails> createState() => _NationalDetailsState();
// }

// class _NationalDetailsState extends State<NationalDetails> {
//   bool _showLegacyPackageSection = false;
//   bool _showInlineShipmentFields = false;
//   final ValueNotifier<int> _packageBoxesVersion = ValueNotifier(0);
//   static const placesKey = String.fromEnvironment(
//     'GOOGLE_MAPS_API_KEY',
//     defaultValue: 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo',
//   );

//   String selectedPackageType = 'Document';
//   String selectedPackageSize = '0 - 500g';
//   String selectedService = 'Express';

//   final receiverNameController = TextEditingController();
//   final mobileController = TextEditingController();
//   final pickupNameController = TextEditingController();
//   final pickupPhoneController = TextEditingController();
//   final pickupPinController = TextEditingController();
//   final addressController = TextEditingController();
//   final houseNumberController = TextEditingController();
//   final cityController = TextEditingController();
//   final pinController = TextEditingController();
//   final piecesController = TextEditingController(text: '1');
//   final approximateWeightController = TextEditingController(text: '0.5');

//   final List<PackageBox> packageBoxes = [];

//   String pickupAddress = 'Fetching current location...';
//   String pickupHouseNumber = '';
//   final pickupHouseNumberController = TextEditingController();
//   String pickupCity = '';
//   String pickupPincode = '';
//   String? pickupPincodeError;
//   String pickupState = '';
//   double? pickupLatitude;
//   double? pickupLongitude;

//   String dropAddress = 'Tap to add destination';
//   String dropHouseNumber = '';
//   String dropCity = '';
//   String dropPincode = '';
//   String? dropPincodeError;
//   String dropState = '';
//   double? dropLatitude;
//   double? dropLongitude;
//   gmaps.GoogleMapController? _locationMapController;
//   static const Color blue = AppColors.primaryMain;
//   static const Color yellow = AppColors.primaryButton;
//   @override
//   void initState() {
//     super.initState();
//     SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
//     _loadSavedProfileContact();
//     _loadCurrentPickupLocation();
//   }

//   Future<void> _loadSavedProfileContact() async {
//     final preferences = await SharedPreferences.getInstance();
//     if (!mounted) return;
//     setState(() {
//       if (pickupNameController.text.trim().isEmpty) {
//         pickupNameController.text =
//             preferences.getString(HomeService.profileNameKey) ?? '';
//       }
//       if (pickupPhoneController.text.trim().isEmpty) {
//         pickupPhoneController.text =
//             preferences.getString(HomeService.profileMobileKey) ?? '';
//       }
//     });
//   }

//   @override
//   void dispose() {
//     receiverNameController.dispose();
//     mobileController.dispose();
//     pickupNameController.dispose();
//     pickupPhoneController.dispose();
//     pickupPinController.dispose();
//     addressController.dispose();
//     pickupHouseNumberController.dispose();
//     houseNumberController.dispose();
//     cityController.dispose();
//     pinController.dispose();
//     piecesController.dispose();
//     approximateWeightController.dispose();
//     _packageBoxesVersion.dispose();
//     for (final box in packageBoxes) {
//       box.dispose();
//     }
//     super.dispose();
//   }

//   // ==================== Google Places API ====================

//   Future<List<_PlaceSuggestion>> _searchPlaces(String query) async {
//     if (query.trim().length < 2 || placesKey.isEmpty) return [];
//     final response = await Dio().get(
//       'https://maps.googleapis.com/maps/api/place/autocomplete/json',
//       queryParameters: {
//         'input': query.trim(),
//         'key': placesKey,
//         'components': 'country:in',
//       },
//     );
//     final data = response.data;
//     if (data is! Map ||
//         data['status'] != 'OK' && data['status'] != 'ZERO_RESULTS') {
//       throw Exception('Places search failed');
//     }
//     final predictions = data['predictions'];
//     return predictions is List
//         ? predictions
//               .whereType<Map>()
//               .map(
//                 (item) => _PlaceSuggestion(
//                   placeId: item['place_id']?.toString() ?? '',
//                   description: item['description']?.toString() ?? '',
//                 ),
//               )
//               .toList()
//         : [];
//   }

//   Future<_GeoLocation> _getPlaceDetails(String placeId) async {
//     final response = await Dio().get(
//       'https://maps.googleapis.com/maps/api/place/details/json',
//       queryParameters: {
//         'place_id': placeId,
//         'fields': 'formatted_address,address_component,geometry',
//         'key': placesKey,
//       },
//     );
//     final data = response.data;
//     final result = data is Map ? data['result'] : null;
//     if (data is! Map || data['status'] != 'OK' || result is! Map) {
//       throw Exception('Unable to load place');
//     }
//     String component(String type) {
//       final components = result['address_components'];
//       if (components is! List) return '';
//       for (final item in components.whereType<Map>()) {
//         final types = item['types'];
//         if (types is List && types.contains(type))
//           return item['long_name']?.toString() ?? '';
//       }
//       return '';
//     }

//     final geometry = result['geometry'];
//     final location = geometry is Map ? geometry['location'] : null;
//     double? coordinate(Object? value) {
//       if (value is num) return value.toDouble();
//       return double.tryParse(value?.toString() ?? '');
//     }

//     return _GeoLocation(
//       address: result['formatted_address']?.toString() ?? '',
//       houseNumber: component('street_number'),
//       city: component('locality').isNotEmpty
//           ? component('locality')
//           : component('administrative_area_level_2'),
//       pincode: component('postal_code'),
//       state: component('administrative_area_level_1'),
//       latitude: location is Map ? coordinate(location['lat']) : null,
//       longitude: location is Map ? coordinate(location['lng']) : null,
//     );
//   }

//   Future<void> _loadAddressFromPincode(
//     String value, {
//     required bool pickup,
//   }) async {
//     final pincode = value.trim();
//     if (mounted) {
//       setState(() {
//         if (pickup) {
//           pickupPincode = pincode;
//           pickupPincodeError = null;
//           if (pincode.isEmpty) {
//             pickupAddress = 'Tap to add pickup location';
//             pickupCity = '';
//             pickupState = '';
//             pickupLatitude = null;
//             pickupLongitude = null;
//           }
//         } else {
//           dropPincode = pincode;
//           dropPincodeError = null;
//           if (pincode.isEmpty) {
//             dropAddress = 'Tap to add destination';
//             dropCity = '';
//             dropState = '';
//             dropLatitude = null;
//             dropLongitude = null;
//           }
//         }
//       });
//     }
//     if (!RegExp(r'^\d{6}$').hasMatch(pincode)) return;
//     if (placesKey.isEmpty) {
//       _setPincodeError(pickup, 'Google Maps API key is not configured');
//       return;
//     }

//     try {
//       final response = await Dio().get(
//         'https://maps.googleapis.com/maps/api/geocode/json',
//         queryParameters: {
//           'address': '$pincode, India',
//           'components': 'postal_code:$pincode|country:IN',
//           'key': placesKey,
//         },
//       );
//       final data = response.data;
//       final results = data is Map ? data['results'] : null;
//       if (data is! Map ||
//           data['status'] != 'OK' ||
//           results is! List ||
//           results.isEmpty) {
//         _setPincodeError(pickup, 'This PIN must be a valid India PIN');
//         return;
//       }

//       final result = results.first;
//       if (result is! Map) return;
//       String component(String type) {
//         final components = result['address_components'];
//         if (components is! List) return '';
//         for (final item in components.whereType<Map>()) {
//           final types = item['types'];
//           if (types is List && types.contains(type)) {
//             return item['long_name']?.toString() ?? '';
//           }
//         }
//         return '';
//       }

//       final geometry = result['geometry'];
//       final location = geometry is Map ? geometry['location'] : null;
//       double? coordinate(Object? coordinate) {
//         if (coordinate is num) return coordinate.toDouble();
//         return double.tryParse(coordinate?.toString() ?? '');
//       }

//       final address = result['formatted_address']?.toString() ?? '';
//       final country = component('country').toUpperCase();
//       if (country != 'IN' && country != 'INDIA') {
//         _setPincodeError(pickup, 'PIN must be within India');
//         return;
//       }
//       final city = component('locality').isNotEmpty
//           ? component('locality')
//           : component('administrative_area_level_2');
//       final state = component('administrative_area_level_1');
//       final latitude = location is Map ? coordinate(location['lat']) : null;
//       final longitude = location is Map ? coordinate(location['lng']) : null;

//       if (!mounted) return;
//       setState(() {
//         if (pickup) {
//           pickupPincode = pincode;
//           pickupAddress = address;
//           pickupHouseNumber = _houseNumberFromAddress(address);
//           pickupHouseNumberController.text = pickupHouseNumber;
//           pickupCity = city;
//           pickupState = state;
//           pickupLatitude = latitude;
//           pickupLongitude = longitude;
//           pickupPincodeError = null;
//         } else {
//           dropPincode = pincode;
//           dropAddress = address;
//           dropCity = city;
//           dropState = state;
//           dropLatitude = latitude;
//           dropLongitude = longitude;
//           dropPincodeError = null;
//         }
//       });
//     } catch (_) {
//       _setPincodeError(pickup, 'Unable to load address from Google Maps');
//     }
//   }

//   Future<_GeoLocation> _lookupPincodeLocation(String pincode) async {
//     if (placesKey.isEmpty) {
//       throw Exception('Google Maps API key is not configured');
//     }
//     final response = await Dio().get(
//       'https://maps.googleapis.com/maps/api/geocode/json',
//       queryParameters: {
//         'address': '$pincode, India',
//         'components': 'postal_code:$pincode|country:IN',
//         'key': placesKey,
//       },
//     );
//     final data = response.data;
//     final results = data is Map ? data['results'] : null;
//     if (data is! Map ||
//         data['status'] != 'OK' ||
//         results is! List ||
//         results.isEmpty) {
//       throw Exception('This PIN must be a valid India PIN');
//     }
//     final result = results.first;
//     if (result is! Map) throw Exception('Unable to load address from PIN');
//     String component(String type) {
//       final components = result['address_components'];
//       if (components is! List) return '';
//       for (final item in components.whereType<Map>()) {
//         final types = item['types'];
//         if (types is List && types.contains(type)) {
//           return item['long_name']?.toString() ?? '';
//         }
//       }
//       return '';
//     }

//     final geometry = result['geometry'];
//     final location = geometry is Map ? geometry['location'] : null;
//     double? coordinate(Object? value) => value is num
//         ? value.toDouble()
//         : double.tryParse(value?.toString() ?? '');
//     final country = component('country').toUpperCase();
//     if (country != 'IN' && country != 'INDIA') {
//       throw Exception('PIN must be within India');
//     }
//     return _GeoLocation(
//       address: result['formatted_address']?.toString() ?? '',
//       city: component('locality').isNotEmpty
//           ? component('locality')
//           : component('administrative_area_level_2'),
//       pincode: pincode,
//       state: component('administrative_area_level_1'),
//       latitude: location is Map ? coordinate(location['lat']) : null,
//       longitude: location is Map ? coordinate(location['lng']) : null,
//     );
//   }

//   void _setPincodeError(bool pickup, String message) {
//     if (!mounted) return;
//     setState(() {
//       if (pickup) {
//         pickupPincodeError = message;
//         pickupPincode = '';
//         pickupPinController.clear();
//         pickupAddress = 'Tap to add pickup location';
//         pickupCity = '';
//         pickupState = '';
//         pickupLatitude = null;
//         pickupLongitude = null;
//       } else {
//         dropPincodeError = message;
//         dropPincode = '';
//         pinController.clear();
//         dropAddress = 'Tap to add destination';
//         dropCity = '';
//         dropState = '';
//         dropLatitude = null;
//         dropLongitude = null;
//       }
//     });
//   }

//   // ==================== Pickup Location ====================

//   Future<void> _loadCurrentPickupLocation() async {
//     try {
//       if (!await Geolocator.isLocationServiceEnabled()) {
//         throw Exception('Please turn on location services');
//       }
//       var permission = await Geolocator.checkPermission();
//       if (permission == LocationPermission.denied) {
//         permission = await Geolocator.requestPermission();
//       }
//       if (permission == LocationPermission.denied ||
//           permission == LocationPermission.deniedForever) {
//         throw Exception('Location permission is required');
//       }

//       final Position position = await Geolocator.getCurrentPosition(
//         desiredAccuracy: LocationAccuracy.high,
//       );
//       final placemarks = await placemarkFromCoordinates(
//         position.latitude,
//         position.longitude,
//       );
//       final place = placemarks.isNotEmpty ? placemarks.first : null;
//       if (!mounted) return;
//       setState(() {
//         pickupLatitude = position.latitude;
//         pickupLongitude = position.longitude;
//         pickupAddress = [
//           place?.street,
//           place?.subLocality,
//           place?.locality,
//         ].where((value) => value?.trim().isNotEmpty == true).join(', ');
//         pickupCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//         pickupPincode = place?.postalCode ?? '';
//         pickupPinController.text = pickupPincode;
//         pickupState = place?.administrativeArea ?? '';
//         if (pickupAddress.isEmpty) pickupAddress = 'Current location';
//         pickupHouseNumber = _houseNumberFromAddress(pickupAddress);
//         pickupHouseNumberController.text = pickupHouseNumber;
//       });
//     } catch (error) {
//       if (!mounted) return;
//       setState(
//         () => pickupAddress = error.toString().replaceFirst('Exception: ', ''),
//       );
//     }
//   }

//   Future<bool> _isIndiaMapLocation(gmaps.LatLng location) async {
//     try {
//       final places = await placemarkFromCoordinates(
//         location.latitude,
//         location.longitude,
//       );
//       if (places.isEmpty) return false;
//       final place = places.first;
//       final countryCode = place.isoCountryCode?.trim().toUpperCase();
//       final country = place.country?.trim().toLowerCase() ?? '';
//       return countryCode == 'IN' || country == 'india';
//     } catch (_) {
//       return false;
//     }
//   }

//   Future<void> _pickLocationFromMap({required bool pickup}) async {
//     const initial = gmaps.LatLng(22.5726, 88.3639);
//     final selected = await showDialog<gmaps.LatLng>(
//       context: context,
//       builder: (dialogContext) {
//         gmaps.LatLng? marker = initial;
//         return StatefulBuilder(
//           builder: (context, setDialogState) => AlertDialog(
//             title: Text(
//               pickup ? 'Choose Pickup Location' : 'Choose Drop Location',
//             ),
//             content: SizedBox(
//               width: double.maxFinite,
//               height: 320,
//               child: gmaps.GoogleMap(
//                 initialCameraPosition: const gmaps.CameraPosition(
//                   target: initial,
//                   zoom: 15,
//                 ),
//                 gestureRecognizers: <Factory<OneSequenceGestureRecognizer>>{
//                   Factory<OneSequenceGestureRecognizer>(
//                     () => EagerGestureRecognizer(),
//                   ),
//                 },
//                 myLocationButtonEnabled: true,
//                 zoomControlsEnabled: true,
//                 markers: marker == null
//                     ? {}
//                     : {
//                         gmaps.Marker(
//                           markerId: const gmaps.MarkerId('selected_location'),
//                           position: marker!,
//                           draggable: true,
//                           onDragEnd: (value) =>
//                               setDialogState(() => marker = value),
//                         ),
//                       },
//                 onTap: (value) => setDialogState(() => marker = value),
//               ),
//             ),
//             actions: [
//               TextButton(
//                 onPressed: () => Navigator.pop(dialogContext),
//                 child: const Text('Cancel'),
//               ),
//               ElevatedButton(
//                 onPressed: marker == null
//                     ? null
//                     : () async {
//                         final isIndia = await _isIndiaMapLocation(marker!);
//                         if (!isIndia) {
//                           _showMessage(
//                             pickup
//                                 ? 'Pickup location must be within India'
//                                 : 'Drop location must be within India',
//                           );
//                           return;
//                         }
//                         if (dialogContext.mounted) {
//                           Navigator.pop(dialogContext, marker);
//                         }
//                       },
//                 child: const Text('Confirm'),
//               ),
//             ],
//           ),
//         );
//       },
//     );
//     if (selected == null || !mounted) return;

//     try {
//       final places = await placemarkFromCoordinates(
//         selected.latitude,
//         selected.longitude,
//       );
//       if (!mounted) return;
//       final place = places.isNotEmpty ? places.first : null;
//       final address = [
//         place?.name,
//         place?.street,
//         place?.subLocality,
//         place?.locality,
//       ].where((value) => value?.trim().isNotEmpty == true).join(', ');
//       final fullAddress = address.isEmpty ? 'Selected map location' : address;
//       final pincode = place?.postalCode ?? '';
//       setState(() {
//         if (pickup) {
//           pickupAddress = fullAddress;
//           pickupCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//           pickupState = place?.administrativeArea ?? '';
//           pickupPincode = pincode;
//           pickupPinController.text = pincode;
//           pickupHouseNumberController.text = _houseNumberFromAddress(
//             fullAddress,
//           );
//           pickupHouseNumber = pickupHouseNumberController.text;
//           pickupLatitude = selected.latitude;
//           pickupLongitude = selected.longitude;
//         } else {
//           dropAddress = fullAddress;
//           dropCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//           dropState = place?.administrativeArea ?? '';
//           dropPincode = pincode;
//           pinController.text = pincode;
//           houseNumberController.text = _houseNumberFromAddress(fullAddress);
//           dropHouseNumber = houseNumberController.text;
//           dropLatitude = selected.latitude;
//           dropLongitude = selected.longitude;
//         }
//       });
//     } catch (_) {
//       _showMessage('Unable to read address from selected map location');
//     }
//   }

//   Future<void> _updateLocationFromDraggedMarker({
//     required bool pickup,
//     required gmaps.LatLng location,
//   }) async {
//     if (!await _isIndiaMapLocation(location)) {
//       _showMessage(
//         pickup
//             ? 'Pickup location must be within India'
//             : 'Drop location must be within India',
//       );
//       return;
//     }

//     // Update the marker position immediately after validation so the map does
//     // not wait for reverse-geocoding before reflecting the drag.
//     if (!mounted) return;
//     setState(() {
//       if (pickup) {
//         pickupLatitude = location.latitude;
//         pickupLongitude = location.longitude;
//       } else {
//         dropLatitude = location.latitude;
//         dropLongitude = location.longitude;
//       }
//     });

//     try {
//       final places = await placemarkFromCoordinates(
//         location.latitude,
//         location.longitude,
//       );
//       if (!mounted) return;
//       final place = places.isNotEmpty ? places.first : null;
//       final address = [
//         place?.name,
//         place?.street,
//         place?.subLocality,
//         place?.locality,
//       ].where((value) => value?.trim().isNotEmpty == true).join(', ');
//       final fullAddress = address.isEmpty ? 'Selected map location' : address;
//       final pincode = place?.postalCode ?? '';

//       setState(() {
//         if (pickup) {
//           pickupAddress = fullAddress;
//           pickupCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//           pickupState = place?.administrativeArea ?? '';
//           pickupPincode = pincode;
//           pickupPinController.text = pincode;
//           pickupHouseNumberController.text = _houseNumberFromAddress(
//             fullAddress,
//           );
//           pickupHouseNumber = pickupHouseNumberController.text;
//         } else {
//           dropAddress = fullAddress;
//           dropCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//           dropState = place?.administrativeArea ?? '';
//           dropPincode = pincode;
//           pinController.text = pincode;
//           houseNumberController.text = _houseNumberFromAddress(fullAddress);
//           dropHouseNumber = houseNumberController.text;
//         }
//       });
//     } catch (_) {
//       _showMessage('Unable to update address from map marker');
//     }
//   }

//   Future<void> _editPickup() async {
//     if (!RegExp(r'^\d{6}$').hasMatch(pickupPinController.text.trim())) {
//       _showMessage('Please enter a valid pickup PIN first');
//       return;
//     }
//     final result = await showDialog<_GeoLocation>(
//       context: context,
//       builder: (_) => _PickupEditDialog(
//         initialAddress: pickupAddress,
//         initialHouseNumber: pickupHouseNumber,
//         initialCity: pickupCity,
//         initialPincode: pickupPincode,
//         initialState: pickupState,
//         initialLatitude: pickupLatitude,
//         initialLongitude: pickupLongitude,
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//         getPincodeLocation: _lookupPincodeLocation,
//         nameController: pickupNameController,
//         phoneController: pickupPhoneController,
//       ),
//     );
//     if (result == null || !mounted) return;
//     if (result.clear) {
//       setState(() {
//         pickupAddress = '';
//         pickupHouseNumber = '';
//         pickupHouseNumberController.clear();
//         pickupCity = '';
//         pickupPincode = '';
//         pickupPinController.clear();
//         pickupState = '';
//         pickupLatitude = null;
//         pickupLongitude = null;
//       });
//       return;
//     }
//     if (!_requireHouseNumber(result.houseNumber, 'Pickup')) return;
//     setState(() {
//       pickupAddress = result.address;
//       pickupHouseNumber = result.houseNumber;
//       pickupHouseNumberController.text = pickupHouseNumber;
//       pickupCity = result.city;
//       pickupPincode = result.pincode;
//       pickupPinController.text = pickupPincode;
//       pickupState = result.state;
//       pickupLatitude = result.latitude;
//       pickupLongitude = result.longitude;
//     });
//     if (!await _checkNationalPincode(result.pincode)) return;
//     final saved = await context.read<BikescreenProvider>().savePickupLocation(
//       payload: {
//         'name': pickupNameController.text.trim(),
//         'mobile': pickupPhoneController.text.trim(),
//         'service_id': 4,
//         'house_numb': pickupHouseNumberController.text.trim(),
//         'street': result.address,
//         'city': result.city,
//         'district': result.city,
//         'state': result.state,
//         'pin': result.pincode,
//         'country': 'India',
//         'country_cde': 'IN',
//         "flag": "pick",
//         'lat': result.latitude,
//         'lon': result.longitude,
//       },
//     );
//     if (!mounted) return;
//     _showMessage(
//       saved
//           ? 'Pickup location saved successfully'
//           : context.read<BikescreenProvider>().errorMessage ??
//                 'Unable to save pickup location',
//     );
//   }

//   Future<_GeoLocation?> _openPickupSearchDialog() async {
//     final selected = await showDialog<_GeoLocation>(
//       context: context,
//       builder: (_) => _PlaceSearchDialog(
//         title: 'Choose Pickup Location',
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//       ),
//     );
//     if (selected == null || !mounted) return selected;

//     final houseNumber = selected.houseNumber.trim().isNotEmpty
//         ? selected.houseNumber.trim()
//         : _houseNumberFromAddress(selected.address);
//     setState(() {
//       pickupAddress = selected.address;
//       pickupHouseNumber = houseNumber;
//       pickupHouseNumberController.text = houseNumber;
//       pickupCity = selected.city;
//       pickupPincode = selected.pincode;
//       pickupPinController.text = selected.pincode;
//       pickupState = selected.state;
//       pickupLatitude = selected.latitude;
//       pickupLongitude = selected.longitude;
//     });
//     await _openShipmentDetailsIfReady();
//     return selected;
//   }

//   Future<void> _showPickupBottomSheet() async {
//     final pickupCitySheetController = TextEditingController(text: pickupCity);
//     final pickupStateSheetController = TextEditingController(text: pickupState);
//     await showModalBottomSheet<void>(
//       context: context,
//       isScrollControlled: true,
//       backgroundColor: Colors.transparent,
//       builder: (sheetContext) => StatefulBuilder(
//         builder: (context, setSheetState) => SafeArea(
//           child: Container(
//             padding: EdgeInsets.fromLTRB(
//               10,
//               8,
//               10,
//               12 + MediaQuery.viewInsetsOf(context).bottom,
//             ),
//             decoration: const BoxDecoration(
//               color: Colors.white,
//               borderRadius: BorderRadius.vertical(top: Radius.circular(22)),
//             ),
//             child: SingleChildScrollView(
//               child: Column(
//                 mainAxisSize: MainAxisSize.min,
//                 crossAxisAlignment: CrossAxisAlignment.stretch,
//                 children: [
//                   Center(
//                     child: Container(
//                       width: 36,
//                       height: 4,
//                       decoration: BoxDecoration(
//                         color: const Color(0xFFD9DDE5),
//                         borderRadius: BorderRadius.circular(4),
//                       ),
//                     ),
//                   ),
//                   const SizedBox(height: 14),
//                   const Text(
//                     'Pickup details',
//                     style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
//                   ),
//                   const SizedBox(height: 12),
//                   InkWell(
//                     onTap: () async {
//                       final selected = await _openPickupSearchDialog();
//                       if (selected != null) {
//                         pickupCitySheetController.text = pickupCity;
//                         pickupStateSheetController.text = pickupState;
//                         setSheetState(() {});
//                       }
//                     },
//                     borderRadius: BorderRadius.circular(11),
//                     child: Container(
//                       height: 48,
//                       padding: const EdgeInsets.symmetric(horizontal: 12),
//                       decoration: BoxDecoration(
//                         border: Border.all(color: const Color(0xFFE0E2E8)),
//                         borderRadius: BorderRadius.circular(11),
//                       ),
//                       child: Row(
//                         children: [
//                           Expanded(
//                             child: Text(
//                               pickupAddress.isEmpty
//                                   ? 'Search pickup location'
//                                   : pickupAddress,
//                               maxLines: 1,
//                               overflow: TextOverflow.ellipsis,
//                               style: const TextStyle(fontSize: 13),
//                             ),
//                           ),
//                           const Icon(Icons.search, color: Colors.black),
//                         ],
//                       ),
//                     ),
//                   ),
//                   const SizedBox(height: 10),
//                   Row(
//                     children: [
//                       Expanded(
//                         child: _textField(
//                           controller: pickupPinController,
//                           hintText: 'Pickup PIN',
//                           keyboardType: TextInputType.number,
//                           inputFormatters: [
//                             FilteringTextInputFormatter.digitsOnly,
//                           ],
//                           // maxLength: 6,
//                           onChanged: (value) {
//                             pickupPincode = value;
//                             _loadAddressFromPincode(value, pickup: true);
//                           },
//                         ),
//                       ),
//                       const SizedBox(width: 8),
//                       Expanded(
//                         child: _textField(
//                           controller: pickupHouseNumberController,
//                           hintText: 'House No',
//                           onChanged: (value) => pickupHouseNumber = value,
//                         ),
//                       ),
//                     ],
//                   ),
//                   const SizedBox(height: 8),
//                   Row(
//                     children: [
//                       Expanded(
//                         child: _textField(
//                           controller: pickupCitySheetController,
//                           hintText: 'City',
//                           onChanged: (value) => pickupCity = value.trim(),
//                         ),
//                       ),
//                       const SizedBox(width: 8),
//                       Expanded(
//                         child: _textField(
//                           controller: pickupStateSheetController,
//                           hintText: 'State',
//                           onChanged: (value) => pickupState = value.trim(),
//                         ),
//                       ),
//                     ],
//                   ),
//                   const SizedBox(height: 8),
//                   Row(
//                     children: [
//                       Expanded(
//                         child: _textField(
//                           controller: pickupNameController,
//                           hintText: 'Pickup Name',
//                         ),
//                       ),
//                       const SizedBox(width: 8),
//                       Expanded(
//                         child: _textField(
//                           controller: pickupPhoneController,
//                           hintText: 'Pickup Phone',
//                           keyboardType: TextInputType.phone,
//                           inputFormatters: [
//                             FilteringTextInputFormatter.digitsOnly,
//                           ],
//                           // maxLength: 10,
//                         ),
//                       ),
//                     ],
//                   ),
//                   const SizedBox(height: 4),
//                   SizedBox(
//                     height: 45,
//                     child: ElevatedButton(
//                       onPressed: () async {
//                         final saved = await context
//                             .read<BikescreenProvider>()
//                             .savePickupLocation(
//                               payload: {
//                                 'name': pickupNameController.text.trim(),
//                                 'mobile': pickupPhoneController.text.trim(),
//                                 'service_id': 4,
//                                 'house_numb': pickupHouseNumberController.text
//                                     .trim(),
//                                 'street': pickupAddress,
//                                 'city': pickupCity,
//                                 'district': pickupCity,
//                                 'state': pickupState,
//                                 'pin': pickupPinController.text.trim(),
//                                 'country': 'India',
//                                 'country_cde': 'IN',
//                                 'flag': 'pick',
//                                 'lat': pickupLatitude,
//                                 'lon': pickupLongitude,
//                               },
//                             );
//                         if (!mounted) return;
//                         Navigator.pop(sheetContext);
//                         _showMessage(
//                           saved
//                               ? 'Pickup address saved successfully'
//                               : context
//                                         .read<BikescreenProvider>()
//                                         .errorMessage ??
//                                     'Unable to save pickup address',
//                         );
//                       },
//                       style: ElevatedButton.styleFrom(
//                         backgroundColor: Colors.black,
//                         foregroundColor: Colors.white,
//                         shape: RoundedRectangleBorder(
//                           borderRadius: BorderRadius.circular(11),
//                         ),
//                       ),
//                       child: const Text(
//                         'Confirm Pickup & Continue →',
//                         style: TextStyle(fontWeight: FontWeight.bold),
//                       ),
//                     ),
//                   ),
//                 ],
//               ),
//             ),
//           ),
//         ),
//       ),
//     );
//     pickupCitySheetController.dispose();
//     pickupStateSheetController.dispose();
//   }

//   Future<void> _showDropBottomSheet() async {
//     final dropStateSheetController = TextEditingController(text: dropState);
//     await showModalBottomSheet<void>(
//       context: context,
//       isScrollControlled: true,
//       backgroundColor: Colors.transparent,
//       builder: (sheetContext) => StatefulBuilder(
//         builder: (context, setSheetState) => SafeArea(
//           child: Container(
//             padding: EdgeInsets.fromLTRB(
//               10,
//               8,
//               10,
//               12 + MediaQuery.viewInsetsOf(context).bottom,
//             ),
//             decoration: const BoxDecoration(
//               color: Colors.white,
//               borderRadius: BorderRadius.vertical(top: Radius.circular(22)),
//             ),
//             child: SingleChildScrollView(
//               child: Column(
//                 mainAxisSize: MainAxisSize.min,
//                 crossAxisAlignment: CrossAxisAlignment.stretch,
//                 children: [
//                   Center(
//                     child: Container(
//                       width: 36,
//                       height: 4,
//                       decoration: BoxDecoration(
//                         color: const Color(0xFFD9DDE5),
//                         borderRadius: BorderRadius.circular(4),
//                       ),
//                     ),
//                   ),
//                   const SizedBox(height: 14),
//                   const Text(
//                     'Drop details',
//                     style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
//                   ),
//                   const SizedBox(height: 12),
//                   InkWell(
//                     onTap: () async {
//                       await _openDropSearchDialog(validateContact: false);
//                       if (mounted) {
//                         cityController.text = dropCity;
//                         dropStateSheetController.text = dropState;
//                         setSheetState(() {});
//                       }
//                     },
//                     borderRadius: BorderRadius.circular(11),
//                     child: Container(
//                       height: 48,
//                       padding: const EdgeInsets.symmetric(horizontal: 12),
//                       decoration: BoxDecoration(
//                         border: Border.all(color: const Color(0xFFE0E2E8)),
//                         borderRadius: BorderRadius.circular(11),
//                       ),
//                       child: Row(
//                         children: [
//                           Expanded(
//                             child: Text(
//                               dropAddress == 'Tap to add destination' ||
//                                       dropAddress.isEmpty
//                                   ? 'Search drop location'
//                                   : dropAddress,
//                               maxLines: 1,
//                               overflow: TextOverflow.ellipsis,
//                               style: const TextStyle(fontSize: 13),
//                             ),
//                           ),
//                           const Icon(Icons.search, color: Colors.black),
//                         ],
//                       ),
//                     ),
//                   ),
//                   const SizedBox(height: 10),
//                   Row(
//                     children: [
//                       Expanded(
//                         child: _textField(
//                           controller: pinController,
//                           hintText: 'Drop PIN',
//                           keyboardType: TextInputType.number,
//                           inputFormatters: [
//                             FilteringTextInputFormatter.digitsOnly,
//                           ],
//                           maxLength: 6,
//                           onChanged: (value) {
//                             dropPincode = value;
//                             _loadAddressFromPincode(value, pickup: false);
//                           },
//                         ),
//                       ),
//                       const SizedBox(width: 8),
//                       Expanded(
//                         child: _textField(
//                           controller: houseNumberController,
//                           hintText: 'Drop House No',
//                           onChanged: (value) => dropHouseNumber = value,
//                         ),
//                       ),
//                     ],
//                   ),
//                   const SizedBox(height: 8),
//                   Row(
//                     children: [
//                       Expanded(
//                         child: _textField(
//                           controller: cityController,
//                           hintText: 'Drop city',
//                           onChanged: (value) => dropCity = value,
//                         ),
//                       ),
//                       const SizedBox(width: 8),
//                       Expanded(
//                         child: _textField(
//                           controller: dropStateSheetController,
//                           hintText: 'Drop state',
//                           onChanged: (value) => dropState = value,
//                         ),
//                       ),
//                     ],
//                   ),
//                   const SizedBox(height: 8),
//                   Row(
//                     children: [
//                       Expanded(
//                         child: _textField(
//                           controller: receiverNameController,
//                           hintText: 'Drop name',
//                         ),
//                       ),
//                       const SizedBox(width: 8),
//                       Expanded(
//                         child: _textField(
//                           controller: mobileController,
//                           hintText: 'Drop phone',
//                           keyboardType: TextInputType.phone,
//                           inputFormatters: [
//                             FilteringTextInputFormatter.digitsOnly,
//                           ],
//                           maxLength: 10,
//                         ),
//                       ),
//                     ],
//                   ),
//                   const SizedBox(height: 4),
//                   SizedBox(
//                     height: 45,
//                     child: ElevatedButton(
//                       onPressed: () async {
//                         final saved = await context
//                             .read<BikescreenProvider>()
//                             .saveDropLocation(
//                               payload: {
//                                 'name': receiverNameController.text.trim(),
//                                 'mobile': mobileController.text.trim(),
//                                 'service_id': 4,
//                                 'house_numb': houseNumberController.text.trim(),
//                                 'street': dropAddress,
//                                 'city': dropCity,
//                                 'district': dropCity,
//                                 'state': dropState,
//                                 'pin': pinController.text.trim(),
//                                 'country': 'India',
//                                 'country_cde': 'IN',
//                                 'flag': 'drop',
//                                 'lat': dropLatitude,
//                                 'lon': dropLongitude,
//                               },
//                             );
//                         if (!mounted) return;
//                         Navigator.pop(sheetContext);
//                         _showMessage(
//                           saved
//                               ? 'Drop address saved successfully'
//                               : context
//                                         .read<BikescreenProvider>()
//                                         .errorMessage ??
//                                     'Unable to save drop address',
//                         );
//                       },
//                       style: ElevatedButton.styleFrom(
//                         backgroundColor: Colors.black,
//                         foregroundColor: Colors.white,
//                         shape: RoundedRectangleBorder(
//                           borderRadius: BorderRadius.circular(11),
//                         ),
//                       ),
//                       child: const Text(
//                         'Confirm Drop & Continue →',
//                         style: TextStyle(fontWeight: FontWeight.bold),
//                       ),
//                     ),
//                   ),
//                 ],
//               ),
//             ),
//           ),
//         ),
//       ),
//     );
//     dropStateSheetController.dispose();
//   }

//   Future<void> _openSavedLocations() async {
//     final provider = context.read<BikescreenProvider>();
//     await provider.loadLocations(serviceId: 4);
//     if (!mounted) return;
//     if (provider.errorMessage != null && provider.locations.isEmpty) {
//       _showMessage(provider.errorMessage!);
//       return;
//     }
//     final pickupLocations = provider.locations
//         .where((location) => location.flag.trim().toLowerCase() == 'pick')
//         .toList();
//     if (pickupLocations.isEmpty) {
//       _showMessage('No saved pickup addresses found');
//       return;
//     }
//     final selected = await showDialog<SavedLocation>(
//       context: context,
//       builder: (_) => _SavedLocationDialog(
//         title: 'Select Pickup Location',
//         locations: pickupLocations,
//       ),
//     );
//     if (selected == null || !mounted) return;
//     final selectedHouseNumber = selected.houseNumber.trim().isNotEmpty
//         ? selected.houseNumber.trim()
//         : _houseNumberFromAddress(selected.address);
//     setState(() {
//       pickupNameController.text = selected.name;
//       pickupPhoneController.text = selected.mobile;
//       pickupAddress = selected.address;
//       pickupHouseNumber = selectedHouseNumber;
//       pickupHouseNumberController.text = pickupHouseNumber;
//       pickupCity = selected.city;
//       pickupPincode = selected.pincode;
//       pickupPinController.text = pickupPincode;
//       pickupState = selected.state;
//       pickupLatitude = selected.latitude;
//       pickupLongitude = selected.longitude;
//     });
//     if (!await _checkNationalPincode(selected.pincode)) return;
//     final saved = await context.read<BikescreenProvider>().savePickupLocation(
//       payload: {
//         'name': pickupNameController.text.trim(),
//         'mobile': pickupPhoneController.text.trim(),
//         'service_id': 4,
//         'house_numb': pickupHouseNumberController.text.trim(),
//         'street': selected.address,
//         'city': selected.city,
//         'district': selected.city,
//         'state': selected.state,
//         'pin': selected.pincode,
//         'country': 'India',
//         'country_cde': 'IN',
//         "flag": "pick",
//         'lat': selected.latitude,
//         'lon': selected.longitude,
//         'flag': 'pickup',
//       },
//     );
//     if (!mounted) return;
//     _showMessage(
//       saved
//           ? 'Pickup address saved successfully'
//           : context.read<BikescreenProvider>().errorMessage ??
//                 'Unable to save pickup address',
//     );
//   }

//   Future<void> _openSavedDropLocations() async {
//     if (!_validateDropContact()) return;
//     final provider = context.read<BikescreenProvider>();
//     await provider.loadLocations(serviceId: 4);
//     if (!mounted) return;
//     if (provider.errorMessage != null && provider.locations.isEmpty) {
//       _showMessage(provider.errorMessage!);
//       return;
//     }
//     final dropLocations = provider.locations
//         .where((location) => location.flag.trim().toLowerCase() == 'drop')
//         .toList();
//     if (dropLocations.isEmpty) {
//       _showMessage('No saved drop addresses found');
//       return;
//     }
//     final selected = await showDialog<SavedLocation>(
//       context: context,
//       builder: (_) => _SavedLocationDialog(
//         title: 'Select Drop Location',
//         locations: dropLocations,
//       ),
//     );
//     if (selected == null || !mounted) return;
//     final selectedHouseNumber = selected.houseNumber.trim().isNotEmpty
//         ? selected.houseNumber.trim()
//         : _houseNumberFromAddress(selected.address);
//     if (!_requireHouseNumber(selectedHouseNumber, 'Drop')) return;
//     setState(() {
//       receiverNameController.text = selected.name;
//       mobileController.text = selected.mobile;
//       dropAddress = selected.address;
//       dropHouseNumber = selectedHouseNumber;
//       houseNumberController.text = selectedHouseNumber;
//       dropCity = selected.city;
//       dropPincode = selected.pincode;
//       pinController.text = dropPincode;
//       dropState = selected.state;
//       dropLatitude = selected.latitude;
//       dropLongitude = selected.longitude;
//       addressController.text = dropAddress;
//       cityController.text = dropCity;
//     });
//     if (!await _checkNationalPincode(selected.pincode)) return;
//     if (await _rejectUnserviceableKolkataRoute()) return;
//     final saved = await context.read<BikescreenProvider>().saveDropLocation(
//       payload: {
//         'name': receiverNameController.text.trim(),
//         'mobile': mobileController.text.trim(),
//         'service_id': 4,
//         'house_numb': houseNumberController.text.trim(),
//         'street': selected.address,
//         'city': selected.city,
//         'district': selected.city,
//         'state': selected.state,
//         'pin': selected.pincode,
//         'country': 'India',
//         'country_cde': 'IN',
//         'lat': selected.latitude,
//         'lon': selected.longitude,
//         'flag': 'drop',
//       },
//     );
//     if (!mounted) return;
//     _showMessage(
//       saved
//           ? 'Drop address saved successfully'
//           : context.read<BikescreenProvider>().errorMessage ??
//                 'Unable to save drop address',
//     );
//     if (saved) await _openPackageSelection();
//   }

//   // ==================== Drop Location ====================

//   Future<void> _openDropSearchDialog({bool validateContact = true}) async {
//     if (validateContact && !_validateDropContact()) return;
//     if (placesKey.isEmpty) {
//       _showMessage('Google Places API key is not configured');
//       return;
//     }
//     final selected = await showDialog<_GeoLocation>(
//       context: context,
//       builder: (_) => _PlaceSearchDialog(
//         title: 'Choose Drop Location',
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//       ),
//     );
//     if (selected == null || !mounted) return;
//     final selectedHouseNumber = selected.houseNumber.trim().isNotEmpty
//         ? selected.houseNumber.trim()
//         : _houseNumberFromAddress(selected.address);
//     setState(() {
//       dropAddress = selected.address;
//       dropHouseNumber = selectedHouseNumber;
//       houseNumberController.text = selectedHouseNumber;
//       dropCity = selected.city;
//       dropPincode = selected.pincode;
//       dropState = selected.state;
//       dropLatitude = selected.latitude;
//       dropLongitude = selected.longitude;
//       addressController.text = dropAddress;
//       cityController.text = dropCity;
//       pinController.text = dropPincode;
//     });
//     if (!await _checkNationalPincode(selected.pincode)) return;
//     if (await _rejectUnserviceableKolkataRoute()) return;
//     final saved = await context.read<BikescreenProvider>().saveDropLocation(
//       payload: {
//         'name': receiverNameController.text.trim(),
//         'mobile': mobileController.text.trim(),
//         'service_id': 4,
//         'house_numb': houseNumberController.text.trim(),
//         'street': selected.address,
//         'city': selected.city,
//         'district': selected.city,
//         'state': selected.state,
//         'pin': selected.pincode,
//         'country': 'India',
//         'country_cde': 'IN',
//         'lat': selected.latitude,
//         'lon': selected.longitude,
//         'flag': 'drop',
//       },
//     );
//     if (!mounted) return;
//     _showMessage(
//       saved
//           ? 'Drop address saved successfully'
//           : context.read<BikescreenProvider>().errorMessage ??
//                 'Unable to save drop address',
//     );
//   }

//   void _dropLocationAction() {
//     if (dropAddress == 'Tap to add destination') {
//       _openDropSearchDialog();
//     } else {
//       _editDrop();
//     }
//   }

//   Future<void> _editDrop() async {
//     // if (!RegExp(r'^\d{6}$').hasMatch(pinController.text.trim())) {
//     //   _showMessage('Please enter a valid drop PIN first');
//     //   return;
//     // }
//     if (!_validateDropContact()) return;
//     if (placesKey.isEmpty) {
//       _showMessage('Google Places API key is not configured');
//       return;
//     }
//     final selected = await showDialog<_GeoLocation>(
//       context: context,
//       builder: (_) => _PickupEditDialog(
//         title: 'Edit Drop Location',
//         initialAddress: dropAddress,
//         initialHouseNumber: dropHouseNumber,
//         initialCity: dropCity,
//         initialPincode: dropPincode,
//         initialState: dropState,
//         initialLatitude: dropLatitude,
//         initialLongitude: dropLongitude,
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//         getPincodeLocation: _lookupPincodeLocation,
//         nameController: receiverNameController,
//         phoneController: mobileController,
//       ),
//     );
//     if (selected == null || !mounted) return;
//     if (selected.clear) {
//       setState(() {
//         dropAddress = 'Tap to add destination';
//         dropHouseNumber = '';
//         houseNumberController.clear();
//         dropCity = '';
//         dropPincode = '';
//         pinController.clear();
//         dropState = '';
//         dropLatitude = null;
//         dropLongitude = null;
//         addressController.clear();
//         cityController.clear();
//       });
//       return;
//     }
//     final selectedHouseNumber = selected.houseNumber.trim().isNotEmpty
//         ? selected.houseNumber.trim()
//         : _houseNumberFromAddress(selected.address);
//     if (!_requireHouseNumber(selectedHouseNumber, 'Drop')) return;
//     setState(() {
//       dropAddress = selected.address;
//       dropHouseNumber = selectedHouseNumber;
//       houseNumberController.text = dropHouseNumber;
//       dropCity = selected.city;
//       dropPincode = selected.pincode;
//       dropState = selected.state;
//       dropLatitude = selected.latitude;
//       dropLongitude = selected.longitude;
//       addressController.text = dropAddress;
//       cityController.text = dropCity;
//       pinController.text = dropPincode;
//     });
//     if (!await _checkNationalPincode(selected.pincode)) return;
//     if (await _rejectUnserviceableKolkataRoute()) return;
//     final saved = await context.read<BikescreenProvider>().saveDropLocation(
//       payload: {
//         'name': receiverNameController.text.trim(),
//         'mobile': mobileController.text.trim(),
//         'service_id': 4,
//         'house_numb': houseNumberController.text.trim(),
//         'street': selected.address,
//         'city': selected.city,
//         'district': selected.city,
//         'state': selected.state,
//         'pin': selected.pincode,
//         'country': 'India',
//         'country_cde': 'IN',
//         'lat': selected.latitude,
//         'lon': selected.longitude,
//         'flag': 'drop',
//       },
//     );
//     if (!mounted) return;
//     _showMessage(
//       saved
//           ? 'Drop location saved successfully'
//           : context.read<BikescreenProvider>().errorMessage ??
//                 'Unable to save drop location',
//     );
//   }

//   // ==================== Helper Methods ====================

//   void _showMessage(String message) {
//     ScaffoldMessenger.of(
//       context,
//     ).showSnackBar(SnackBar(content: Text(message)));
//   }

//   bool _validateDropContact() {
//     final name = receiverNameController.text.trim();
//     final phone = mobileController.text.trim();
//     // if (name.isEmpty) {
//     //   _showMessage('Please enter drop name first');
//     //   return false;
//     // }
//     // if (phone.length != 10) {
//     //   _showMessage('Please enter a valid 10-digit drop phone number first');
//     //   return false;
//     // }
//     return true;
//   }

//   bool _requireHouseNumber(String value, String locationLabel) {
//     // if (value.trim().isEmpty) {
//     //   _showMessage('Please enter $locationLabel house number before saving');
//     //   return false;
//     // }
//     return true;
//   }

//   void _onPiecesChanged(String value) {
//     if (selectedPackageType != 'Non-document') return;
//     final count = int.tryParse(value) ?? 0;
//     setState(() {
//       _syncPackageBoxes(count);
//     });
//   }

//   void _syncPackageBoxes(int count) {
//     final safeCount = count < 0 ? 0 : count;
//     while (packageBoxes.length < safeCount) {
//       packageBoxes.add(PackageBox());
//     }
//     while (packageBoxes.length > safeCount) {
//       packageBoxes.last.dispose();
//       packageBoxes.removeLast();
//     }
//   }

//   // ==================== Widget Builders ====================

//   Widget _label(String text) {
//     return Padding(
//       padding: const EdgeInsets.only(left: 20, top: 7, bottom: 3),
//       child: Text(
//         text,
//         style: const TextStyle(
//           color: Color(0xFF536078),
//           fontSize: 12,
//           fontWeight: FontWeight.w600,
//           letterSpacing: 0.8,
//         ),
//       ),
//     );
//   }

//   Widget _textField({
//     required TextEditingController controller,
//     required String hintText,
//     TextInputType? keyboardType,
//     ValueChanged<String>? onChanged,
//     ValueChanged<String>? onSubmitted,
//     String? errorText,
//     bool readOnly = false,
//     List<TextInputFormatter>? inputFormatters,
//     int? maxLength,
//   }) {
//     return TextField(
//       controller: controller,
//       readOnly: readOnly,
//       keyboardType: keyboardType,
//       onChanged: onChanged,
//       onSubmitted: onSubmitted,
//       inputFormatters: inputFormatters,
//       maxLength: maxLength,
//       style: const TextStyle(color: Color(0xFF536078), fontSize: 16),
//       decoration: InputDecoration(
//         hintText: hintText,
//         hintStyle: const TextStyle(color: Color(0xFF536078), fontSize: 16),
//         filled: true,
//         fillColor: Colors.white,
//         errorText: errorText,
//         contentPadding: const EdgeInsets.symmetric(
//           horizontal: 16,
//           vertical: 10,
//         ),
//         enabledBorder: OutlineInputBorder(
//           borderRadius: BorderRadius.circular(15),
//           borderSide: const BorderSide(color: Color(0xFFE1E1E6)),
//         ),
//         focusedBorder: OutlineInputBorder(
//           borderRadius: BorderRadius.circular(15),
//           borderSide: const BorderSide(color: Color(0xFF17249B), width: 1.5),
//         ),
//       ),
//     );
//   }

//   Widget _locationCard() {
//     return Column(
//       children: [
//         _nationalLocationCard(pickup: true),
//         const SizedBox(height: 8),
//         _nationalLocationCard(pickup: false),
//       ],
//     );
//   }

//   Widget _nationalLocationCard({required bool pickup}) {
//     const showInlineLocationFields = false;
//     return Container(
//       padding: const EdgeInsets.fromLTRB(6, 6, 6, 4),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(17),
//         boxShadow: const [
//           BoxShadow(color: Colors.black12, blurRadius: 8, offset: Offset(0, 3)),
//         ],
//       ),
//       child: Column(
//         children: [
//           _nationalLocationHeader(pickup: pickup),
//           if (showInlineLocationFields) ...[
//             const SizedBox(height: 4),
//             _pincodeRow(pickup: false),
//             const SizedBox(height: 4),
//             _contactRow(
//               nameController: receiverNameController,
//               phoneController: mobileController,
//               nameLabel: 'DROP NAME',
//               phoneLabel: 'DROP PHONE',
//               nameHint: 'Drop name',
//               phoneHint: 'Drop phone',
//             ),
//           ],
//           const SizedBox(height: 4),
//           _locationRow(
//             pickup ? 'PICKUP' : 'DROP',
//             pickup ? pickupAddress : dropAddress,
//             pickup ? pickupCity : dropCity,
//             pickup ? pickupPincode : dropPincode,
//             pickup,
//             pickup
//                 ? () => _showPickupBottomSheet()
//                 : () => _showDropBottomSheet(),
//             onEdit: pickup
//                 ? () => _showPickupBottomSheet()
//                 : () => _showDropBottomSheet(),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _pincodeRow({required bool pickup}) {
//     final controller = pickup ? pickupPinController : pinController;
//     return Row(
//       crossAxisAlignment: CrossAxisAlignment.start,
//       children: [
//         Expanded(
//           child: Column(
//             crossAxisAlignment: CrossAxisAlignment.start,
//             children: [
//               _label(pickup ? 'PICKUP PIN' : 'DROP PIN'),
//               _textField(
//                 controller: controller,
//                 hintText: pickup ? 'Pickup PIN' : 'Drop PIN',
//                 keyboardType: TextInputType.number,
//                 inputFormatters: [FilteringTextInputFormatter.digitsOnly],
//                 maxLength: 6,
//                 onChanged: (value) =>
//                     _loadAddressFromPincode(value, pickup: pickup),
//                 onSubmitted: (value) =>
//                     _loadAddressFromPincode(value, pickup: pickup),
//                 errorText: pickup ? pickupPincodeError : dropPincodeError,
//               ),
//             ],
//           ),
//         ),
//       ],
//     );
//   }

//   Widget _nationalLocationHeader({required bool pickup}) {
//     final accent = pickup ? const Color(0xFFFFB800) : const Color(0xFF5EA8FF);
//     return Container(
//       height: 36,
//       padding: const EdgeInsets.symmetric(horizontal: 10),
//       decoration: BoxDecoration(
//         color: pickup ? const Color(0xFF121214) : const Color(0xFF1E2B43),
//         borderRadius: BorderRadius.circular(10),
//       ),
//       child: Row(
//         children: [
//           CircleAvatar(
//             radius: 10,
//             backgroundColor: accent,
//             child: Text(
//               pickup ? 'P' : 'D',
//               style: const TextStyle(
//                 color: Colors.black,
//                 fontSize: 11,
//                 fontWeight: FontWeight.bold,
//               ),
//             ),
//           ),
//           const SizedBox(width: 8),
//           Text(
//             pickup ? 'PICKUP' : 'DROP',
//             style: const TextStyle(
//               color: Colors.white,
//               fontSize: 12,
//               fontWeight: FontWeight.bold,
//             ),
//           ),
//           const Spacer(),
//           TextButton.icon(
//             onPressed: pickup ? _openSavedLocations : _openSavedDropLocations,

//             // onPressed: pickup ? _showPickupBottomSheet : _showDropBottomSheet,
//             icon: const Icon(Icons.folder, size: 22),
//             label: const Text('SAVED ADDRESS'),
//             style: TextButton.styleFrom(
//               foregroundColor: accent,
//               padding: const EdgeInsets.symmetric(horizontal: 8),
//               minimumSize: Size.zero,
//               tapTargetSize: MaterialTapTargetSize.shrinkWrap,
//               textStyle: const TextStyle(
//                 fontSize: 10,
//                 fontWeight: FontWeight.bold,
//               ),
//               side: BorderSide(color: accent.withOpacity(.5)),
//               shape: RoundedRectangleBorder(
//                 borderRadius: BorderRadius.circular(8),
//               ),
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   /*
//   Widget _locationCard() {
//     return Container(
//       padding: const EdgeInsets.fromLTRB(5, 10, 16, 10),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(17),
//         boxShadow: const [
//           BoxShadow(
//             color: Color(0x18000000),
//             blurRadius: 9,
//             offset: Offset(0, 3),
//           ),
//         ],
//       ),
//       child: Column(
//         children: [
//           // InkWell(
//           //   onTap: _openSavedLocations,
//           //   borderRadius: BorderRadius.circular(12),
//           //   child: Container(
//           //     height: 49,
//           //     padding: const EdgeInsets.symmetric(horizontal: 14),
//           //     decoration: BoxDecoration(
//           //       color: const Color(0xFFF8F8FC),
//           //       borderRadius: BorderRadius.circular(12),
//           //       border: Border.all(color: const Color(0xFFE1E1E6)),
//           //     ),
//           //     child: const Row(
//           //       children: [
//           //         Icon(Icons.search, color: Color(0xFF667085), size: 23),
//           //         SizedBox(width: 12),
//           //         Expanded(
//           //           child: Text(
//           //             'Search saved pickup location',
//           //             style: TextStyle(color: Color(0xFF667085), fontSize: 14),
//           //           ),
//           //         ),
//           //         Icon(Icons.keyboard_arrow_down, color: Color(0xFF667085)),
//           //       ],
//           //     ),
//           //   ),
//           // ),
//           const SizedBox(height: 5),
//           _contactRow(
//             nameController: pickupNameController,
//             phoneController: pickupPhoneController,
//             nameLabel: 'PICKUP NAME',
//             phoneLabel: 'PICKUP PHONE',
//             nameHint: 'Pickup name',
//             phoneHint: 'Pickup phone',
//           ),
//           const SizedBox(height: 10),
//           _locationRow(
//             'PICKUP',
//             pickupAddress,
//             pickupCity,
//             pickupPincode,
//             true,
//             _editPickup,
//           ),
//           const Padding(
//             padding: EdgeInsets.only(left: 6),
//             child: Divider(height: 20),
//           ),
//           // InkWell(
//           //   onTap: _openSavedDropLocations,
//           //   borderRadius: BorderRadius.circular(12),
//           //   child: Container(
//           //     height: 49,
//           //     padding: const EdgeInsets.symmetric(horizontal: 14),
//           //     decoration: BoxDecoration(
//           //       color: const Color(0xFFF8F8FC),
//           //       borderRadius: BorderRadius.circular(12),
//           //       border: Border.all(color: const Color(0xFFE1E1E6)),
//           //     ),
//           //     child: const Row(
//           //       children: [
//           //         Icon(Icons.search, color: Color(0xFF667085), size: 23),
//           //         SizedBox(width: 12),
//           //         Expanded(
//           //           child: Text(
//           //             'Search saved drop location',
//           //             style: TextStyle(color: Color(0xFF667085), fontSize: 14),
//           //           ),
//           //         ),
//           //         Icon(Icons.keyboard_arrow_down, color: Color(0xFF667085)),
//           //       ],
//           //     ),
//           //   ),
//           // ),
//           const SizedBox(height: 12),
//           _contactRow(
//             nameController: receiverNameController,
//             phoneController: mobileController,
//             nameLabel: 'DROP NAME',
//             phoneLabel: 'DROP PHONE',
//             nameHint: 'Drop name',
//             phoneHint: 'Drop phone',
//           ),
//           const SizedBox(height: 10),
//           _locationRow(
//             'DROP',
//             dropAddress,
//             dropCity,
//             dropPincode,
//             false,
//             _dropLocationAction,
//           ),
//         ],
//       ),
//     );
//   }

//   */

//   Widget _contactRow({
//     required TextEditingController nameController,
//     required TextEditingController phoneController,
//     required String nameLabel,
//     required String phoneLabel,
//     required String nameHint,
//     required String phoneHint,
//   }) {
//     return Padding(
//       padding: const EdgeInsets.only(top: 2),
//       child: Row(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Expanded(
//             child: Column(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 _label(nameLabel),
//                 _textField(controller: nameController, hintText: nameHint),
//               ],
//             ),
//           ),
//           const SizedBox(width: 6),
//           Expanded(
//             child: Column(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 _label(phoneLabel),
//                 _textField(
//                   controller: phoneController,
//                   hintText: phoneHint,
//                   keyboardType: TextInputType.phone,
//                   inputFormatters: [FilteringTextInputFormatter.digitsOnly],
//                   maxLength: 10,
//                 ),
//               ],
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _locationRow(
//     String label,
//     String address,
//     String city,
//     String pincode,
//     bool pickup,
//     VoidCallback onTap, {
//     VoidCallback? onEdit,
//   }) {
//     final editAction = onEdit ?? onTap;
//     return InkWell(
//       onTap: onTap,
//       borderRadius: BorderRadius.circular(8),
//       child: Row(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Padding(
//             padding: const EdgeInsets.only(top: 1),
//             child: GestureDetector(
//               onTap: () => _pickLocationFromMap(pickup: pickup),
//               child: Column(
//                 children: [
//                   Icon(
//                     Icons.map_outlined,
//                     size: 22,
//                     color: pickup ? const Color(0xFFFFB800) : Colors.black,
//                   ),
//                   if (pickup)
//                     Container(
//                       width: 2,
//                       height: 26,
//                       color: const Color(0xFFD9DCE5),
//                     ),
//                 ],
//               ),
//             ),
//           ),
//           const SizedBox(width: 14),
//           Expanded(
//             child: GestureDetector(
//               behavior: HitTestBehavior.opaque,
//               onTap: onTap,
//               child: Column(
//                 crossAxisAlignment: CrossAxisAlignment.start,
//                 children: [
//                   Text(
//                     label,
//                     style: const TextStyle(
//                       color: Color(0xFF8A8F9C),
//                       fontSize: 11,
//                       letterSpacing: .8,
//                     ),
//                   ),
//                   const SizedBox(height: 4),
//                   Text(
//                     address,
//                     maxLines: 2,
//                     overflow: TextOverflow.ellipsis,
//                     style: TextStyle(
//                       fontSize: 15,
//                       fontWeight: pickup ? FontWeight.w700 : FontWeight.normal,
//                       color: pickup ? Colors.black : const Color(0xFF8A8F9C),
//                     ),
//                   ),
//                   if (city.isNotEmpty) ...[
//                     const SizedBox(height: 2),
//                     Text(
//                       city,
//                       style: const TextStyle(
//                         color: Color(0xFF8A8F9C),
//                         fontSize: 13,
//                       ),
//                     ),
//                   ],
//                   if (pincode.isNotEmpty) ...[
//                     const SizedBox(height: 2),
//                     Text(
//                       'PIN: $pincode',
//                       style: const TextStyle(
//                         color: Color(0xFF8A8F9C),
//                         fontSize: 13,
//                       ),
//                     ),
//                   ],
//                 ],
//               ),
//             ),
//           ),
//           TextButton.icon(
//             onPressed: editAction,
//             icon: const Icon(
//               Icons.edit_outlined,
//               size: 16,
//               color: Colors.black,
//             ),
//             label: const Text(
//               'Edit',
//               style: TextStyle(
//                 color: Colors.black,
//                 fontWeight: FontWeight.bold,
//                 fontSize: 15,
//               ),
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _packageTypeCard({
//     required String title,
//     required IconData icon,
//     required String packageType,
//   }) {
//     final isSelected = selectedPackageType == packageType;
//     return GestureDetector(
//       onTap: () {
//         setState(() {
//           selectedPackageType = packageType;
//           if (packageType == 'Non-document') {
//             _syncPackageBoxes(int.tryParse(piecesController.text) ?? 1);
//           } else {
//             for (final box in packageBoxes) {
//               box.dispose();
//             }
//             packageBoxes.clear();
//           }
//         });
//       },
//       child: AnimatedContainer(
//         duration: const Duration(milliseconds: 200),
//         height: 68,
//         decoration: BoxDecoration(
//           color: isSelected ? const Color(0xFFEFF8FF) : Colors.white,
//           borderRadius: BorderRadius.circular(15),
//           border: Border.all(
//             color: isSelected ? const Color(0xFF00A6A6) : Colors.transparent,
//             width: 2,
//           ),
//           boxShadow: const [
//             BoxShadow(
//               color: Colors.black12,
//               blurRadius: 5,
//               offset: Offset(0, 2),
//             ),
//           ],
//         ),
//         child: Column(
//           mainAxisAlignment: MainAxisAlignment.center,
//           children: [
//             Icon(
//               icon,
//               color: isSelected ? const Color(0xFF008C8C) : Colors.brown,
//               size: 25,
//             ),
//             const SizedBox(height: 3),
//             Text(
//               title,
//               style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold),
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _packageSizeChip(String size) {
//     final isSelected = selectedPackageSize == size;
//     return GestureDetector(
//       onTap: () {
//         setState(() {
//           selectedPackageSize = size;
//           if (size == '0 - 500g') {
//             approximateWeightController.text = '0.5';
//           } else if (size == '500g - 1kg') {
//             approximateWeightController.text = '1';
//           } else {
//             approximateWeightController.clear();
//           }
//         });
//       },
//       child: Container(
//         padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
//         decoration: BoxDecoration(
//           color: isSelected ? const Color(0xFFF2FFFF) : const Color(0xFFF7F7F7),
//           borderRadius: BorderRadius.circular(9),
//           border: Border.all(
//             color: isSelected
//                 ? const Color(0xFF009B9B)
//                 : const Color(0xFFD0D0D0),
//           ),
//         ),
//         child: Text(
//           size,
//           style: TextStyle(
//             color: isSelected ? const Color(0xFF008C8C) : Colors.black,
//             fontSize: 12,
//             fontWeight: FontWeight.w500,
//           ),
//         ),
//       ),
//     );
//   }

//   Widget _packageBoxesWidget() {
//     final totalWeight = packageBoxes.fold<double>(
//       0,
//       (total, box) => total + box.volumetricWeight,
//     );
//     return Container(
//       padding: const EdgeInsets.all(10),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(15),
//         border: Border.all(color: const Color(0xFFE1E1E6)),
//       ),
//       child: Column(
//         children: [
//           ...List.generate(
//             packageBoxes.length,
//             (index) => _boxCard(box: packageBoxes[index], index: index),
//           ),
//           const SizedBox(height: 10),
//           Container(
//             width: double.infinity,
//             padding: const EdgeInsets.symmetric(vertical: 12),
//             decoration: BoxDecoration(
//               color: const Color(0xFFE7F4FF),
//               borderRadius: BorderRadius.circular(8),
//             ),
//             child: Text(
//               'Total Volumetric Weight: ${totalWeight.toStringAsFixed(2)} kg',
//               textAlign: TextAlign.center,
//               style: const TextStyle(fontWeight: FontWeight.bold),
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _boxCard({required PackageBox box, required int index}) {
//     return Container(
//       margin: const EdgeInsets.only(bottom: 8),
//       padding: const EdgeInsets.all(8),
//       decoration: BoxDecoration(
//         color: const Color(0xFFF8F9FA),
//         borderRadius: BorderRadius.circular(9),
//         border: Border.all(color: const Color(0xFFD9D9D9)),
//       ),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Row(
//             mainAxisAlignment: MainAxisAlignment.spaceBetween,
//             children: [
//               Text(
//                 'Box ${index + 1}',
//                 style: const TextStyle(
//                   color: Color(0xFF536078),
//                   fontSize: 14,
//                   fontWeight: FontWeight.w500,
//                 ),
//               ),
//               if (packageBoxes.length > 1)
//                 GestureDetector(
//                   onTap: () {
//                     setState(() {
//                       box.dispose();
//                       packageBoxes.removeAt(index);
//                       piecesController.text = packageBoxes.length.toString();
//                       _packageBoxesVersion.value++;
//                     });
//                   },
//                   child: const CircleAvatar(
//                     radius: 12,
//                     backgroundColor: Colors.redAccent,
//                     child: Icon(Icons.close, color: Colors.white, size: 15),
//                   ),
//                 ),
//             ],
//           ),
//           const SizedBox(height: 8),
//           Column(
//             children: [
//               _dimensionField(
//                 controller: box.lengthController,
//                 hintText: 'Length (cm)',
//               ),
//               const SizedBox(height: 8),
//               _dimensionField(
//                 controller: box.breadthController,
//                 hintText: 'Breadth (cm)',
//               ),
//               const SizedBox(height: 8),
//               _dimensionField(
//                 controller: box.heightController,
//                 hintText: 'Height (cm)',
//               ),
//             ],
//           ),
//           const SizedBox(height: 6),
//           Text(
//             'Volumetric Weight: ${box.volumetricWeight.toStringAsFixed(2)} kg',
//             style: const TextStyle(
//               color: Color(0xFF536078),
//               fontSize: 12,
//               fontWeight: FontWeight.bold,
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _dimensionField({
//     required TextEditingController controller,
//     required String hintText,
//   }) {
//     return TextField(
//       controller: controller,
//       keyboardType: TextInputType.number,
//       onChanged: (_) {
//         setState(() {});
//         _packageBoxesVersion.value++;
//       },
//       decoration: InputDecoration(
//         hintText: hintText,
//         hintStyle: const TextStyle(color: Color(0xFF536078), fontSize: 13),
//         filled: true,
//         fillColor: Colors.white,
//         contentPadding: const EdgeInsets.symmetric(
//           horizontal: 10,
//           vertical: 12,
//         ),
//         enabledBorder: OutlineInputBorder(
//           borderRadius: BorderRadius.circular(5),
//           borderSide: const BorderSide(color: Color(0xFFD6D6D6)),
//         ),
//         focusedBorder: OutlineInputBorder(
//           borderRadius: BorderRadius.circular(5),
//           borderSide: const BorderSide(color: Color(0xFF00A6A6)),
//         ),
//       ),
//     );
//   }

//   bool _isKolkataLocation(String city, String address) {
//     final value = '$city $address'.toLowerCase();
//     return value.contains('kolkata') || value.contains('calcutta');
//   }

//   Future<void> _showUnserviceableRouteAlert() async {
//     await showDialog<void>(
//       context: context,
//       builder: (dialogContext) => AlertDialog(
//         title: const Text('Service unavailable'),
//         content: const Text('This area is not serviceable for this time'),
//         actions: [
//           TextButton(
//             onPressed: () => Navigator.pop(dialogContext),
//             child: const Text('OK'),
//           ),
//         ],
//       ),
//     );
//     if (!mounted) return;
//     setState(() {
//       pickupAddress = 'Tap to add pickup location';
//       pickupCity = '';
//       pickupPincode = '';
//       pickupState = '';
//       pickupLatitude = null;
//       pickupLongitude = null;
//       pickupPinController.clear();
//       dropAddress = 'Tap to add destination';
//       dropCity = '';
//       dropPincode = '';
//       dropState = '';
//       dropLatitude = null;
//       dropLongitude = null;
//       pinController.clear();
//       addressController.clear();
//       cityController.clear();
//     });
//   }

//   Future<bool> _rejectUnserviceableKolkataRoute() async {
//     if (!_isKolkataLocation(pickupCity, pickupAddress) ||
//         !_isKolkataLocation(dropCity, dropAddress)) {
//       return false;
//     }
//     await _showUnserviceableRouteAlert();
//     return true;
//   }

//   Future<bool> _checkNationalPincode(
//     String pincode, {
//     bool showSuccess = false,
//   }) async {
//     final value = pincode.trim();
//     if (!RegExp(r'^\d{6}$').hasMatch(value)) {
//       _showMessage('Please enter a valid 6-digit pincode');
//       return false;
//     }
//     final provider = context.read<NationalProvider>();
//     final serviceable = await provider.checkPincode(value);
//     if (!mounted) return false;
//     if (!serviceable) {
//       _showMessage(
//         provider.errorMessage ??
//             provider.result?.message ??
//             'Sorry, this pincode is not serviceable.',
//       );
//       return false;
//     }
//     if (showSuccess) _showMessage('Pincode is serviceable');
//     return true;
//   }

//   Future<void> _reviewAndConfirm() async {
//     FocusScope.of(context).unfocus();
//     if (selectedPackageType == 'Non-document') {
//       if (packageBoxes.isEmpty) {
//         _showMessage('Please add at least one package box');
//         return;
//       }
//       for (var index = 0; index < packageBoxes.length; index++) {
//         final box = packageBoxes[index];
//         final length = double.tryParse(box.lengthController.text.trim()) ?? 0;
//         final breadth =
//             double.tryParse(box.breadthController.text.trim()) ?? 0;
//         final height = double.tryParse(box.heightController.text.trim()) ?? 0;
//         if (length <= 0 || breadth <= 0 || height <= 0) {
//           _showMessage('Please enter Length, Breadth and Height for Box ${index + 1}');
//           return;
//         }
//       }
//     }
//     if (!await _checkNationalPincode(pickupPincode) ||
//         !await _checkNationalPincode(dropPincode)) {
//       return;
//     }
//     if (await _rejectUnserviceableKolkataRoute()) return;
//     // if (pickupNameController.text.trim().isEmpty ||
//     //     pickupPhoneController.text.trim().length != 10 ||
//     //     receiverNameController.text.trim().isEmpty ||
//     //     mobileController.text.trim().length != 10
//     //     ) {
//     //   // ScaffoldMessenger.of(context).showSnackBar(
//     //   //   const SnackBar(
//     //   //     content: Text(
//     //   //       'Please enter pickup and drop name with valid 10-digit phone number',
//     //   //     ),
//     //   //   ),
//     //   // );
//     //   return;
//     // }
//     final approximateWeight =
//         double.tryParse(approximateWeightController.text) ?? 0;
//     final volumetricWeight = packageBoxes.fold<double>(
//       0,
//       (total, box) => total + box.volumetricWeight,
//     );
//     final weight = approximateWeight > 0 ? approximateWeight : 1.0;
//     final boxes = packageBoxes.isEmpty
//         ? [
//             {
//               'pieces': int.tryParse(piecesController.text) ?? 1,
//               'length': 0,
//               'breadth': 0,
//               'height': 0,
//               'weight': weight,
//             },
//           ]
//         : packageBoxes
//               .map(
//                 (box) => {
//                   'pieces': 1,
//                   'length': double.tryParse(box.lengthController.text) ?? 0,
//                   'breadth': double.tryParse(box.breadthController.text) ?? 0,
//                   'height': double.tryParse(box.heightController.text) ?? 0,
//                   'weight': weight,
//                 },
//               )
//               .toList();
//     final preferences = await SharedPreferences.getInstance();
//     final paymentMode =
//         preferences
//             .getString(HomeService.profilePaymentModeKey)
//             ?.trim()
//             .toLowerCase()
//             .replaceAll(RegExp(r'[\s_-]'), '') ??
//         '';
//     final isPrepaid = paymentMode == 'prepaid';
//     final paymentModeLabel = isPrepaid ? 'Pre-Paid' : 'Post-Paid';
//     final ratesPayload = <String, dynamic>{
//       'service_id': 4,
//       'package_type_id': 1,
//       'weight': weight,
//       'pickup_pincode': pickupPincode.trim(),
//       'delivery_pincode': dropPincode.trim(),
//       // The rates endpoint accepts prepaid as the rate-calculation type.
//       // The actual post-paid order is created later using payment_mode.
//       'payment_type': 'prepaid',
//       'payment_mode': paymentModeLabel,
//       'drop_lat': dropLatitude ?? 0,
//       'pickup_lat': pickupLatitude ?? 0,
//       'pickup_lng': pickupLongitude ?? 0,
//       'drop_lng': dropLongitude ?? 0,
//       'rate_type': 'forward',
//     };
//     final orderPayload = <String, dynamic>{
//       'order_type': 'domestic',
//       'service_id': 4,
//       'sub_service_id': 5,
//       'pickup_date': DateTime.now().toIso8601String().split('T').first,
//       'payment_method': isPrepaid ? 'ONLINE' : 'COD',
//       'payment_mode': paymentModeLabel,
//       'price': 0,
//       'package_type_id': 1,
//       'pieces': int.tryParse(piecesController.text) ?? 1,
//       'dead_weight': weight,
//       'volumetric_weight': volumetricWeight,
//       'chargeable_weight': weight > volumetricWeight
//           ? weight
//           : volumetricWeight,
//       'hsn_code': '8517',
//       'boxes': boxes,
//       'pickup': {
//         'name': pickupNameController.text.trim(),
//         'mobile': pickupPhoneController.text.trim(),
//         'address': pickupAddress,
//         'house_no': pickupHouseNumber.trim(),
//         'city': pickupCity,
//         'state': pickupState,
//         'pincode': pickupPincode,
//         'lat': pickupLatitude ?? 0,
//         'lng': pickupLongitude ?? 0,
//         'country': 'India',
//       },
//       'drop': {
//         'name': receiverNameController.text.trim(),
//         'mobile': mobileController.text.trim(),
//         'address': dropAddress,
//         'house_no': dropHouseNumber.trim(),
//         'city': dropCity,
//         'state': dropState,
//         'pincode': dropPincode,
//         'lat': dropLatitude ?? 0,
//         'lng': dropLongitude ?? 0,
//         'country': 'India',
//       },
//     };
//     final provider = context.read<NationalProvider>();
//     NationalRateResponse? rates = await provider.loadRates(
//       payload: ratesPayload,
//     );
//     if (!mounted) return;
//     if (rates == null || rates.rates.isEmpty) {
//       _showMessage(provider.errorMessage ?? 'No courier rates available');
//       return;
//     }
//     await preferences.setString(
//       'national_rates_response',
//       rates == null ? '' : jsonEncode(rates.raw),
//     );
//     await preferences.setString(
//       'national_rates_payload',
//       jsonEncode(ratesPayload),
//     );
//     await preferences.setString(
//       'national_order_payload',
//       jsonEncode(orderPayload),
//     );
//     final confirmed = await showDialog<bool>(
//       context: context,
//       builder: (dialogContext) => AlertDialog(
//         title: const Text('Confirm Shipment'),
//         content: SingleChildScrollView(
//           child: Text(
//             'Package\n'
//             'Type: $selectedPackageType\n'
//             'Size: $selectedPackageSize\n'
//             'Pieces: ${piecesController.text}\n'
//             'Weight: ${weight.toStringAsFixed(2)} kg\n\n'
//             'From\n'
//             'Name: ${pickupNameController.text.trim()}\n'
//             'Phone: ${pickupPhoneController.text.trim()}\n'
//             'Address: $pickupAddress\n'
//             'City: $pickupCity\n'
//             'State: $pickupState\n'
//             'Pincode: $pickupPincode\n\n'
//             'To\n'
//             'Name: ${receiverNameController.text.trim()}\n'
//             'Phone: ${mobileController.text.trim()}\n'
//             'Address: $dropAddress\n'
//             'City: $dropCity\n'
//             'State: $dropState\n'
//             'Pincode: $dropPincode\n\n'
//             'Payment\n'
//             'Method: $paymentModeLabel',
//           ),
//         ),
//         actions: [
//           TextButton(
//             onPressed: () => Navigator.pop(dialogContext),
//             child: const Text('Cancel'),
//           ),
//           ElevatedButton(
//             onPressed: () => Navigator.pop(dialogContext, true),
//             child: const Text('Confirm'),
//           ),
//         ],
//       ),
//     );
//     if (confirmed != true || !mounted) return;
//     Navigator.push(
//       context,
//       MaterialPageRoute(
//         builder: (_) => ChooseCourier(
//           approximateWeightKg: approximateWeight,
//           volumetricWeightKg: volumetricWeight,
//           origin: pickupCity.isEmpty ? 'Pickup' : pickupCity,
//           destination: dropCity.isEmpty ? 'Drop' : dropCity,
//           rates: rates,
//           orderPayload: orderPayload,
//           onDropDetailsRequired: () {
//             Navigator.of(context).pop();
//             Navigator.of(context).pop();
//             WidgetsBinding.instance.addPostFrameCallback((_) {
//               if (mounted) _showDropBottomSheet();
//             });
//           },
//         ),
//       ),
//     );
//   }

//   Future<void> _showShipmentDetailsDialog() async {
//     await showDialog<void>(
//       context: context,
//       builder: (dialogContext) => AlertDialog(
//         title: const Text('Shipment details'),
//         content: SizedBox(
//           width: double.maxFinite,
//           child: SingleChildScrollView(
//             child: Column(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 _label('DELIVERY ADDRESS'),
//                 _textField(
//                   controller: addressController,
//                   hintText: 'Full address',
//                 ),
//                 Row(
//                   children: [
//                     Expanded(
//                       child: Column(
//                         crossAxisAlignment: CrossAxisAlignment.start,
//                         children: [
//                           _label('PICKUP HOUSE NO'),
//                           _textField(
//                             controller: pickupHouseNumberController,
//                             hintText: 'Pickup House No',
//                             onChanged: (value) => pickupHouseNumber = value,
//                           ),
//                         ],
//                       ),
//                     ),
//                     const SizedBox(width: 8),
//                     Expanded(
//                       child: Column(
//                         crossAxisAlignment: CrossAxisAlignment.start,
//                         children: [
//                           _label('DROP HOUSE NO'),
//                           _textField(
//                             controller: houseNumberController,
//                             hintText: 'Drop House No',
//                             onChanged: (value) => dropHouseNumber = value,
//                           ),
//                         ],
//                       ),
//                     ),
//                   ],
//                 ),
//                 Row(
//                   children: [
//                     Expanded(
//                       child: Column(
//                         crossAxisAlignment: CrossAxisAlignment.start,
//                         children: [
//                           _label('APPROX. WEIGHT (KG)'),
//                           _textField(
//                             controller: approximateWeightController,
//                             hintText: 'e.g. 2.5',
//                             keyboardType: TextInputType.number,
//                           ),
//                         ],
//                       ),
//                     ),
//                     const SizedBox(width: 8),
//                     Expanded(
//                       child: Column(
//                         crossAxisAlignment: CrossAxisAlignment.start,
//                         children: [
//                           _label('CITY'),
//                           _textField(
//                             controller: cityController,
//                             hintText: 'City',
//                           ),
//                         ],
//                       ),
//                     ),
//                   ],
//                 ),
//                 Row(
//                   children: [
//                     Expanded(
//                       child: Column(
//                         crossAxisAlignment: CrossAxisAlignment.start,
//                         children: [
//                           _label('PICKUP PIN'),
//                           _textField(
//                             controller: pickupPinController,
//                             hintText: 'Pickup PIN',
//                             keyboardType: TextInputType.number,
//                             inputFormatters: [
//                               FilteringTextInputFormatter.digitsOnly,
//                             ],
//                             maxLength: 6,
//                             onChanged: (value) => pickupPincode = value,
//                           ),
//                         ],
//                       ),
//                     ),
//                     const SizedBox(width: 8),
//                     Expanded(
//                       child: Column(
//                         crossAxisAlignment: CrossAxisAlignment.start,
//                         children: [
//                           _label('DROP PIN'),
//                           _textField(
//                             controller: pinController,
//                             hintText: 'Drop PIN',
//                             keyboardType: TextInputType.number,
//                             inputFormatters: [
//                               FilteringTextInputFormatter.digitsOnly,
//                             ],
//                             maxLength: 6,
//                             onChanged: (value) => dropPincode = value,
//                           ),
//                         ],
//                       ),
//                     ),
//                   ],
//                 ),
//               ],
//             ),
//           ),
//         ),
//         actions: [
//           TextButton(
//             onPressed: () => Navigator.pop(dialogContext),
//             child: const Text('Cancel'),
//           ),
//           ElevatedButton(
//             onPressed: () {
//               if (_validatePackageFields()) Navigator.pop(dialogContext);
//             },
//             child: const Text('Save'),
//           ),
//         ],
//       ),
//     );
//   }

//   Future<void> _openShipmentDetailsIfReady() async {
//     if (pickupAddress.trim().isEmpty ||
//         pickupAddress == 'Fetching current location...' ||
//         pickupAddress == 'Tap to add pickup location' ||
//         dropAddress.trim().isEmpty ||
//         dropAddress == 'Tap to add destination') {
//       return;
//     }
//     await _openShipmentDetails();
//   }

//   Future<void> _openShipmentDetails() async {
//     FocusScope.of(context).unfocus();
//     if (pickupAddress.trim().isEmpty ||
//         pickupAddress == 'Fetching current location...' ||
//         pickupAddress == 'Tap to add pickup location') {
//       _showMessage('Please enter pickup full address first');
//       return;
//     }
//     if (dropAddress.trim().isEmpty || dropAddress == 'Tap to add destination') {
//       _showMessage('Please enter drop full address first');
//       return;
//     }
//     Navigator.push(
//       context,
//       MaterialPageRoute(
//         builder: (_) => ShipmentDetails(
//           addressController: addressController,
//           pickupHouseNumberController: pickupHouseNumberController,
//           dropHouseNumberController: houseNumberController,
//           cityController: cityController,
//           pickupPinController: pickupPinController,
//           dropPinController: pinController,
//           approximateWeightController: approximateWeightController,
//           onAddressChanged: (value) => setState(() {
//             dropAddress = value;
//           }),
//           onPickupHouseNumberChanged: (value) => pickupHouseNumber = value,
//           onDropHouseNumberChanged: (value) => dropHouseNumber = value,
//           onCityChanged: (value) => setState(() {
//             dropCity = value;
//           }),
//           onPickupPincodeChanged: (value) => pickupPincode = value,
//           onDropPincodeChanged: (value) => setState(() {
//             dropPincode = value;
//             pinController.text = value;
//           }),
//           onNext: () async => Navigator.of(context).pop(),
//         ),
//       ),
//     );
//   }

//   Future<void> _openPackageSelection() async {
//     FocusScope.of(context).unfocus();
//     if (!_validatePackageFields()) {
//       // await _showShipmentDetailsDialog();
//       if (!mounted || !_validatePackageFields()) return;
//     }

//     // ShipmentDetails is the editable step. Validate again here so changes
//     // made on that screen cannot bypass the existing checks.
//     final pickupServiceable = await _checkNationalPincode(
//       pickupPinController.text.trim(),
//     );
//     if (!pickupServiceable || !mounted) return;

//     final dropServiceable = await _checkNationalPincode(
//       pinController.text.trim(),
//     );
//     if (!dropServiceable || !mounted) return;

//     if (await _rejectUnserviceableKolkataRoute()) return;
//     if (!mounted) return;

//     Navigator.push(
//       context,
//       MaterialPageRoute(
//         builder: (_) => NationalDetailsNext(
//           selectedPackageType: selectedPackageType,
//           selectedPackageSize: selectedPackageSize,
//           onPackageTypeChanged: (value) => setState(() {
//             selectedPackageType = value;
//           }),
//           onPackageSizeChanged: (value) => setState(() {
//             selectedPackageSize = value;
//             if (value == '0 - 500g') {
//               approximateWeightController.text = '0.5';
//             } else if (value == '500g - 1kg') {
//               approximateWeightController.text = '1';
//             }
//           }),
//           piecesController: piecesController,
//           weightController: approximateWeightController,
//           onPiecesChanged: _onPiecesChanged,
//           packageBoxesBuilder: _packageBoxesWidget,
//           packageBoxesVersion: _packageBoxesVersion,
//           onReviewAndConfirm: _reviewAndConfirm,
//         ),
//       ),
//     );
//   }

//   bool _validatePackageFields() {
//     final fullAddress = addressController.text.trim();
//     final pickupHouseNo = pickupHouseNumberController.text.trim();
//     final dropHouseNo = houseNumberController.text.trim();
//     final approximateWeight = approximateWeightController.text.trim();
//     final city = cityController.text.trim();
//     final pickupPin = pickupPinController.text.trim();
//     final dropPin = pinController.text.trim();
//     final dropName = receiverNameController.text.trim();
//     final dropPhone = mobileController.text.trim();

//     if (pickupAddress.trim().isEmpty ||
//         pickupAddress == 'Fetching current location...') {
//       _showMessage('Please enter pickup full address');
//       return false;
//     }
//     if (fullAddress.isEmpty ||
//         dropAddress.trim().isEmpty ||
//         dropAddress == 'Tap to add destination') {
//       _showMessage('Please enter drop full address');
//       return false;
//     }
//     // if (pickupHouseNo.isEmpty) {
//     //   _showMessage('Please enter pickup house number');
//     //   return false;
//     // }
//     // if (dropHouseNo.isEmpty) {
//     //   _showMessage('Please enter drop house number');
//     //   return false;
//     // }
//     if ((double.tryParse(approximateWeight) ?? 0) <= 0) {
//       _showMessage('Please enter approximate weight');
//       return false;
//     }
//     if (city.isEmpty) {
//       _showMessage('Please enter city');
//       return false;
//     }
//     if (!RegExp(r'^\d{6}$').hasMatch(pickupPin)) {
//       _showMessage('Please enter a valid 6-digit pickup PIN');
//       return false;
//     }
//     if (!RegExp(r'^\d{6}$').hasMatch(dropPin)) {
//       _showMessage('Please enter a valid 6-digit drop PIN');
//       return false;
//     }
//     // if (dropName.isEmpty) {
//     //   _showMessage('Please enter drop name');
//     //   return false;
//     // }
//     // if (!RegExp(r'^\d{10}$').hasMatch(dropPhone)) {
//     //   _showMessage('Please enter a valid 10-digit drop phone number');
//     //   return false;
//     // }
//     return true;
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: const Color(0xFFF4F4FA),
//       // appBar: AppBar(
//       //   backgroundColor: const Color(0xFFF4F4FA),
//       //   elevation: 0,
//       //   foregroundColor: Colors.black,
//       //   title: const Text(
//       //     'National Details',
//       //     style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
//       //   ),
//       // ),
//       body: Column(
//         children: [
//           _buildHeader(context),
//           Expanded(
//             child: SingleChildScrollView(
//         padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
//         child: Column(
//           crossAxisAlignment: CrossAxisAlignment.start,
//           children: [
//             _locationCard(),
//             const SizedBox(height: 10),
//             if (pickupLatitude != null &&
//                 pickupLongitude != null &&
//                 dropLatitude != null &&
//                 dropLongitude != null) ...[
//               const SizedBox(height: 6),
//               _locationRouteMap(),
//             ],
//             // SizedBox(
//             //   width: double.infinity,
//             //   child: OutlinedButton.icon(
//             //     onPressed: _openShipmentDetails,
//             //     icon: const Icon(Icons.edit_outlined),
//             //     label: const Text('Enter shipment details'),
//             //   ),
//             // ),
//             if (_showInlineShipmentFields) ...[
//               _label('DELIVERY ADDRESS'),
//               _textField(
//                 controller: addressController,
//                 hintText: 'Full address',
//               ),
//               Row(
//                 crossAxisAlignment: CrossAxisAlignment.start,
//                 children: [
//                   Expanded(
//                     child: Column(
//                       crossAxisAlignment: CrossAxisAlignment.start,
//                       children: [
//                         _label('PICKUP HOUSE NO'),
//                         _textField(
//                           controller: pickupHouseNumberController,
//                           hintText: 'Pickup House No',
//                           onChanged: (value) => pickupHouseNumber = value,
//                         ),
//                       ],
//                     ),
//                   ),
//                   const SizedBox(width: 10),
//                   Expanded(
//                     child: Column(
//                       crossAxisAlignment: CrossAxisAlignment.start,
//                       children: [
//                         _label('DROP HOUSE NO'),
//                         _textField(
//                           controller: houseNumberController,
//                           hintText: 'Drop House No',
//                           onChanged: (value) => dropHouseNumber = value,
//                         ),
//                       ],
//                     ),
//                   ),
//                 ],
//               ),

//               Row(
//                 crossAxisAlignment: CrossAxisAlignment.start,
//                 children: [
//                   Expanded(
//                     child: Column(
//                       crossAxisAlignment: CrossAxisAlignment.start,
//                       children: [
//                         _label('APPROX. WEIGHT (KG)'),
//                         _textField(
//                           controller: approximateWeightController,
//                           hintText: 'e.g. 2.5',
//                           keyboardType: TextInputType.number,
//                         ),
//                       ],
//                     ),
//                   ),
//                   const SizedBox(width: 10),
//                   Expanded(
//                     child: Column(
//                       crossAxisAlignment: CrossAxisAlignment.start,
//                       children: [
//                         _label('CITY'),
//                         _textField(
//                           controller: cityController,
//                           hintText: 'City',
//                         ),
//                       ],
//                     ),
//                   ),
//                 ],
//               ),

//               Row(
//                 children: [
//                   Expanded(
//                     child: Column(
//                       crossAxisAlignment: CrossAxisAlignment.start,
//                       children: [
//                         _label('PICKUP PIN1'),
//                         _textField(
//                           controller: pickupPinController,
//                           hintText: 'Pickup PIN',
//                           keyboardType: TextInputType.number,
//                           inputFormatters: [
//                             FilteringTextInputFormatter.digitsOnly,
//                           ],
//                           maxLength: 6,
//                           onChanged: (value) {
//                             pickupPincode = value;
//                           },
//                         ),
//                       ],
//                     ),
//                   ),
//                   const SizedBox(width: 2),
//                   Expanded(
//                     child: Column(
//                       crossAxisAlignment: CrossAxisAlignment.start,
//                       children: [
//                         _label('DROP PIN'),
//                         _textField(
//                           controller: pinController,
//                           hintText: 'PIN',
//                           keyboardType: TextInputType.number,
//                           inputFormatters: [
//                             FilteringTextInputFormatter.digitsOnly,
//                           ],
//                           maxLength: 6,
//                           onChanged: (value) {
//                             dropPincode = value;
//                           },
//                         ),
//                       ],
//                     ),
//                   ),
//                 ],
//               ),
//             ],

//             if (_showLegacyPackageSection) ...[
//               const Text(
//                 'Select Your Package',
//                 style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
//               ),

//               const SizedBox(height: 8),

//               Row(
//                 children: [
//                   Expanded(
//                     child: _packageTypeCard(
//                       title: 'Document',
//                       icon: Icons.mail_outline,
//                       packageType: 'Document',
//                     ),
//                   ),
//                   const SizedBox(width: 18),
//                   Expanded(
//                     child: _packageTypeCard(
//                       title: 'Non-document',
//                       icon: Icons.inventory_2_outlined,
//                       packageType: 'Non-document',
//                     ),
//                   ),
//                 ],
//               ),
//             ],

//             if (_showLegacyPackageSection) ...[
//               const SizedBox(height: 22),

//               const Text(
//                 'Select Package Size',
//                 style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
//               ),

//               const SizedBox(height: 8),

//               Wrap(
//                 spacing: 8,
//                 children: [
//                   _packageSizeChip('0 - 500g'),
//                   _packageSizeChip('500g - 1kg'),
//                   _packageSizeChip('Greater than 1kg'),
//                 ],
//               ),

//               const SizedBox(height: 18),

//               const Text(
//                 'Enter Package Details',
//                 style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
//               ),

//               const SizedBox(height: 10),

//               Row(
//                 children: [
//                   const SizedBox(
//                     width: 190,
//                     child: Text(
//                       'Number of Total Pieces :',
//                       style: TextStyle(
//                         fontSize: 13,
//                         fontWeight: FontWeight.bold,
//                       ),
//                     ),
//                   ),
//                   Expanded(
//                     child: _textField(
//                       controller: piecesController,
//                       hintText: '1',
//                       keyboardType: TextInputType.number,
//                       onChanged: _onPiecesChanged,
//                     ),
//                   ),
//                 ],
//               ),

//               const SizedBox(height: 8),

//               Row(
//                 crossAxisAlignment: CrossAxisAlignment.start,
//                 children: [
//                   const SizedBox(
//                     width: 190,
//                     child: Padding(
//                       padding: EdgeInsets.only(top: 14),
//                       child: Text(
//                         'Approximate Weight (KG) :',
//                         style: TextStyle(
//                           fontSize: 13,
//                           fontWeight: FontWeight.bold,
//                         ),
//                       ),
//                     ),
//                   ),
//                   Expanded(
//                     child: Column(
//                       crossAxisAlignment: CrossAxisAlignment.start,
//                       children: [
//                         _textField(
//                           controller: approximateWeightController,
//                           hintText: 'e.g., 2.5',
//                           keyboardType: TextInputType.number,
//                         ),
//                         if (selectedPackageSize != 'Greater than 1kg')
//                           Padding(
//                             padding: const EdgeInsets.only(left: 4, top: 4),
//                             child: Text(
//                               '💡 Weight set to ${approximateWeightController.text}kg for this size',
//                               style: const TextStyle(
//                                 color: Color(0xFF536078),
//                                 fontSize: 12,
//                               ),
//                             ),
//                           ),
//                       ],
//                     ),
//                   ),
//                 ],
//               ),

//               if (selectedPackageType == 'Non-document') ...[
//                 const SizedBox(height: 16),
//                 _packageBoxesWidget(),
//               ],

//               const SizedBox(height: 28),

//               SizedBox(
//                 width: double.infinity,
//                 height: 57,

//                 child: ElevatedButton(
//                   onPressed: _reviewAndConfirm,
//                   style: ElevatedButton.styleFrom(
//                     backgroundColor: const Color(0xFFFFC400),
//                     foregroundColor: const Color(0xFF101B8F),
//                     elevation: 0,
//                     shape: RoundedRectangleBorder(
//                       borderRadius: BorderRadius.circular(16),
//                     ),
//                   ),
//                   child: const Text(
//                     'Review & Confirm →',
//                     style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
//                   ),
//                 ),
//               ),
              
//             ],
//           ],
//         ),
//             ),
//           ),
//         ],
//       ),
//       bottomNavigationBar: SafeArea(
//         minimum: const EdgeInsets.fromLTRB(16, 0, 16, 60),
//         child: SizedBox(
//           width: double.infinity,
//           height: 57,
//           child: ElevatedButton(
//             onPressed: _openPackageSelection,
//             style: ElevatedButton.styleFrom(
//               backgroundColor: const Color(0xFFFFC400),
//               foregroundColor: const Color(0xFF101B8F),
//               elevation: 0,
//               shape: RoundedRectangleBorder(
//                 borderRadius: BorderRadius.circular(16),
//               ),
//             ),
//             child: const Text(
//               'NEXT →',
//               style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
//             ),
//           ),
//         ),
//       ),
//     );
//   }

//   Widget _locationRouteMap() {
//     final pickup = gmaps.LatLng(pickupLatitude!, pickupLongitude!);
//     final drop = gmaps.LatLng(dropLatitude!, dropLongitude!);
//     return SizedBox(
//       width: double.infinity,
//       height: 360,
//       child: ClipRRect(
//         borderRadius: BorderRadius.circular(14),
//         child: Stack(
//           children: [
//             gmaps.GoogleMap(
//               initialCameraPosition: const gmaps.CameraPosition(
//                 target: gmaps.LatLng(22.5726, 88.3639),
//                 zoom: 12,
//               ),
//               gestureRecognizers: <Factory<OneSequenceGestureRecognizer>>{
//                 Factory<OneSequenceGestureRecognizer>(
//                   () => EagerGestureRecognizer(),
//                 ),
//               },
//               onMapCreated: (controller) => _locationMapController = controller,
//               markers: {
//                 gmaps.Marker(
//                   markerId: const gmaps.MarkerId('pickup'),
//                   draggable: true,
//                   position: pickup,
//                   onDragEnd: (location) => unawaited(
//                     _updateLocationFromDraggedMarker(
//                       pickup: true,
//                       location: location,
//                     ),
//                   ),
//                   icon: gmaps.BitmapDescriptor.defaultMarkerWithHue(
//                     gmaps.BitmapDescriptor.hueYellow,
//                   ),
//                   infoWindow: const gmaps.InfoWindow(title: 'Pickup'),
//                 ),
//                 gmaps.Marker(
//                   markerId: const gmaps.MarkerId('drop'),
//                   draggable: true,
//                   position: drop,
//                   onDragEnd: (location) => unawaited(
//                     _updateLocationFromDraggedMarker(
//                       pickup: false,
//                       location: location,
//                     ),
//                   ),
//                   icon: gmaps.BitmapDescriptor.defaultMarkerWithHue(
//                     gmaps.BitmapDescriptor.hueAzure,
//                   ),
//                   infoWindow: const gmaps.InfoWindow(title: 'Drop'),
//                 ),
//               },
//               polylines: {
//                 gmaps.Polyline(
//                   polylineId: const gmaps.PolylineId('pickup_drop_route'),
//                   points: [pickup, drop],
//                   color: AppColors.primaryMain,
//                   width: 5,
//                 ),
//               },
//               zoomControlsEnabled: false,
//               myLocationButtonEnabled: false,
//               mapToolbarEnabled: false,
//             ),
//             Positioned(
//               right: 12,
//               bottom: 12,
//               child: Material(
//                 color: Colors.white,
//                 borderRadius: BorderRadius.circular(8),
//                 elevation: 3,
//                 child: Column(
//                   mainAxisSize: MainAxisSize.min,
//                   children: [
//                     IconButton(
//                       tooltip: 'Zoom in',
//                       icon: const Icon(Icons.add),
//                       onPressed: () => _locationMapController?.animateCamera(
//                         gmaps.CameraUpdate.zoomIn(),
//                       ),
//                     ),
//                     const Divider(height: 1),
//                     IconButton(
//                       tooltip: 'Zoom out',
//                       icon: const Icon(Icons.remove),
//                       onPressed: () => _locationMapController?.animateCamera(
//                         gmaps.CameraUpdate.zoomOut(),
//                       ),
//                     ),
//                   ],
//                 ),
//               ),
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   _buildHeader(BuildContext context) {
//         return SizedBox(
//       height: 80,
//       width: double.infinity,
//       child: Container(
//         color: blue,
//         padding: const EdgeInsets.fromLTRB(20, 16, 20, 20),
//         child: Column(
//           crossAxisAlignment: CrossAxisAlignment.start,
//           children: [
//             Row(
//               children: [
//                 GestureDetector(
//                   onTap: () => Navigator.pop(context),
//                   child: Container(
//                     width: 36,
//                     height: 36,
//                     decoration: BoxDecoration(
//                       color: Colors.white.withOpacity(.18),
//                       borderRadius: BorderRadius.circular(10),
//                     ),
//                     child: const Icon(Icons.arrow_back, color: Colors.white),
//                   ),
//                 ),

//                 const SizedBox(width: 12),

//                 const Text(
//                   'National Details',
//                   style: TextStyle(
//                     color: Colors.white,
//                     fontSize: 21,
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),
//               ],
//             ),

        
//           ],
//         ),
//       ),
//     );
//   }
// }

// // ==================== Saved Location Dialog ====================

// class _SavedLocationDialog extends StatefulWidget {
//   const _SavedLocationDialog({required this.title, required this.locations});

//   final String title;
//   final List<SavedLocation> locations;

//   @override
//   State<_SavedLocationDialog> createState() => _SavedLocationDialogState();
// }

// class _SavedLocationDialogState extends State<_SavedLocationDialog> {
//   String _query = '';

//   @override
//   Widget build(BuildContext context) {
//     final query = _query.trim().toLowerCase();
//     final locations = widget.locations.where((location) {
//       if (query.isEmpty) return true;
//       return '${location.name} ${location.mobile} ${location.address} ${location.city} ${location.pincode}'
//           .toLowerCase()
//           .contains(query);
//     }).toList();

//     return AlertDialog(
//       title: Text(
//         widget.title,
//         style: const TextStyle(fontWeight: FontWeight.w800),
//       ),
//       content: SizedBox(
//         width: double.maxFinite,
//         height: 360,
//         child: Column(
//           children: [
//             TextField(
//               autofocus: true,
//               onChanged: (value) => setState(() => _query = value),
//               decoration: const InputDecoration(
//                 hintText: 'Search address or city',
//                 prefixIcon: Icon(Icons.search),
//                 filled: true,
//                 fillColor: Color(0xFFF7F8FC),
//                 border: OutlineInputBorder(
//                   borderRadius: BorderRadius.all(Radius.circular(14)),
//                   borderSide: BorderSide(color: Color(0xFFE4E7EF)),
//                 ),
//                 enabledBorder: OutlineInputBorder(
//                   borderRadius: BorderRadius.all(Radius.circular(14)),
//                   borderSide: BorderSide(color: Color(0xFFE4E7EF)),
//                 ),
//               ),
//             ),
//             const SizedBox(height: 10),
//             Expanded(
//               child: locations.isEmpty
//                   ? const Center(child: Text('No saved locations found'))
//                   : ListView.separated(
//                       itemCount: locations.length,
//                       separatorBuilder: (_, __) => const SizedBox(height: 10),
//                       itemBuilder: (_, index) {
//                         final location = locations[index];
//                         final name = location.name.trim().isEmpty
//                             ? 'Saved location'
//                             : location.name.trim();
//                         final initial = name.substring(0, 1).toUpperCase();
//                         return Material(
//                           color: Colors.transparent,
//                           child: InkWell(
//                             onTap: () => Navigator.pop(context, location),
//                             borderRadius: BorderRadius.circular(18),
//                             child: Container(
//                               padding: const EdgeInsets.all(12),
//                               decoration: BoxDecoration(
//                                 color: Colors.white,
//                                 borderRadius: BorderRadius.circular(18),
//                                 border: Border.all(
//                                   color: const Color(0xFFFFD95A),
//                                   width: 1.2,
//                                 ),
//                                 boxShadow: const [
//                                   BoxShadow(
//                                     color: Color(0x18000000),
//                                     blurRadius: 8,
//                                     offset: Offset(0, 3),
//                                   ),
//                                 ],
//                               ),
//                               child: Row(
//                                 crossAxisAlignment: CrossAxisAlignment.start,
//                                 children: [
//                                   CircleAvatar(
//                                     radius: 20,
//                                     backgroundColor: const Color(0xFFF1F3FF),
//                                     child: Text(
//                                       initial,
//                                       style: const TextStyle(
//                                         color: Color(0xFF172786),
//                                         fontWeight: FontWeight.w800,
//                                         fontSize: 17,
//                                       ),
//                                     ),
//                                   ),
//                                   const SizedBox(width: 11),
//                                   Expanded(
//                                     child: Column(
//                                       crossAxisAlignment:
//                                           CrossAxisAlignment.start,
//                                       children: [
//                                         Text(
//                                           name,
//                                           maxLines: 1,
//                                           overflow: TextOverflow.ellipsis,
//                                           style: const TextStyle(
//                                             fontWeight: FontWeight.w800,
//                                             fontSize: 15,
//                                           ),
//                                         ),
//                                         if (location.mobile.trim().isNotEmpty)
//                                           Padding(
//                                             padding: const EdgeInsets.only(
//                                               top: 4,
//                                             ),
//                                             child: Text(
//                                               location.mobile,
//                                               style: const TextStyle(
//                                                 color: Color(0xFF172786),
//                                                 fontWeight: FontWeight.w700,
//                                                 fontSize: 12,
//                                               ),
//                                             ),
//                                           ),
//                                         const SizedBox(height: 6),
//                                         Text(
//                                           location.address,
//                                           maxLines: 2,
//                                           overflow: TextOverflow.ellipsis,
//                                           style: const TextStyle(
//                                             color: Color(0xFF8A8F9C),
//                                             fontSize: 12,
//                                             height: 1.25,
//                                           ),
//                                         ),
//                                         const SizedBox(height: 3),
//                                         Text(
//                                           '${location.city}, ${location.pincode}, ${location.state}',
//                                           maxLines: 1,
//                                           overflow: TextOverflow.ellipsis,
//                                           style: const TextStyle(
//                                             color: Color(0xFF8A8F9C),
//                                             fontSize: 11,
//                                           ),
//                                         ),
//                                       ],
//                                     ),
//                                   ),
//                                   const Padding(
//                                     padding: EdgeInsets.only(top: 8),
//                                     child: Icon(
//                                       Icons.arrow_forward_ios_rounded,
//                                       size: 15,
//                                       color: Color(0xFF98A0AE),
//                                     ),
//                                   ),
//                                 ],
//                               ),
//                             ),
//                           ),
//                         );
//                       },
//                     ),
//             ),
//           ],
//         ),
//       ),
//       actions: [
//         TextButton(
//           onPressed: () => Navigator.pop(context),
//           child: const Text('Cancel'),
//         ),
//       ],
//     );
//   }
// }
// import 'package:flutter/foundation.dart';
// import 'package:flutter/material.dart';
// import 'package:yogayog/constants/app_colors.dart';

// class NationalDetailsNext extends StatefulWidget {
//   const NationalDetailsNext({
//     super.key,
//     required this.selectedPackageType,
//     required this.selectedPackageSize,
//     required this.onPackageTypeChanged,
//     required this.onPackageSizeChanged,
//     required this.piecesController,
//     required this.weightController,
//     required this.onPiecesChanged,
//     required this.packageBoxesBuilder,
//     required this.packageBoxesVersion,
//     required this.onReviewAndConfirm,
//   });

//   final String selectedPackageType;
//   final String selectedPackageSize;
//   final ValueChanged<String> onPackageTypeChanged;
//   final ValueChanged<String> onPackageSizeChanged;
//   final TextEditingController piecesController;
//   final TextEditingController weightController;
//   final ValueChanged<String> onPiecesChanged;
//   final Widget Function() packageBoxesBuilder;
//   final ValueListenable<int> packageBoxesVersion;
//   final VoidCallback onReviewAndConfirm;

//   @override
//   State<NationalDetailsNext> createState() => _NationalDetailsNextState();
// }

// class _NationalDetailsNextState extends State<NationalDetailsNext> {
//   static const _blue = AppColors.primaryMain;
//   static const _yellow = AppColors.primaryButton;
//   late String _selectedType;
//   late String _selectedSize;

//   @override
//   void initState() {
//     super.initState();
//     _selectedType = widget.selectedPackageType;
//     _selectedSize = widget.selectedPackageSize;
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: const Color(0xFFF4F4FA),
//       appBar: AppBar(
//         backgroundColor: _blue,
//         foregroundColor: Colors.white,
//         elevation: 0,
//         title: const Text(
//           'Select Package',
//           style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800),
//         ),
//       ),
//       body: ListView(
//         padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
//         children: [
//           const Text(
//             'Select Your Package',
//             style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
//           ),
//           const SizedBox(height: 10),
//           Row(
//             children: [
//               Expanded(child: _packageType('Document', Icons.mail_outline)),
//               const SizedBox(width: 14),
//               Expanded(
//                 child: _packageType('Non-document', Icons.inventory_2_outlined),
//               ),
//             ],
//           ),
//           const SizedBox(height: 24),
//           const Text(
//             'Select Package Size',
//             style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
//           ),
//           const SizedBox(height: 10),
//           Wrap(
//             spacing: 8,
//             runSpacing: 8,
//             children: [
//               _sizeChip('0 - 500g'),
//               _sizeChip('500g - 1kg'),
//               _sizeChip('Greater than 1kg'),
//             ],
//           ),
//           const SizedBox(height: 24),
//           const Text(
//             'Enter Package Details',
//             style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
//           ),
//           const SizedBox(height: 10),
//           _inputRow(
//             'Number of Total Pieces :',
//             widget.piecesController,
//             '1',
//             onChanged: (value) {
//               widget.onPiecesChanged(value);
//               setState(() {});
//             },
//           ),
//           const SizedBox(height: 12),
//           _inputRow(
//             'Approximate Weight (KG) :',
//             widget.weightController,
//             'e.g., 2.5',
//           ),
//           if (_selectedSize != 'Greater than 1kg')
//             Padding(
//               padding: const EdgeInsets.only(left: 174, top: 4),
//               child: Align(
//                 alignment: Alignment.centerLeft,
//                 child: Text(
//                   '💡 Weight set to ${widget.weightController.text}kg for this size',
//                   style: const TextStyle(
//                     color: Color(0xFF536078),
//                     fontSize: 12,
//                   ),
//                 ),
//               ),
//             ),
//           if (_selectedType == 'Non-document') ...[
//             const SizedBox(height: 16),
//             ValueListenableBuilder<int>(
//               valueListenable: widget.packageBoxesVersion,
//               builder: (_, __, ___) => widget.packageBoxesBuilder(),
//             ),
//           ],
//           const SizedBox(height: 30),
//         ],
//       ),
//       bottomNavigationBar: SafeArea(
//         minimum: const EdgeInsets.fromLTRB(16, 0, 16, 60),
//         child: SizedBox(
//           height: 57,
//           width: double.infinity,
//           child: ElevatedButton(
//             onPressed: widget.onReviewAndConfirm,
//             style: ElevatedButton.styleFrom(
//               backgroundColor: _yellow,
//               foregroundColor: _blue,
//               elevation: 0,
//               shape: RoundedRectangleBorder(
//                 borderRadius: BorderRadius.circular(16),
//               ),
//             ),
//             child: const Text(
//               'Review & Confirm →',
//               style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
//             ),
//           ),
//         ),
//       ),
//     );
//   }

//   Widget _packageType(String title, IconData icon) {
//     final selected = _selectedType == title;
//     return InkWell(
//       onTap: () {
//         setState(() => _selectedType = title);
//         widget.onPackageTypeChanged(title);
//         if (title == 'Non-document') {
//           if (widget.piecesController.text.trim().isEmpty) {
//             widget.piecesController.text = '1';
//           }
//           widget.onPiecesChanged(widget.piecesController.text.trim());
//         }
//       },
//       borderRadius: BorderRadius.circular(14),
//       child: AnimatedContainer(
//         duration: const Duration(milliseconds: 200),
//         height: 68,
//         decoration: BoxDecoration(
//           color: selected ? const Color(0xFFEFF8FF) : Colors.white,
//           borderRadius: BorderRadius.circular(14),
//           border: Border.all(
//             color: selected ? const Color(0xFF00A6A6) : Colors.transparent,
//             width: 2,
//           ),
//           boxShadow: const [
//             BoxShadow(
//               color: Colors.black12,
//               blurRadius: 5,
//               offset: Offset(0, 2),
//             ),
//           ],
//         ),
//         child: Column(
//           mainAxisAlignment: MainAxisAlignment.center,
//           children: [
//             Icon(
//               icon,
//               color: selected ? const Color(0xFF008C8C) : Colors.brown,
//               size: 25,
//             ),
//             const SizedBox(height: 3),
//             Text(
//               title,
//               style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold),
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _sizeChip(String size) {
//     final selected = _selectedSize == size;
//     return InkWell(
//       onTap: () {
//         setState(() => _selectedSize = size);
//         widget.onPackageSizeChanged(size);
//       },
//       borderRadius: BorderRadius.circular(10),
//       child: Container(
//         padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
//         decoration: BoxDecoration(
//           color: selected ? const Color(0xFFF2FFFF) : const Color(0xFFF7F7F7),
//           borderRadius: BorderRadius.circular(9),
//           border: Border.all(
//             color: selected
//                 ? const Color(0xFF009B9B)
//                 : const Color(0xFFD0D0D0),
//           ),
//         ),
//         child: Text(
//           size,
//           style: TextStyle(
//             color: selected ? const Color(0xFF008C8C) : Colors.black,
//             fontSize: 12,
//             fontWeight: FontWeight.w500,
//           ),
//         ),
//       ),
//     );
//   }

//   Widget _inputRow(
//     String label,
//     TextEditingController controller,
//     String hint, {
//     ValueChanged<String>? onChanged,
//   }) {
//     return Row(
//       crossAxisAlignment: CrossAxisAlignment.start,
//       children: [
//         SizedBox(
//           width: 170,
//           child: Padding(
//             padding: const EdgeInsets.only(top: 15),
//             child: Text(
//               label,
//               style: const TextStyle(fontSize: 13, fontWeight: FontWeight.bold),
//             ),
//           ),
//         ),
//         Expanded(
//           child: TextField(
//             controller: controller,
//             onChanged: onChanged,
//             keyboardType: TextInputType.number,
//             decoration: InputDecoration(
//               hintText: hint,
//               filled: true,
//               fillColor: Colors.white,
//               border: OutlineInputBorder(
//                 borderRadius: BorderRadius.circular(12),
//                 borderSide: BorderSide.none,
//               ),
//             ),
//           ),
//         ),
//       ],
//     );
//   }
// }
// import 'package:flutter/material.dart';
// import 'package:flutter/services.dart';
// import 'package:dio/dio.dart';
// import 'package:yogayog/constants/app_colors.dart';

// class ShipmentDetails extends StatefulWidget {
//   const ShipmentDetails({
//     super.key,
//     required this.addressController,
//     required this.pickupHouseNumberController,
//     required this.dropHouseNumberController,
//     required this.cityController,
//     required this.pickupPinController,
//     required this.dropPinController,
//     required this.approximateWeightController,
//     required this.onAddressChanged,
//     required this.onPickupHouseNumberChanged,
//     required this.onDropHouseNumberChanged,
//     required this.onCityChanged,
//     required this.onPickupPincodeChanged,
//     required this.onDropPincodeChanged,
//     required this.onNext,
//   });

//   final TextEditingController addressController;
//   final TextEditingController pickupHouseNumberController;
//   final TextEditingController dropHouseNumberController;
//   final TextEditingController cityController;
//   final TextEditingController pickupPinController;
//   final TextEditingController dropPinController;
//   final TextEditingController approximateWeightController;
//   final ValueChanged<String> onAddressChanged;
//   final ValueChanged<String> onPickupHouseNumberChanged;
//   final ValueChanged<String> onDropHouseNumberChanged;
//   final ValueChanged<String> onCityChanged;
//   final ValueChanged<String> onPickupPincodeChanged;
//   final ValueChanged<String> onDropPincodeChanged;
//   final Future<void> Function() onNext;

//   @override
//   State<ShipmentDetails> createState() => _ShipmentDetailsState();
// }

// class _ShipmentDetailsState extends State<ShipmentDetails> {
//   static const _placesKey = String.fromEnvironment(
//     'GOOGLE_MAPS_API_KEY',
//     defaultValue: 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo',
//   );
//   String? _pickupPinError;
//   String? _dropPinError;
//   String? _addressError;
//   String? _pickupHouseError;
//   String? _dropHouseError;
//   String? _weightError;
//   String? _cityError;
//   int _pickupRequest = 0;
//   int _dropRequest = 0;

//   Future<bool> _validatePincode(String value, {required bool pickup}) async {
//     final pin = value.trim();
//     if (!RegExp(r'^\d{6}$').hasMatch(pin)) {
//       if (mounted) {
//         setState(() {
//           if (pickup) {
//             _pickupPinError = 'Enter a valid 6-digit PIN';
//           } else {
//             _dropPinError = 'Enter a valid 6-digit PIN';
//           }
//         });
//       }
//       return false;
//     }
//     final request = pickup ? ++_pickupRequest : ++_dropRequest;
//     try {
//       if (_placesKey.isEmpty)
//         throw Exception('Google Maps API key is not configured');
//       final response = await Dio().get(
//         'https://maps.googleapis.com/maps/api/geocode/json',
//         queryParameters: {
//           'address': '$pin, India',
//           'components': 'postal_code:$pin|country:IN',
//           'key': _placesKey,
//         },
//       );
//       final data = response.data;
//       final results = data is Map ? data['results'] : null;
//       if (data is! Map ||
//           data['status'] != 'OK' ||
//           results is! List ||
//           results.isEmpty) {
//         throw Exception('This PIN must be a valid India PIN');
//       }
//       final result = results.first;
//       String country = '';
//       String formattedAddress = '';
//       String city = '';
//       if (result is Map) {
//         formattedAddress = result['formatted_address']?.toString() ?? '';
//         final components = result['address_components'];
//         if (components is List) {
//           for (final item in components.whereType<Map>()) {
//             final types = item['types'];
//             final value = item['long_name']?.toString() ?? '';
//             if (types is List && types.contains('country')) {
//               country = (item['short_name']?.toString() ?? value).toUpperCase();
//             }
//             if (types is List &&
//                 (types.contains('locality') ||
//                     types.contains('administrative_area_level_2')) &&
//                 city.isEmpty) {
//               city = value;
//             }
//           }
//         }
//       }
//       final addressLower = formattedAddress.toLowerCase();
//       final isExplicitlyOutsideIndia =
//           country.isNotEmpty &&
//           country != 'IN' &&
//           country != 'INDIA' &&
//           !addressLower.contains('india');
//       if (isExplicitlyOutsideIndia) {
//         throw Exception('PIN must be within India');
//       }
//       if (!mounted ||
//           (pickup ? request != _pickupRequest : request != _dropRequest)) {
//         return false;
//       }
//       setState(() {
//         if (pickup) {
//           _pickupPinError = null;
//         } else {
//           _dropPinError = null;
//           if (formattedAddress.isNotEmpty) {
//             widget.addressController.text = formattedAddress;
//             widget.onAddressChanged(formattedAddress);
//           }
//           if (city.isNotEmpty) {
//             widget.cityController.text = city;
//             widget.onCityChanged(city);
//           }
//           widget.onDropPincodeChanged(pin);
//         }
//       });
//       return true;
//     } catch (error) {
//       if (!mounted ||
//           (pickup ? request != _pickupRequest : request != _dropRequest)) {
//         return false;
//       }
//       setState(() {
//         if (pickup) {
//           _pickupPinError = error.toString().replaceFirst('Exception: ', '');
//         } else {
//           _dropPinError = error.toString().replaceFirst('Exception: ', '');
//         }
//       });
//       return false;
//     }
//   }

//   Future<void> _handleNext() async {
//     final address = widget.addressController.text.trim();
//     final pickupHouse = widget.pickupHouseNumberController.text.trim();
//     final dropHouse = widget.dropHouseNumberController.text.trim();
//     final weight = double.tryParse(
//       widget.approximateWeightController.text.trim(),
//     );
//     final city = widget.cityController.text.trim();
//     setState(() {
//       _addressError = address.isEmpty ? 'Enter delivery address' : null;
//       _pickupHouseError = pickupHouse.isEmpty
//           ? 'Enter pickup house number'
//           : null;
//       _dropHouseError = dropHouse.isEmpty ? 'Enter drop house number' : null;
//       _weightError = weight == null || weight <= 0
//           ? 'Enter a valid weight'
//           : null;
//       _cityError = city.isEmpty ? 'Enter city' : null;
//     });
//     final pickupValid = await _validatePincode(
//       widget.pickupPinController.text,
//       pickup: true,
//     );
//     final dropValid = await _validatePincode(
//       widget.dropPinController.text,
//       pickup: false,
//     );
//     final basicFieldsValid =
//         _addressError == null &&
//         _pickupHouseError == null &&
//         _dropHouseError == null &&
//         _weightError == null &&
//         _cityError == null;
//     if (basicFieldsValid && pickupValid && dropValid && mounted) {
//       await widget.onNext();
//     }
//   }

//   @override
//   Widget build(BuildContext context) {
//     const blue = AppColors.primaryMain;
//     const yellow = AppColors.primaryButton;
//     return Scaffold(
//       backgroundColor: const Color(0xFFF4F4FA),
//       appBar: AppBar(
//         backgroundColor: blue,
//         foregroundColor: Colors.white,
//         title: const Text(
//           'Full Address Details',
//           style: TextStyle(fontWeight: FontWeight.w800),
//         ),
//       ),
//       body: ListView(
//         padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
//         children: [
//           const Text(
//             'Enter Address Details',
//             style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold),
//           ),
//           const SizedBox(height: 16),
//           _field(
//             'Delivery Address',
//             widget.addressController,
//             'Full address',
//             errorText: _addressError,
//             onChanged: (value) {
//               if (_addressError != null && value.trim().isNotEmpty) {
//                 setState(() => _addressError = null);
//               }
//               widget.onAddressChanged(value);
//             },
//           ),
//           _twoFields(
//             _field(
//               'Pickup House No',
//               widget.pickupHouseNumberController,
//               'Pickup house no',
//               errorText: _pickupHouseError,
//               onChanged: widget.onPickupHouseNumberChanged,
//             ),
//             _field(
//               'Drop House No',
//               widget.dropHouseNumberController,
//               'Drop house no',
//               errorText: _dropHouseError,
//               onChanged: widget.onDropHouseNumberChanged,
//             ),
//           ),
//           _twoFields(
//             _field(
//               'Approx. Weight (KG)',
//               widget.approximateWeightController,
//               'e.g. 2.5',
//               keyboardType: TextInputType.number,
//               errorText: _weightError,
//             ),
//             _field(
//               'City',
//               widget.cityController,
//               'City',
//               onChanged: widget.onCityChanged,
//               errorText: _cityError,
//             ),
//           ),
//           _twoFields(
//             _field(
//               'Pickup PIN',
//               widget.pickupPinController,
//               'Pickup PIN',
//               digitsOnly: true,
//               readOnly: true,
//               errorText: _pickupPinError,
//               onChanged: (value) {
//                 widget.onPickupPincodeChanged(value);
//                 if (value.length == 6) _validatePincode(value, pickup: true);
//               },
//             ),
//             _field(
//               'Drop PIN',
//               widget.dropPinController,
//               'Drop PIN',
//               digitsOnly: true,
//               errorText: _dropPinError,
//               onChanged: (value) {
//                 widget.onDropPincodeChanged(value);
//                 if (value.length == 6) _validatePincode(value, pickup: false);
//               },
//             ),
//           ),
//           const SizedBox(height: 28),
//           SizedBox(
//             height: 57,
//             child: ElevatedButton(
//               onPressed: _handleNext,
//               style: ElevatedButton.styleFrom(
//                 backgroundColor: yellow,
//                 foregroundColor: blue,
//                 elevation: 0,
//                 shape: RoundedRectangleBorder(
//                   borderRadius: BorderRadius.circular(16),
//                 ),
//               ),
//               child: const Text(
//                 'Save →',
//                 style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
//               ),
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _twoFields(Widget first, Widget second) => Padding(
//     padding: const EdgeInsets.only(top: 14),
//     child: Row(
//       children: [
//         Expanded(child: first),
//         const SizedBox(width: 10),
//         Expanded(child: second),
//       ],
//     ),
//   );

//   Widget _field(
//     String label,
//     TextEditingController controller,
//     String hint, {
//     TextInputType? keyboardType,
//     bool digitsOnly = false,
//     bool readOnly = false,
//     ValueChanged<String>? onChanged,
//     String? errorText,
//   }) => Column(
//     crossAxisAlignment: CrossAxisAlignment.start,
//     children: [
//       Text(
//         label.toUpperCase(),
//         style: const TextStyle(
//           fontSize: 11,
//           fontWeight: FontWeight.w800,
//           color: Color(0xFF475467),
//         ),
//       ),
//       const SizedBox(height: 6),
//       TextField(
//         controller: controller,
//         onChanged: onChanged,
//         readOnly: readOnly,
//         keyboardType: keyboardType,
//         maxLength: digitsOnly ? 6 : null,
//         inputFormatters: digitsOnly
//             ? [FilteringTextInputFormatter.digitsOnly]
//             : null,
//         decoration: InputDecoration(
//           hintText: hint,
//           counterText: '',
//           filled: true,
//           fillColor: Colors.white,
//           errorText: errorText,
//           border: OutlineInputBorder(
//             borderRadius: BorderRadius.circular(12),
//             borderSide: BorderSide.none,
//           ),
//         ),
//       ),
//     ],
//   );
// }
// import 'package:flutter/material.dart';
// import 'package:yogayog/confirmorder/confirm_order.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/core/services/national_service.dart';
// import 'package:yogayog/dashboard/dashboard_scren.dart';
// import 'package:yogayog/nationaldetails/provider/national_provider.dart';
// import 'package:provider/provider.dart';

// class ChooseCourier extends StatefulWidget {
//   const ChooseCourier({
//     super.key,
//     required this.approximateWeightKg,
//     required this.volumetricWeightKg,
//     this.rates,
//     this.orderPayload = const {},
//     this.origin = 'Kolkata',
//     this.destination = 'New Delhi',
//     this.onDropDetailsRequired,
//   });

//   final double approximateWeightKg;
//   final double volumetricWeightKg;
//   final String origin;
//   final String destination;
//   final NationalRateResponse? rates;
//   final Map<String, dynamic> orderPayload;
//   final VoidCallback? onDropDetailsRequired;

//   @override
//   State<ChooseCourier> createState() => _ChooseCourierState();
// }

// class _ChooseCourierState extends State<ChooseCourier> {
//   String? selectedCourier;
//   bool _isSubmittingPostPaid = false;

//   bool get _isPostPaid =>
//       widget.orderPayload['payment_mode']
//           ?.toString()
//           .trim()
//           .toLowerCase()
//           .replaceAll(RegExp(r'[\s_-]'), '') ==
//       'postpaid';

//   double get totalWeight {
//     return widget.approximateWeightKg >= widget.volumetricWeightKg
//         ? widget.approximateWeightKg
//         : widget.volumetricWeightKg;
//   }

//   List<NationalRate> get _displayRates {
//     final rates = [...?widget.rates?.rates];
//     rates.sort((a, b) => a.price.compareTo(b.price));
//     return rates;
//   }

//   @override
//   void initState() {
//     super.initState();
//     if (_isPostPaid) {
//       WidgetsBinding.instance.addPostFrameCallback((_) {
//         _autoCreatePostPaidOrder();
//       });
//     }
//   }

//   void _autoCreatePostPaidOrder() {
//     final rates = _displayRates;
//     if (_isSubmittingPostPaid || rates.isEmpty) return;
//     final rate = rates.first;
//     setState(() => selectedCourier = '0');
//     _createPostPaidOrder(
//       courierName: rate.carrierName,
//       courierCode: rate.serviceMode,
//       price: rate.price,
//       delivery: rate.deliveryTime.isEmpty
//           ? 'Delivery time unavailable'
//           : rate.deliveryTime,
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: const Color(0xFFF5F5FA),
//       body: SafeArea(
//         child: Column(
//           children: [
//             _header(),
//             _shipmentSummary(),
//             Expanded(
//               child: SingleChildScrollView(
//                 padding: const EdgeInsets.all(14),
//                 child: Column(
//                   crossAxisAlignment: CrossAxisAlignment.stretch,
//                   children: [
//                     Row(
//                       mainAxisAlignment: MainAxisAlignment.spaceBetween,
//                       children: [
//                         Text(
//                           '${widget.rates?.rates.length ?? 0} options available',
//                           style: TextStyle(
//                             color: Colors.grey.shade600,
//                             fontSize: 13,
//                           ),
//                         ),
//                         const Text(
//                           'Cheapest first',
//                           style: TextStyle(
//                             color: Color(0xFF172786),
//                             fontWeight: FontWeight.bold,
//                           ),
//                         ),
//                       ],
//                     ),
//                     const SizedBox(height: 12),

//                     if (widget.rates != null &&
//                         widget.rates!.rates.isNotEmpty) ...[
//                       for (
//                         var index = 0;
//                         index < _displayRates.length;
//                         index++
//                       )
//                         _courierCardFromRate(index),
//                     ] else ...[
//                       const Padding(
//                         padding: EdgeInsets.symmetric(vertical: 28),
//                         child: Center(
//                           child: Text(
//                             'No courier rates available',
//                             style: TextStyle(color: Colors.grey),
//                           ),
//                         ),
//                       ),
//                     ],

//                     const SizedBox(height: 12),
//                     _infoBanner(),
//                   ],
//                 ),
//               ),
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _courierCardFromRate(int index) {
//     final rate = _displayRates[index];
//     return Padding(
//       padding: const EdgeInsets.only(bottom: 12),
//       child: _courierCard(
//         selectionKey: '$index',
//         name: rate.carrierName,
//         code: rate.serviceMode,
//         totalPrice: rate.price,
//         color: _courierColor(index),
//         price: 'Rs ${rate.price.toStringAsFixed(2)}',
//         delivery: rate.deliveryTime.isEmpty
//             ? 'Delivery time unavailable'
//             : rate.deliveryTime,
//         note: widget.rates!.distance > 0
//             ? 'Zone ${widget.rates!.zone} • ${widget.rates!.distance.toStringAsFixed(2)} km'
//             : widget.rates!.zone.trim().isEmpty
//             ? ''
//             : 'Zone ${widget.rates!.zone}',
//         tags: [rate.serviceMode, 'Prepaid', 'Door Pickup'],
//         cheapest: index == 0,
//       ),
//     );
//   }

//   Widget _header() {
//     return Container(
//       width: double.infinity,
//       color: AppColors.primaryMain,
//       padding: const EdgeInsets.fromLTRB(20, 18, 20, 20),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Row(
//             children: [
//               InkWell(
//                 onTap: () => Navigator.pop(context),
//                 child: Container(
//                   width: 38,
//                   height: 38,
//                   decoration: BoxDecoration(
//                     color: Colors.white.withOpacity(.18),
//                     borderRadius: BorderRadius.circular(10),
//                   ),
//                   child: const Icon(Icons.arrow_back, color: Colors.white),
//                 ),
//               ),
//               const SizedBox(width: 12),
//               const Text(
//                 'Choose Courier',
//                 style: TextStyle(
//                   color: Colors.white,
//                   fontSize: 22,
//                   fontWeight: FontWeight.bold,
//                 ),
//               ),
//             ],
//           ),
//           const SizedBox(height: 4),
//           Text(
//             '${widget.origin} -> ${widget.destination} - '
//             '${totalWeight.toStringAsFixed(1)} kg',
//             style: const TextStyle(color: Color(0xFFB7BCE0), fontSize: 14),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _shipmentSummary() {
//     return Container(
//       color: Colors.white,
//       padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
//       child: Row(
//         children: [
//           const Text(
//             'PACKAGE',
//             style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
//           ),
//           const SizedBox(width: 8),
//           Expanded(
//             child: Column(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 Text(
//                   '${totalWeight.toStringAsFixed(1)} kg - Express',
//                   style: const TextStyle(
//                     color: Color(0xFF172786),
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),
//                 Text(
//                   '${widget.origin} -> ${widget.destination}',
//                   style: TextStyle(color: Colors.grey.shade600, fontSize: 12),
//                 ),
//               ],
//             ),
//           ),
//           TextButton(
//             onPressed: () => Navigator.pop(context),
//             child: const Text('Edit'),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _courierCard({
//     String? selectionKey,
//     required String name,
//     required String code,
//     required double totalPrice,
//     required Color color,
//     required String price,
//     required String delivery,
//     required String note,
//     required List<String> tags,
//     bool cheapest = false,
//   }) {
//     final cardSelectionKey = selectionKey ?? '$name::$code';
//     final isSelected = selectedCourier == cardSelectionKey;

//     return GestureDetector(
//       onTap: _isSubmittingPostPaid
//           ? null
//           : () {
//               setState(() {
//                 selectedCourier = cardSelectionKey;
//               });

//               if (_isPostPaid) {
//                 _createPostPaidOrder(
//                   courierName: name,
//                   courierCode: code,
//                   price: totalPrice,
//                   delivery: delivery,
//                 );
//                 return;
//               }

//               Navigator.push(
//                 context,
//                 MaterialPageRoute(
//                   builder: (_) => ConfirmOrder(
//                     courierName: name,
//                     courierCode: code,
//                     serviceName: 'Express',
//                     origin: widget.origin,
//                     destination: widget.destination,
//                     weightKg: totalWeight,
//                     total: totalPrice,
//                     deliveryDate: delivery,
//                     orderPayload: {
//                       ...widget.orderPayload,
//                       'price': totalPrice,
//                       'service_id': 4,
//                       'sub_service_id': 5,
//                     },
//                     onDropDetailsRequired: widget.onDropDetailsRequired,
//                   ),
//                 ),
//               );
//             },
//       child: Container(
//         padding: const EdgeInsets.all(7),
//         decoration: BoxDecoration(
//           color: Colors.white,
//           borderRadius: BorderRadius.circular(18),
//           border: Border.all(
//             color: isSelected
//                 ? const Color(0xFF172786)
//                 : cheapest
//                 ? const Color(0xFFFFB800)
//                 : Colors.transparent,
//             width: cheapest || isSelected ? 1.8 : 0,
//           ),
//           boxShadow: const [
//             BoxShadow(
//               color: Color(0x15000000),
//               blurRadius: 8,
//               offset: Offset(0, 3),
//             ),
//           ],
//         ),
//         child: Column(
//           children: [
//             if (cheapest)
//               Align(
//                 alignment: Alignment.centerLeft,
//                 child: Container(
//                   padding: const EdgeInsets.symmetric(
//                     horizontal: 10,
//                     vertical: 4,
//                   ),
//                   color: const Color(0xFFFFC400),
//                   child: const Text(
//                     'CHEAPEST',
//                     style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold),
//                   ),
//                 ),
//               ),
//             const SizedBox(height: 2),
//             Row(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 Container(
//                   width: 40,
//                   height: 40,
//                   alignment: Alignment.center,
//                   decoration: BoxDecoration(
//                     color: color,
//                     borderRadius: BorderRadius.circular(14),
//                   ),
//                   child: FittedBox(
//                     fit: BoxFit.scaleDown,
//                     child: Text(
//                       code,
//                       maxLines: 1,
//                       overflow: TextOverflow.clip,
//                       style: const TextStyle(
//                         color: Colors.white,
//                         fontSize: 10,
//                         fontWeight: FontWeight.bold,
//                       ),
//                     ),
//                   ),
//                 ),
//                 const SizedBox(width: 8),
//                 Expanded(
//                   child: Column(
//                     crossAxisAlignment: CrossAxisAlignment.start,
//                     children: [
//                       Text(
//                         name,
//                         style: const TextStyle(
//                           fontSize: 16,
//                           fontWeight: FontWeight.bold,
//                         ),
//                       ),
//                       const SizedBox(height: 2),
//                       Text(
//                         delivery,
//                         style: TextStyle(
//                           color: Colors.grey.shade600,
//                           fontSize: 12,
//                         ),
//                       ),
//                     ],
//                   ),
//                 ),
//                 Text(
//                   price,
//                   style: const TextStyle(
//                     color: Color(0xFF172786),
//                     fontSize: 20,
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),
//               ],
//             ),
//             const SizedBox(height: 5),
//             Align(
//               alignment: Alignment.centerLeft,
//               child: Wrap(
//                 spacing: 6,
//                 runSpacing: 6,
//                 children: tags.map(_tag).toList(),
//               ),
//             ),
//             const SizedBox(height: 5),
//             const Divider(),
//             Row(
//               children: [
//                 Expanded(
//                   child: Text(
//                     note,
//                     style: TextStyle(color: Colors.grey.shade600, fontSize: 12),
//                   ),
//                 ),
//                 Text(
//                   isSelected ? 'Selected' : 'Select ->',
//                   style: const TextStyle(
//                     color: Color(0xFF172786),
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),
//               ],
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Future<void> _createPostPaidOrder({
//     required String courierName,
//     required String courierCode,
//     required double price,
//     required String delivery,
//   }) async {
//     setState(() => _isSubmittingPostPaid = true);
//     await Future<void>.delayed(const Duration(seconds: 2));
//     if (!mounted) return;

//     final payload = <String, dynamic>{
//       ...widget.orderPayload,
//       'price': price,
//       'service_id': 4,
//       'sub_service_id': 5,
//       'payment_mode': 'Post-Paid',
//       'courier_name': courierName,
//       'courier_code': courierCode,
//       'delivery_date': delivery,
//     };
//     final order = await context.read<NationalProvider>().createPostpaidOrder(
//       payload: payload,
//     );
//     if (!mounted) return;

//     if (order == null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(
//           content: Text(
//             context.read<NationalProvider>().errorMessage ??
//                 'Unable to create post-paid order',
//           ),
//         ),
//       );
//       setState(() => _isSubmittingPostPaid = false);
//       return;
//     }

//     Navigator.of(context).pushAndRemoveUntil(
//       MaterialPageRoute(builder: (_) => const Dashboard()),
//       (route) => false,
//     );
//   }

//   Widget _tag(String text) {
//     return Container(
//       padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
//       decoration: BoxDecoration(
//         color: const Color(0xFFE6F8E8),
//         borderRadius: BorderRadius.circular(10),
//       ),
//       child: Text(
//         text,
//         style: const TextStyle(color: Color(0xFF23752E), fontSize: 11),
//       ),
//     );
//   }

//   Color _courierColor(int index) {
//     const colors = [
//       Color(0xFFFF424A),
//       Color(0xFFFF6D12),
//       Color(0xFF2345B7),
//       Color(0xFF168A5B),
//     ];
//     return colors[index % colors.length];
//   }

//   Widget _infoBanner() {
//     return Container(
//       padding: const EdgeInsets.all(12),
//       decoration: BoxDecoration(
//         color: const Color(0xFFEFF0FF),
//         borderRadius: BorderRadius.circular(12),
//       ),
//       child: const Text(
//         'All prices include 18% GST. Fuel surcharge and '
//         'additional fees may apply.',
//         style: TextStyle(color: Color(0xFF172786), fontSize: 12),
//       ),
//     );
//   }
// }
// import 'dart:async';

// import 'package:flutter/material.dart';
// import 'package:yogayog/Payment/Payment_wallet_national_Screen.dart';
// import 'package:yogayog/Payment/payment_national_screen.dart';
// import 'package:yogayog/Payment/payment_screen.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/core/services/viewledger_service.dart';

// class ConfirmOrder extends StatefulWidget {
//   const ConfirmOrder({
//     super.key,
//     this.courierName = 'Delhivery',
//     this.courierCode = 'DLVRY',
//     this.serviceName = 'Express',
//     this.origin = '',
//     this.destination = '',
//     this.receiverName = '',
//     this.weightKg = 5.2,
//     this.freight = 215,
//     this.fuelSurcharge = 18,
//     this.gst = 65,
//     this.total = 298,
//     this.deliveryDate = 'Delivery in 3-4 days',
//     this.orderPayload = const {},
//     this.onDropDetailsRequired,
//   });

//   final String courierName;
//   final String courierCode;
//   final String serviceName;
//   final String origin;
//   final String destination;
//   final String receiverName;
//   final double weightKg;
//   final double freight;
//   final double fuelSurcharge;
//   final double gst;
//   final double total;
//   final String deliveryDate;
//   final Map<String, dynamic> orderPayload;
//   final VoidCallback? onDropDetailsRequired;

//   @override
//   State<ConfirmOrder> createState() => _ConfirmOrderState();
// }

// class _ConfirmOrderState extends State<ConfirmOrder> {
//   final instructionController = TextEditingController();
//   late final TextEditingController _dropNameController;
//   late final TextEditingController _dropPhoneController;
//   late final TextEditingController _dropHouseController;
//   bool _isCheckingWallet = false;
//   Timer? _dropDetailsTimer;
//   bool _dropDetailsRedirected = false;

//   String get _displayServiceName {
//     final code = widget.courierCode.trim();
//     final normalizedCode = code.toLowerCase();
//     return normalizedCode == 'express' || normalizedCode == 'surface'
//         ? code
//         : widget.serviceName;
//   }

//   bool get _hasValidChargeBreakdown =>
//       (widget.freight + widget.fuelSurcharge + widget.gst - widget.total).abs() <
//       0.01;

//   double get _displayFreight =>
//       _hasValidChargeBreakdown ? widget.freight : widget.total;

//   double get _displayFuelSurcharge =>
//       _hasValidChargeBreakdown ? widget.fuelSurcharge : 0;

//   double get _displayGst => _hasValidChargeBreakdown ? widget.gst : 0;

//   Map<String, dynamic> get _pickup {
//     final value = widget.orderPayload['pickup'];
//     return value is Map ? Map<String, dynamic>.from(value) : {};
//   }

//   Map<String, dynamic> get _drop {
//     final value = widget.orderPayload['drop'];
//     return value is Map ? Map<String, dynamic>.from(value) : {};
//   }

//   String _value(Map<String, dynamic> data, String key) {
//     return data[key]?.toString().trim() ?? '';
//   }

//   String _locationText(Map<String, dynamic> data, String fallback) {
//     final house = _value(data, 'house_numb').isNotEmpty
//         ? _value(data, 'house_numb')
//         : _value(data, 'house_no');
//     final parts = [
//       house,
//       _value(data, 'address'),
//       _value(data, 'city'),
//       _value(data, 'district'),
//       _value(data, 'state'),
//       _value(data, 'pincode').isNotEmpty
//           ? 'PIN ${_value(data, 'pincode')}'
//           : _value(data, 'pin').isNotEmpty
//           ? 'PIN ${_value(data, 'pin')}'
//           : '',
//     ].where((part) => part.isNotEmpty).toList();
//     return parts.isEmpty ? fallback : parts.join(', ');
//   }

//   @override
//   void initState() {
//     super.initState();
//     final drop = _drop;
//     _dropNameController = TextEditingController(
//       text: _value(drop, 'name').isNotEmpty
//           ? _value(drop, 'name')
//           : widget.receiverName,
//     );
//     _dropPhoneController = TextEditingController(text: _value(drop, 'mobile'));
//     _dropHouseController = TextEditingController(
//       text: _value(drop, 'house_no').isNotEmpty
//           ? _value(drop, 'house_no')
//           : _value(drop, 'house_numb'),
//     );
//     final hasMissingDropDetails =
//         _dropNameController.text.trim().isEmpty ||
//         _dropPhoneController.text.trim().isEmpty ||
//         _dropHouseController.text.trim().isEmpty;
//     if (hasMissingDropDetails) {
//       _dropDetailsTimer = Timer(const Duration(seconds: 5), () {
//         unawaited(_returnToDropDetails());
//       });
//     }
//   }

//   @override
//   void dispose() {
//     _dropDetailsTimer?.cancel();
//     instructionController.dispose();
//     _dropNameController.dispose();
//     _dropPhoneController.dispose();
//     _dropHouseController.dispose();
//     super.dispose();
//   }

//   void _showValidationMessage(String message) {
//     ScaffoldMessenger.of(context)
//       ..hideCurrentSnackBar()
//       ..showSnackBar(SnackBar(content: Text(message)));
//   }

//   Future<void> _proceedToPayment() async {
//     if (_isCheckingWallet) return;

//     final dropName = _dropNameController.text.trim();
//     final dropPhone = _dropPhoneController.text.trim();
//     final dropHouseNo = _dropHouseController.text.trim();

//     if (dropName.isEmpty || dropPhone.isEmpty || dropHouseNo.isEmpty) {
//       await _returnToDropDetails();
//       return;
//     }

//     if (dropName.isEmpty) {
//       _showValidationMessage('Please enter Drop Name');
//       return;
//     }
//     if (dropPhone.isEmpty) {
//       _showValidationMessage('Please enter Drop Phone Number');
//       return;
//     }
//     if (!RegExp(r'^[0-9]{10}$').hasMatch(dropPhone)) {
//       _showValidationMessage('Please enter a valid 10-digit phone number');
//       return;
//     }
//     if (dropHouseNo.isEmpty) {
//       _showValidationMessage('Please enter Drop House No');
//       return;
//     }

//     final dropValue = widget.orderPayload['drop'];
//     final drop = dropValue is Map
//         ? Map<String, dynamic>.from(dropValue)
//         : <String, dynamic>{};
//     drop['name'] = dropName;
//     drop['mobile'] = dropPhone;
//     // The domestic order payload uses house_no. Keep house_numb in sync for
//     // flows that use that legacy key.
//     drop['house_no'] = dropHouseNo;
//     drop['house_numb'] = dropHouseNo;
//     widget.orderPayload['drop'] = drop;

//     setState(() => _isCheckingWallet = true);

//     final orderPayload = <String, dynamic>{
//       ...widget.orderPayload,
//       'price': widget.total,
//     };

//     try {
//       final ledger = await ViewledgerService().getLedger();
//       if (!mounted) return;

//       if (ledger.currentBalance >= widget.total) {
//         orderPayload['payment_method'] = 'WALLET';
//         Navigator.push(
//           context,
//           MaterialPageRoute(
//             builder: (_) => PaymentWalletNationalScreen(
//               amount: widget.total,
//               currentBalance: ledger.currentBalance,
//               orderPayload: orderPayload,
//             ),
//           ),
//         );
//       } else {
//         Navigator.push(
//           context,
//           MaterialPageRoute(
//             builder: (_) => PaymentNationalScreen(
//               amount: widget.total,
//               orderPayload: orderPayload,
//             ),
//           ),
//         );
//       }
//     } on ViewledgerException catch (error) {
//       if (!mounted) return;
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(content: Text('${error.message}. Opening payment.')),
//       );
//       Navigator.push(
//         context,
//         MaterialPageRoute(
//           builder: (_) => PaymentNationalScreen(
//             amount: widget.total,
//             orderPayload: orderPayload,
//           ),
//         ),
//       );
//     } finally {
//       if (mounted) setState(() => _isCheckingWallet = false);
//     }
//   }

//   Future<void> _returnToDropDetails() async {
//     if (!mounted || _dropDetailsRedirected) return;
//     _dropDetailsRedirected = true;
//     _dropDetailsTimer?.cancel();
//     await showDialog<void>(
//       context: context,
//       builder: (dialogContext) => AlertDialog(
//         title: const Text('Drop details missing'),
//         content: const Text(
//           'Please complete Drop Name, Phone Number and House No.',
//         ),
//         actions: [
//           TextButton(
//             onPressed: () => Navigator.pop(dialogContext),
//             child: const Text('OK'),
//           ),
//         ],
//       ),
//     );
//     if (mounted) widget.onDropDetailsRequired?.call();
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: const Color(0xFFF4F4FA),
//       body: SafeArea(
//         child: Column(
//           children: [
//             _header(),
//             Expanded(
//               child: SingleChildScrollView(
//                 padding: const EdgeInsets.fromLTRB(16, 14, 16, 100),
//                 child: Column(
//                   crossAxisAlignment: CrossAxisAlignment.start,
//                   children: [
//                     _courierSummary(),
//                     const SizedBox(height: 14),
//                     _priceDetails(),
//                     const SizedBox(height: 14),
//                     _dropDetails(),
//                     const SizedBox(height: 14),
//                     // const SizedBox(height: 14),
//                     // _notice(),
//                     // const SizedBox(height: 16),
//                     // const Text(
//                     //   'DELIVERY INSTRUCTIONS (OPTIONAL)',
//                     //   style: TextStyle(
//                     //     color: Color(0xFF6B6B73),
//                     //     fontSize: 12,
//                     //     fontWeight: FontWeight.bold,
//                     //   ),
//                     // ),
//                     // const SizedBox(height: 7),
//                     // TextField(
//                     //   controller: instructionController,
//                     //   maxLines: 3,
//                     //   decoration: InputDecoration(
//                     //     hintText: 'e.g. Fragile, call before delivery',
//                     //     filled: true,
//                     //     fillColor: Colors.white,
//                     //     border: OutlineInputBorder(
//                     //       borderRadius: BorderRadius.circular(15),
//                     //       borderSide: BorderSide.none,
//                     //     ),
//                     //   ),
//                     // ),
//                   ],
//                 ),
//               ),
//             ),
//           ],
//         ),
//       ),
//       bottomNavigationBar: _confirmButton(),
//     );
//   }

//   Widget _header() {
//     return Container(
//       width: double.infinity,
//       color: AppColors.primaryMain,
//       padding: const EdgeInsets.fromLTRB(20, 18, 20, 20),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Row(
//             children: [
//               InkWell(
//                 onTap: () => Navigator.pop(context),
//                 child: Container(
//                   width: 38,
//                   height: 38,
//                   decoration: BoxDecoration(
//                     color: Colors.white.withOpacity(.18),
//                     borderRadius: BorderRadius.circular(10),
//                   ),
//                   child: const Icon(Icons.arrow_back, color: Colors.white),
//                 ),
//               ),
//               const SizedBox(width: 12),
//               const Text(
//                 'Confirm Order',
//                 style: TextStyle(
//                   color: Colors.white,
//                   fontSize: 22,
//                   fontWeight: FontWeight.bold,
//                 ),
//               ),
//             ],
//           ),
//           const SizedBox(height: 3),
//           Text(
//             '${widget.courierName} - $_displayServiceName',
//             style: const TextStyle(color: Color(0xFFB7BCE0)),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _courierSummary() {
//     return _card(
//       Row(
//         children: [
//           Container(
//             width: 44,
//             height: 44,
//             alignment: Alignment.center,
//             decoration: BoxDecoration(
//               color: const Color(0xFFFF424A),
//               borderRadius: BorderRadius.circular(13),
//             ),
//             child: Text(
//               widget.courierCode,
//               textAlign: TextAlign.center,
//               style: const TextStyle(
//                 color: Colors.white,
//                 fontSize: 10,
//                 fontWeight: FontWeight.bold,
//               ),
//             ),
//           ),
//           const SizedBox(width: 14),
//           Expanded(
//             child: Column(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 Text(
//                   widget.courierName,
//                   style: const TextStyle(
//                     fontSize: 16,
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),
//                 Text(
//                   widget.deliveryDate,
//                   style: TextStyle(color: Colors.grey.shade600, fontSize: 12),
//                 ),
//               ],
//             ),
//           ),
//           _badge('Cheapest', const Color(0xFFE3F7E7)),
//         ],
//       ),
//     );
//   }

//   Widget _priceDetails() {
//     return _card(
//       Theme(
//         data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
//         child: ExpansionTile(
//           tilePadding: EdgeInsets.zero,
//           childrenPadding: EdgeInsets.zero,
//           initiallyExpanded: false,
//           title: const Text(
//             'Order Details',
//             style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
//           ),
//           subtitle: Text(
//             'Total: Rs ${widget.total.toStringAsFixed(2)}',
//             style: const TextStyle(color: Color(0xFF172786)),
//           ),
//           children: [
//             _row('Pickup location', _locationText(_pickup, widget.origin)),
//             _row('Pickup name', _value(_pickup, 'name')),
//             _row('Pickup phone', _value(_pickup, 'mobile')),
//             _row('Drop location', _locationText(_drop, widget.destination)),
//             _row('Drop name', _value(_drop, 'name')),
//             _row('Drop phone', _value(_drop, 'mobile')),
//             _row('Courier', '${widget.courierName} $_displayServiceName'),
//             _row('Weight', '${widget.weightKg.toStringAsFixed(1)} kg'),
//             _row('Freight', 'Rs ${_displayFreight.toStringAsFixed(2)}'),
//             _row(
//               'Fuel Surcharge',
//               'Rs ${_displayFuelSurcharge.toStringAsFixed(2)}',
//             ),
//             _row('GST (18%)', 'Rs ${_displayGst.toStringAsFixed(2)}'),
//             const Divider(),
//             _row(
//               'Total',
//               'Rs ${widget.total.toStringAsFixed(2)}',
//               bold: true,
//               color: const Color(0xFF172786),
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _dropDetails() {
//     return _card(
//       Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           const Text(
//             'DROP DETAILS',
//             style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
//           ),
//           const SizedBox(height: 9),
//           _dropField(
//             controller: _dropNameController,
//             hintText: 'Drop Name',
//             icon: Icons.person_outline,
//             textCapitalization: TextCapitalization.words,
//           ),
//           const SizedBox(height: 8),
//           _dropField(
//             controller: _dropPhoneController,
//             hintText: 'Drop Phone Number',
//             icon: Icons.phone_outlined,
//             keyboardType: TextInputType.phone,
//             maxLength: 10,
//           ),
//           const SizedBox(height: 8),
//           _dropField(
//             controller: _dropHouseController,
//             hintText: 'Drop House No',
//             icon: Icons.home_outlined,
//             textCapitalization: TextCapitalization.words,
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _dropField({
//     required TextEditingController controller,
//     required String hintText,
//     required IconData icon,
//     TextInputType? keyboardType,
//     TextCapitalization textCapitalization = TextCapitalization.none,
//     int? maxLength,
//   }) {
//     return TextField(
//       controller: controller,
//       readOnly: true,
//       showCursor: false,
//       keyboardType: keyboardType,
//       textCapitalization: textCapitalization,
//       maxLength: maxLength,
//       decoration: InputDecoration(
//         counterText: '',
//         hintText: hintText,
//         hintStyle: TextStyle(color: Colors.grey.shade500, fontSize: 12),
//         prefixIcon: Icon(icon, size: 19, color: Colors.black87),
//         filled: true,
//         fillColor: const Color(0xFFF7F7F9),
//         contentPadding: const EdgeInsets.symmetric(vertical: 16),
//         border: OutlineInputBorder(
//           borderRadius: BorderRadius.circular(11),
//           borderSide: BorderSide.none,
//         ),
//         enabledBorder: OutlineInputBorder(
//           borderRadius: BorderRadius.circular(11),
//           borderSide: const BorderSide(color: Color(0xFFE6E6EB)),
//         ),
//         focusedBorder: OutlineInputBorder(
//           borderRadius: BorderRadius.circular(11),
//           borderSide: const BorderSide(color: Color(0xFF172786)),
//         ),
//       ),
//     );
//   }

//   Widget _row(String label, String value, {bool bold = false, Color? color}) {
//     return Padding(
//       padding: const EdgeInsets.symmetric(vertical: 7),
//       child: Row(
//         children: [
//           SizedBox(
//             width: 120,
//             child: Text(
//               label,
//               style: TextStyle(
//                 color: bold ? Colors.black : Colors.grey.shade600,
//                 fontWeight: bold ? FontWeight.bold : FontWeight.normal,
//                 fontSize: bold ? 16 : 14,
//               ),
//             ),
//           ),
//           const SizedBox(width: 12),
//           Expanded(
//             child: Text(
//               value.isEmpty ? '—' : value,
//               textAlign: TextAlign.left,
//               maxLines: 2,
//               overflow: TextOverflow.ellipsis,
//               style: TextStyle(
//                 color: color ?? Colors.black,
//                 fontWeight: FontWeight.bold,
//                 fontSize: bold ? 20 : 14,
//               ),
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _notice() {
//     return Container(
//       width: double.infinity,
//       padding: const EdgeInsets.all(13),
//       decoration: BoxDecoration(
//         color: const Color(0xFFEFF0FF),
//         borderRadius: BorderRadius.circular(12),
//       ),
//       child: const Text(
//         'AWB number and tracking link will be sent via SMS '
//         'after pickup is scheduled.',
//         style: TextStyle(color: Color(0xFF172786), fontSize: 12),
//       ),
//     );
//   }

//   Widget _card(Widget child) {
//     return Container(
//       padding: const EdgeInsets.all(16),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(17),
//         boxShadow: const [
//           BoxShadow(
//             color: Color(0x10000000),
//             blurRadius: 8,
//             offset: Offset(0, 3),
//           ),
//         ],
//       ),
//       child: child,
//     );
//   }

//   Widget _badge(String text, Color color) {
//     return Container(
//       padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
//       decoration: BoxDecoration(
//         color: color,
//         borderRadius: BorderRadius.circular(15),
//       ),
//       child: Text(
//         text,
//         style: const TextStyle(
//           color: Color(0xFF23822E),
//           fontWeight: FontWeight.bold,
//           fontSize: 12,
//         ),
//       ),
//     );
//   }

//   Widget _confirmButton() {
//     return SafeArea(
//       child: Padding(
//         padding: const EdgeInsets.fromLTRB(10, 8, 10, 12),
//         child: Column(
//           mainAxisSize: MainAxisSize.min,
//           children: [
//             // _commissionCard(),
//             // const SizedBox(height: 10),
//             // _documentNotice(),
//             const SizedBox(height: 12),
//             Row(
//               children: [
//                 // Expanded(
//                 //   child: SizedBox(
//                 //     height: 80,
//                 //     child: OutlinedButton.icon(
//                 //       onPressed: () {
//                 //         ScaffoldMessenger.of(context).showSnackBar(
//                 //           const SnackBar(
//                 //             content: Text('Document checklist is ready.'),
//                 //           ),
//                 //         );
//                 //       },
//                 //       icon: const Text('📄', style: TextStyle(fontSize: 20)),
//                 //       label: const Text(
//                 //         'Check Docs',
//                 //         style: TextStyle(
//                 //           color: AppColors.primaryMain,
//                 //           fontSize: 17,
//                 //           fontWeight: FontWeight.w800,
//                 //         ),
//                 //       ),
//                 //       style: OutlinedButton.styleFrom(
//                 //         backgroundColor: const Color(0xFFE8F5EF),
//                 //         side: BorderSide.none,
//                 //         shape: RoundedRectangleBorder(
//                 //           borderRadius: BorderRadius.circular(15),
//                 //         ),
//                 //       ),
//                 //     ),
//                 //   ),
//                 // ),
//                 // const SizedBox(width: 10),
//                 Expanded(
//                   child: SizedBox(
//                     height: 60,
//                     child: ElevatedButton(
//                       onPressed: _isCheckingWallet ? null : _proceedToPayment,
//                       style: ElevatedButton.styleFrom(
//                         backgroundColor: const Color(0xFFFFC400),
//                         foregroundColor: Colors.black,
//                         elevation: 0,
//                         shape: RoundedRectangleBorder(
//                           borderRadius: BorderRadius.circular(15),
//                         ),
//                       ),
//                       child: _isCheckingWallet
//                           ? const SizedBox(
//                               width: 24,
//                               height: 24,
//                               child: CircularProgressIndicator(strokeWidth: 2),
//                             )
//                           : const Text(
//                               'Confirm Booking',
//                               textAlign: TextAlign.center,
//                               style: TextStyle(
//                                 fontSize: 17,
//                                 fontWeight: FontWeight.w800,
//                               ),
//                             ),
//                     ),
//                   ),
//                 ),
//               ],
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _commissionCard() {
//     return Container(
//       width: double.infinity,
//       padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
//       decoration: BoxDecoration(
//         color: const Color(0xFF0B8048),
//         borderRadius: BorderRadius.circular(16),
//       ),
//       child: Row(
//         children: [
//           const Expanded(
//             child: Column(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 Text(
//                   'YOUR COMMISSION',
//                   style: TextStyle(
//                     color: Color(0xFFB8DDC8),
//                     fontSize: 11,
//                     fontWeight: FontWeight.w700,
//                     letterSpacing: .5,
//                   ),
//                 ),
//                 SizedBox(height: 3),
//                 Text(
//                   '₹89.00',
//                   style: TextStyle(
//                     color: AppColors.primaryButton,
//                     fontSize: 27,
//                     fontWeight: FontWeight.w900,
//                   ),
//                 ),
//                 Text(
//                   '8% · Credited after delivery',
//                   style: TextStyle(color: Color(0xFFB8DDC8), fontSize: 11),
//                 ),
//               ],
//             ),
//           ),
//           Container(
//             width: 43,
//             height: 43,
//             alignment: Alignment.center,
//             decoration: const BoxDecoration(
//               color: AppColors.primaryButton,
//               shape: BoxShape.circle,
//             ),
//             child: const Text('💰', style: TextStyle(fontSize: 23)),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _documentNotice() {
//     return Container(
//       width: double.infinity,
//       padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
//       decoration: BoxDecoration(
//         color: const Color(0xFFE8F5EF),
//         border: Border.all(color: const Color(0xFFB5DCC7)),
//         borderRadius: BorderRadius.circular(12),
//       ),
//       child: const Text(
//         '📋 Ensure customer has signed the Consignment\nNote. Check required docs before rider pickup.',
//         style: TextStyle(
//           color: AppColors.primaryMain,
//           fontSize: 12,
//           height: 1.4,
//         ),
//       ),
//     );
//   }
// }
// import 'package:flutter/material.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/bookingsuccess/bookingsuccess.dart';
// import 'package:yogayog/Payment/provider/payment_national_provider.dart';
// import 'package:provider/provider.dart';
// import 'package:billdesk_sdk/sdk.dart';
// import 'package:yogayog/core/services/payment_national_service.dart';
// import 'package:yogayog/core/services/payment_service.dart';

// class PaymentNationalScreen extends StatefulWidget {
//   const PaymentNationalScreen({
//     super.key,
//     this.amount = 149,
//     this.orderPayload = const {},
//   });

//   final double amount;
//   final Map<String, dynamic> orderPayload;

//   @override
//   State<PaymentNationalScreen> createState() => _PaymentNationalScreenState();
// }

// class _PaymentNationalScreenState extends State<PaymentNationalScreen> {
//   String? selectedMethod;
//   bool _orderCreationStarted = false;

//   Future<void> _processPayment() async {
//     if (selectedMethod == null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         const SnackBar(content: Text('Please select a payment method')),
//       );
//       return;
//     }
//     final isCashOnDelivery =
//         selectedMethod == 'Cash on Delivery - Pickup' ||
//         selectedMethod == 'Cash on Delivery - Drop';
//     final payload = Map<String, dynamic>.from(widget.orderPayload)
//       ..['payment_method'] = isCashOnDelivery ? 'COD' : 'ONLINE';
//     if (isCashOnDelivery) {
//       await _createNationalOrder(payload);
//       return;
//     }
//     // The only remaining method is online UPI payment.
//     payload['amount'] = 0.02;
//     // payload['amount'] = widget.amount;

//     final payment = await context
//         .read<PaymentNationalProvider>()
//         .createBillDeskPayment(payload: payload);
//     if (!mounted) return;
//     if (payment == null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(
//           content: Text(
//             context.read<PaymentNationalProvider>().errorMessage ??
//                 'Unable to initialize BillDesk payment',
//           ),
//         ),
//       );
//       return;
//     }
//     _openBillDesk(payment, orderPayload: payload);
//   }

//   Future<void> _createNationalOrder(Map<String, dynamic> payload) async {
//     final order = await context.read<PaymentNationalProvider>().createOrder(
//       payload: payload,
//     );
//     if (!mounted) return;
//     if (order == null) {
//       final message =
//           context.read<PaymentNationalProvider>().errorMessage ??
//           'Unable to create order';
//       ScaffoldMessenger.of(
//         context,
//       ).showSnackBar(SnackBar(content: Text(message)));
//       return;
//     }
//     Navigator.of(context).pushAndRemoveUntil(
//       MaterialPageRoute(builder: (_) => BookingSuccess(order: order)),
//       (route) => false,
//     );
//   }

//   void _openBillDesk(
//     BillDeskPaymentResponse payment, {
//     required Map<String, dynamic> orderPayload,
//   }) {
//     final config = SdkConfig(
//       sdkConfigJson: SdkConfiguration(
//         {
//           'authToken': payment.authToken,
//           'merchantId': payment.merchantId,
//           'bdOrderId': payment.billDeskOrderId,
//           'childWindow': false,
//         },
//         FlowType.payments,
//         '',
//         null,
//       ),
//       responseHandler: _BillDeskResponseHandler(
//         onSuccess: () => _createOrderAfterPayment(orderPayload),
//         onFailure: () {
//           if (!mounted) return;
//           ScaffoldMessenger.of(context).showSnackBar(
//             const SnackBar(content: Text('BillDesk payment was cancelled')),
//           );
//         },
//       ),
//       isUATEnv: false,
//     );
//     SdkWebView.openSdkWebView(config, context);
//   }

//   Future<void> _createOrderAfterPayment(
//     Map<String, dynamic> orderPayload,
//   ) async {
//     // BillDesk can deliver more than one terminal callback while closing the
//     // web view. Only the first one is allowed to create the order.
//     if (_orderCreationStarted || !mounted) return;
//     _orderCreationStarted = true;
//     final order = await context.read<PaymentNationalProvider>().createOrder(
//       payload: orderPayload,
//     );
//     if (!mounted) return;
//     if (order == null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(
//           content: Text(
//             context.read<PaymentNationalProvider>().errorMessage ??
//                 'Payment succeeded, but order creation failed',
//           ),
//         ),
//       );
//       return;
//     }
//     Navigator.of(context).pushAndRemoveUntil(
//       MaterialPageRoute(builder: (_) => BookingSuccess(order: order)),
//       (route) => false,
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: const Color(0xFFF4F4FA),
//       body: SafeArea(
//         child: Column(
//           children: [
//             _header(),
//             Expanded(
//               child: ListView(
//                 padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
//                 children: [
//                   _securityNotice(),
//                   const SizedBox(height: 16),
//                   const Text(
//                     'Select Payment Method',
//                     style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
//                   ),
//                   const SizedBox(height: 14),
//                   _paymentMethods(),
//                 ],
//               ),
//             ),
//           ],
//         ),
//       ),
//       bottomNavigationBar: SafeArea(
//         child: Padding(
//           padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
//           child: SizedBox(
//             width: double.infinity,
//             height: 56,
//             child: ElevatedButton(
//               onPressed: context.watch<PaymentNationalProvider>().isLoading
//                   ? null
//                   : _processPayment,
//               style: ElevatedButton.styleFrom(
//                 backgroundColor: AppColors.primaryButton,
//                 foregroundColor: Colors.black,
//                 elevation: 0,
//                 shape: RoundedRectangleBorder(
//                   borderRadius: BorderRadius.circular(15),
//                 ),
//                 textStyle: const TextStyle(
//                   fontSize: 17,
//                   fontWeight: FontWeight.w800,
//                 ),
//               ),
//               child: context.watch<PaymentNationalProvider>().isLoading
//                   ? const SizedBox(
//                       width: 24,
//                       height: 24,
//                       child: CircularProgressIndicator(strokeWidth: 2),
//                     )
//                   : const Text('Process Payment →'),
//             ),
//           ),
//         ),
//       ),
//     );
//   }

//   Widget _header() {
//     return Container(
//       width: double.infinity,
//       color: AppColors.primaryMain,
//       padding: const EdgeInsets.fromLTRB(20, 18, 20, 22),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Row(
//             children: [
//               InkWell(
//                 onTap: () => Navigator.pop(context),
//                 child: Container(
//                   width: 38,
//                   height: 38,
//                   decoration: BoxDecoration(
//                     color: Colors.white.withOpacity(.18),
//                     borderRadius: BorderRadius.circular(10),
//                   ),
//                   child: const Icon(Icons.arrow_back, color: Colors.white),
//                 ),
//               ),
//               const SizedBox(width: 12),
//               const Text(
//                 'Payment',
//                 style: TextStyle(
//                   color: Colors.white,
//                   fontSize: 22,
//                   fontWeight: FontWeight.bold,
//                 ),
//               ),
//             ],
//           ),
//           const SizedBox(height: 3),
//           const Text(
//             'Secured by BillDesk',
//             style: TextStyle(color: Color(0xFFB7BCE0), fontSize: 14),
//           ),
//           const SizedBox(height: 14),
//           Container(
//             width: double.infinity,
//             padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
//             decoration: BoxDecoration(
//               color: const Color(0xFF303B9D),
//               borderRadius: BorderRadius.circular(14),
//             ),
//             child: Row(
//               children: [
//                 Expanded(
//                   child: Column(
//                     crossAxisAlignment: CrossAxisAlignment.start,
//                     children: [
//                       const Text(
//                         'Amount Due',
//                         style: TextStyle(
//                           color: Color(0xFFB7BCE0),
//                           fontSize: 12,
//                         ),
//                       ),
//                       Text(
//                         'Rs ' + widget.amount.toStringAsFixed(2),
//                         style: const TextStyle(
//                           color: Colors.white,
//                           fontSize: 22,
//                           fontWeight: FontWeight.bold,
//                         ),
//                       ),
//                     ],
//                   ),
//                 ),
//                 const Spacer(),
//                 Container(
//                   padding: const EdgeInsets.all(7),
//                   decoration: BoxDecoration(
//                     color: const Color(0xFFFFC400),
//                     borderRadius: BorderRadius.circular(6),
//                   ),
//                   child: const Icon(
//                     Icons.credit_card,
//                     color: Colors.black,
//                     size: 25,
//                   ),
//                 ),
//               ],
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _securityNotice() {
//     return Container(
//       width: double.infinity,
//       padding: const EdgeInsets.all(13),
//       decoration: BoxDecoration(
//         color: const Color(0xFFEFF0FF),
//         borderRadius: BorderRadius.circular(12),
//       ),
//       child: Row(
//         children: [
//           const Icon(Icons.lock_outline, color: Colors.black, size: 25),
//           const SizedBox(width: 10),
//           Expanded(
//             child: RichText(
//               text: const TextSpan(
//                 style: TextStyle(color: Color(0xFF6B6B73), fontSize: 12),
//                 children: [
//                   TextSpan(text: 'Payments processed by '),
//                   TextSpan(
//                     text: 'BillDesk',
//                     style: TextStyle(
//                       color: Color(0xFF172786),
//                       fontWeight: FontWeight.bold,
//                     ),
//                   ),
//                   TextSpan(
//                     text: ' - 256-bit SSL encryption, PCI DSS compliant.',
//                   ),
//                 ],
//               ),
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _paymentMethods() {
//     return Container(
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(17),
//         boxShadow: const [
//           BoxShadow(
//             color: Color(0x10000000),
//             blurRadius: 8,
//             offset: Offset(0, 3),
//           ),
//         ],
//       ),
//       child: Column(
//         children: [
//           _paymentTile(
//             icon: Icons.phone_android,
//             iconColor: Colors.cyan,
//             title: 'Pay at Pickup',
//             subtitle: 'UPI / Card / Net Banking',
//             method: 'UPI',
//           ),
//           // _divider(),
//           // _paymentTile(
//           //   icon: Icons.credit_card,
//           //   iconColor: Colors.orange,
//           //   title: 'Wallet',
//           //   subtitle: 'Visa, Mastercard, RuPay',
//           //   method: 'Card',
//           // ),
//           // _divider(),
//           // _paymentTile(
//           //   icon: Icons.account_balance,
//           //   iconColor: Colors.green,
//           //   title: 'Net Banking',
//           //   subtitle: 'All major Indian banks',
//           //   method: 'Net Banking',
//           // ),
//           // _divider(),
//           // _paymentTile(
//           //   icon: Icons.money,
//           //   iconColor: Colors.amber,
//           //   title: 'Cash on Delivery',
//           //   subtitle: 'Pay at pickup',
//           //   method: 'Cash on Delivery - Pickup',
//           // ),
//           // _divider(),
//           // _paymentTile(
//           //   icon: Icons.money,
//           //   iconColor: Colors.amber,
//           //   title: 'Pay at Drop',
//           //   subtitle: 'Cash / UPI',
//           //   method: 'Cash on Delivery - Drop',
//           // ),
//         ],
//       ),
//     );
//   }

//   Widget _paymentTile({
//     required IconData icon,
//     required Color iconColor,
//     required String title,
//     required String subtitle,
//     required String method,
//   }) {
//     final selected = selectedMethod == method;

//     return InkWell(
//       onTap: () {
//         setState(() {
//           selectedMethod = method;
//         });

//         ScaffoldMessenger.of(
//           context,
//         ).showSnackBar(SnackBar(content: Text('$method selected')));
//       },
//       child: Padding(
//         padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
//         child: Row(
//           children: [
//             Container(
//               width: 36,
//               height: 36,
//               alignment: Alignment.center,
//               decoration: BoxDecoration(
//                 color: iconColor.withOpacity(.12),
//                 borderRadius: BorderRadius.circular(9),
//               ),
//               child: Icon(icon, color: iconColor, size: 22),
//             ),
//             const SizedBox(width: 14),
//             Expanded(
//               child: Column(
//                 crossAxisAlignment: CrossAxisAlignment.start,
//                 children: [
//                   Text(
//                     title,
//                     style: const TextStyle(
//                       fontSize: 14,
//                       fontWeight: FontWeight.bold,
//                     ),
//                   ),
//                   const SizedBox(height: 3),
//                   Text(
//                     subtitle,
//                     style: TextStyle(color: Colors.grey.shade600, fontSize: 12),
//                   ),
//                 ],
//               ),
//             ),
//             Icon(
//               selected ? Icons.check_circle : Icons.chevron_right,
//               color: selected ? const Color(0xFF172786) : Colors.black,
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _divider() {
//     return Divider(
//       height: 1,
//       color: Colors.grey.shade200,
//       indent: 16,
//       endIndent: 16,
//     );
//   }
// }

// class _BillDeskResponseHandler extends ResponseHandler {
//   _BillDeskResponseHandler({required this.onSuccess, required this.onFailure});

//   final Future<void> Function() onSuccess;
//   final VoidCallback onFailure;

//   @override
//   void onTransactionResponse(TxnInfo txnInfo) {
//     final cancelled =
//         txnInfo.txnInfoMap['isCancelledByUser'] == true ||
//         txnInfo.txnInfoMap['isCancelledByUser']?.toString().toLowerCase() ==
//             'true';
//     if (cancelled) {
//       onFailure();
//     } else {
//       onSuccess();
//     }
//   }

//   @override
//   void onError(SdkError sdkError) => onFailure();
// }
// import 'package:flutter/material.dart';
// import 'package:provider/provider.dart';
// import 'package:yogayog/Payment/provider/payment_national_provider.dart';
// import 'package:yogayog/bookingsuccess/bookingsuccess.dart';
// import 'package:yogayog/constants/app_colors.dart';

// class PaymentWalletNationalScreen extends StatelessWidget {
//   const PaymentWalletNationalScreen({
//     super.key,
//     required this.amount,
//     required this.currentBalance,
//     required this.orderPayload,
//   });

//   final double amount;
//   final double currentBalance;
//   final Map<String, dynamic> orderPayload;

//   Future<void> _payFromWallet(BuildContext context) async {
//     final provider = context.read<PaymentNationalProvider>();
//     final walletPaid = await provider.payFromWallet(amount: amount);
//     if (!context.mounted) return;
//     if (!walletPaid) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(
//           content: Text(
//             provider.errorMessage ?? 'Unable to debit wallet balance',
//           ),
//         ),
//       );
//       return;
//     }

//     final payload = Map<String, dynamic>.from(orderPayload)
//       ..['payment_method'] = 'WALLET';
//     final order = await provider.createOrder(payload: payload);
//     if (!context.mounted) return;
//     if (order == null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(
//           content: Text(
//             context.read<PaymentNationalProvider>().errorMessage ??
//                 'Unable to complete wallet payment',
//           ),
//         ),
//       );
//       return;
//     }
//     Navigator.of(context).pushAndRemoveUntil(
//       MaterialPageRoute(builder: (_) => BookingSuccess(order: order)),
//       (route) => false,
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     final isLoading = context.watch<PaymentNationalProvider>().isLoading;
//     final balanceAfterPayment = currentBalance - amount;

//     return Scaffold(
//       backgroundColor: const Color(0xFFF4F4FA),
//       appBar: AppBar(
//         title: const Text('Wallet Payment'),
//         backgroundColor: AppColors.primaryMain,
//         foregroundColor: Colors.white,
//       ),
//       body: ListView(
//         padding: const EdgeInsets.all(16),
//         children: [
//           _balanceCard('Available Balance', currentBalance),
//           const SizedBox(height: 14),
//           Container(
//             padding: const EdgeInsets.all(18),
//             decoration: BoxDecoration(
//               color: Colors.white,
//               borderRadius: BorderRadius.circular(16),
//             ),
//             child: Column(
//               children: [
//                 _row('Booking Amount', amount),
//                 const Divider(height: 24),
//                 _row('Balance After Payment', balanceAfterPayment),
//               ],
//             ),
//           ),
//         ],
//       ),
//       bottomNavigationBar: SafeArea(
//         minimum: const EdgeInsets.fromLTRB(16, 8, 16, 12),
//         child: SizedBox(
//           height: 56,
//           child: ElevatedButton(
//             onPressed: isLoading ? null : () => _payFromWallet(context),
//             style: ElevatedButton.styleFrom(
//               backgroundColor: AppColors.primaryButton,
//               foregroundColor: Colors.black,
//               shape: RoundedRectangleBorder(
//                 borderRadius: BorderRadius.circular(15),
//               ),
//             ),
//             child: isLoading
//                 ? const SizedBox(
//                     width: 24,
//                     height: 24,
//                     child: CircularProgressIndicator(strokeWidth: 2),
//                   )
//                 : Text('Pay ₹${amount.toStringAsFixed(2)} from Wallet'),
//           ),
//         ),
//       ),
//     );
//   }

//   Widget _balanceCard(String title, double value) {
//     return Container(
//       padding: const EdgeInsets.all(18),
//       decoration: BoxDecoration(
//         color: AppColors.primaryMain,
//         borderRadius: BorderRadius.circular(16),
//       ),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Text(title, style: const TextStyle(color: Colors.white70)),
//           const SizedBox(height: 6),
//           Text(
//             '₹${value.toStringAsFixed(2)}',
//             style: const TextStyle(
//               color: Colors.white,
//               fontSize: 27,
//               fontWeight: FontWeight.bold,
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _row(String title, double value) {
//     return Row(
//       mainAxisAlignment: MainAxisAlignment.spaceBetween,
//       children: [
//         Text(title, style: const TextStyle(color: Colors.black54)),
//         Text(
//           '₹${value.toStringAsFixed(2)}',
//           style: const TextStyle(fontWeight: FontWeight.bold),
//         ),
//       ],
//     );
//   }
// }
// import 'dart:typed_data';
// import 'dart:io';

// import 'package:flutter/material.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/dashboard/dashboard_scren.dart';
// import 'package:yogayog/core/services/payment_service.dart';
// import 'package:yogayog/bookingsuccess/provider/bookingsuccess_provider.dart';
// import 'package:file_picker/file_picker.dart';
// import 'package:share_plus/share_plus.dart';
// import 'package:path_provider/path_provider.dart';

// class BookingSuccess extends StatefulWidget {
//   const BookingSuccess({super.key, this.order});

//   final PaymentOrderResponse? order;

//   @override
//   State<BookingSuccess> createState() => _BookingSuccessState();
// }

// class _BookingSuccessState extends State<BookingSuccess> {
//   static const _green = AppColors.primaryMain;
//   static const _yellow = AppColors.primaryButton;

//   void _backToHome() {
//     Navigator.of(context).pushAndRemoveUntil(
//       MaterialPageRoute(builder: (_) => const Dashboard()),
//       (route) => false,
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: Colors.white,
//       body: SafeArea(
//         child: SingleChildScrollView(
//           padding: const EdgeInsets.fromLTRB(18, 92, 18, 28),
//           child: Column(
//             children: [
//               const _SuccessIcon(),
//               const SizedBox(height: 20),
//               const Text(
//                 'Booking Confirmed!',
//                 textAlign: TextAlign.center,
//                 style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900),
//               ),
//               // const SizedBox(height: 8),
//               // const Text(
//               //   'Shipment booked on behalf of Rahul Das.\nRider will pickup before 4:00 PM today.',
//               //   textAlign: TextAlign.center,
//               //   style: TextStyle(
//               //     color: Color(0xFF667085),
//               //     fontSize: 14,
//               //     height: 1.5,
//               //   ),
//               // ),
//               const SizedBox(height: 21),
//               _TrackingCard(orderId: widget.order?.orderId ?? ''),
//               const SizedBox(height: 20),
//               if (widget.order != null) ...[
//                 _InvoiceCard(order: widget.order!),
//                 const SizedBox(height: 20),
//               ],
//               // const _CommissionCard(),
//               // const SizedBox(height: 21),
//               SizedBox(
//                 height: 57,
//                 child: Row(
//                   children: [
//                     // Expanded(
//                     //   child: ElevatedButton(
//                     //     onPressed: () {
//                     //       Navigator.push(
//                     //         context,
//                     //         MaterialPageRoute(
//                     //           builder: (context) => const PaperworkRequired(),
//                     //         ),
//                     //       );
//                     //     },
//                     //     style: _actionButtonStyle(),
//                     //     child: const Text('Upload'),
//                     //   ),
//                     // ),
//                     // const SizedBox(width: 10),
//                     Expanded(
//                       child: ElevatedButton(
//                         onPressed: _backToHome,
//                         style: _actionButtonStyle(),
//                         child: const Text('Back to Home'),
//                       ),
//                     ),
//                   ],
//                 ),
//               ),
//             ],
//           ),
//         ),
//       ),
//     );
//   }

//   ButtonStyle _actionButtonStyle() => ElevatedButton.styleFrom(
//     backgroundColor: _yellow,
//     foregroundColor: Colors.black,
//     elevation: 0,
//     minimumSize: const Size.fromHeight(57),
//     shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
//     textStyle: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
//   );
// }

// class _SuccessIcon extends StatelessWidget {
//   const _SuccessIcon();

//   @override
//   Widget build(BuildContext context) {
//     return Container(
//       width: 110,
//       height: 110,
//       alignment: Alignment.center,
//       decoration: BoxDecoration(
//         color: const Color(0xFFE8F5EF),
//         shape: BoxShape.circle,
//         border: Border.all(color: _BookingSuccessState._green, width: 3),
//       ),
//       child: Container(
//         width: 58,
//         height: 58,
//         color: const Color(0xFF0ACB08),
//         child: const Icon(Icons.check, color: Colors.white, size: 44),
//       ),
//     );
//   }
// }

// class _TrackingCard extends StatelessWidget {
//   const _TrackingCard({required this.orderId});

//   final String orderId;

//   @override
//   Widget build(BuildContext context) {
//     return Container(
//       width: double.infinity,
//       padding: const EdgeInsets.symmetric(vertical: 13),
//       decoration: BoxDecoration(
//         color: const Color(0xFFE8F5EF),
//         borderRadius: BorderRadius.circular(14),
//       ),
//       child: Column(
//         children: [
//           Text(
//             'TRACKING ID',
//             style: TextStyle(
//               color: Color(0xFF7B8493),
//               fontSize: 11,
//               letterSpacing: .6,
//             ),
//           ),
//           SizedBox(height: 4),
//           Text(
//             orderId.isEmpty ? 'Order created' : orderId,
//             style: TextStyle(
//               color: _BookingSuccessState._green,
//               fontSize: 21,
//               fontWeight: FontWeight.w900,
//             ),
//           ),
//         ],
//       ),
//     );
//   }
// }

// class _InvoiceCard extends StatefulWidget {
//   const _InvoiceCard({required this.order});

//   final PaymentOrderResponse order;

//   @override
//   State<_InvoiceCard> createState() => _InvoiceCardState();
// }

// class _InvoiceCardState extends State<_InvoiceCard> {
//   final _provider = BookingSuccessProvider();

//   Future<void> _downloadInvoice(BuildContext context) async {
//     final orderId = int.tryParse(widget.order.orderId);
//     if (orderId == null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         const SnackBar(content: Text('Order ID is unavailable for invoice')),
//       );
//       return;
//     }
//     final bytes = await _provider.downloadInvoice(orderId);
//     if (!context.mounted) return;
//     if (bytes != null) {
//       final filePath = await FilePicker.platform.saveFile(
//         dialogTitle: 'Download invoice',
//         fileName: 'invoice_$orderId.pdf',
//         type: FileType.custom,
//         allowedExtensions: ['pdf'],
//         bytes: Uint8List.fromList(bytes),
//       );
//       if (!context.mounted) return;
//       if (filePath == null || filePath.isEmpty) return;
//       ScaffoldMessenger.of(
//         context,
//       ).showSnackBar(SnackBar(content: Text('Invoice downloaded: $filePath')));
//       return;
//     }
//     ScaffoldMessenger.of(context).showSnackBar(
//       SnackBar(
//         content: Text(_provider.errorMessage ?? 'Unable to download invoice'),
//       ),
//     );
//   }

//   Future<void> _shareInvoice(BuildContext context) async {
//     final orderId = int.tryParse(widget.order.orderId);
//     if (orderId == null) {
//       if (context.mounted) {
//         ScaffoldMessenger.of(context).showSnackBar(
//           const SnackBar(content: Text('Order ID is unavailable for invoice')),
//         );
//       }
//       return;
//     }
//     final bytes = await _provider.downloadInvoice(orderId);
//     if (!context.mounted) return;
//     if (bytes == null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(
//           content: Text(_provider.errorMessage ?? 'Unable to download invoice'),
//         ),
//       );
//       return;
//     }
//     final temporaryDirectory = await getTemporaryDirectory();
//     final file = File('${temporaryDirectory.path}/invoice_$orderId.pdf');
//     await file.writeAsBytes(bytes, flush: true);
//     if (!context.mounted) return;
//     await Share.shareXFiles(
//       [
//         XFile(
//           file.path,
//           mimeType: 'application/pdf',
//           name: 'invoice_$orderId.pdf',
//         ),
//       ],
//       text:
//           'Invoice ${widget.order.invoiceId.isEmpty ? orderId : widget.order.invoiceId}',
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Container(
//       width: double.infinity,
//       padding: const EdgeInsets.all(16),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(14),
//         border: Border.all(color: const Color(0xFFE0E2E8)),
//       ),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           const Text(
//             'INVOICE DETAILS',
//             style: TextStyle(
//               color: Color(0xFF667085),
//               fontSize: 11,
//               fontWeight: FontWeight.bold,
//               letterSpacing: .6,
//             ),
//           ),
//           const SizedBox(height: 8),
//           Text(
//             'Invoice: ${widget.order.invoiceId.isEmpty ? '-' : widget.order.invoiceId}',
//             style: const TextStyle(fontWeight: FontWeight.w700),
//           ),
//           const SizedBox(height: 12),
//           Row(
//             children: [
//               Expanded(
//                 child: ElevatedButton.icon(
//                   onPressed: () => _downloadInvoice(context),
//                   icon: const Icon(Icons.download_outlined),
//                   label: const Text('Download'),
//                   style: _invoiceButtonStyle(),
//                 ),
//               ),
//               const SizedBox(width: 9),
//               Expanded(
//                 child: ElevatedButton.icon(
//                   onPressed: () => _shareInvoice(context),
//                   icon: const Icon(Icons.share_outlined),
//                   label: const Text('WhatsApp'),
//                   style: _invoiceButtonStyle(
//                     backgroundColor: const Color(0xFFE8F5EF),
//                     foregroundColor: const Color(0xFF08743D),
//                   ),
//                 ),
//               ),
//             ],
//           ),
//         ],
//       ),
//     );
//   }

//   ButtonStyle _invoiceButtonStyle({
//     Color backgroundColor = AppColors.primaryButton,
//     Color foregroundColor = Colors.black,
//   }) {
//     return ElevatedButton.styleFrom(
//       backgroundColor: backgroundColor,
//       foregroundColor: foregroundColor,
//       elevation: 0,
//       minimumSize: const Size.fromHeight(48),
//       shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
//     );
//   }
// }

// class _CommissionCard extends StatelessWidget {
//   const _CommissionCard();

//   @override
//   Widget build(BuildContext context) {
//     return Container(
//       width: double.infinity,
//       padding: const EdgeInsets.symmetric(vertical: 14),
//       decoration: BoxDecoration(
//         gradient: const LinearGradient(
//           colors: [Color(0xFF08743D), Color(0xFF10A65B)],
//         ),
//         borderRadius: BorderRadius.circular(14),
//       ),
//       child: const Column(
//         children: [
//           Text(
//             'COMMISSION EARNED',
//             style: TextStyle(
//               color: Color(0xFFB8DDC8),
//               fontSize: 11,
//               letterSpacing: .6,
//             ),
//           ),
//           SizedBox(height: 3),
//           Text(
//             '₹89.00',
//             style: TextStyle(
//               color: AppColors.primaryButton,
//               fontSize: 27,
//               fontWeight: FontWeight.w900,
//             ),
//           ),
//           Text(
//             'Pending · Credited after delivery',
//             style: TextStyle(color: Color(0xFFB8DDC8), fontSize: 11),
//           ),
//         ],
//       ),
//     );
//   }
// }
// import 'package:flutter/foundation.dart';
// import 'package:yogayog/core/services/pincodecheck_service.dart';
// import 'package:yogayog/core/services/national_service.dart';

// class NationalProvider extends ChangeNotifier {
//   NationalProvider({NationalService? service})
//     : _service = service ?? NationalService();

//   final NationalService _service;
//   bool _isLoading = false;
//   String? _errorMessage;
//   PincodeServiceability? _result;

//   bool get isLoading => _isLoading;
//   String? get errorMessage => _errorMessage;
//   PincodeServiceability? get result => _result;
//   NationalRateResponse? _rates;
//   NationalRateResponse? get rates => _rates;

//   Future<bool> checkPincode(String pincode) async {
//     if (_isLoading) return false;
//     _isLoading = true;
//     _errorMessage = null;
//     _result = null;
//     notifyListeners();
//     try {
//       _result = await _service.checkPincode(pincode);
//       return _result?.serviceable == true;
//     } on PincodeCheckException catch (error) {
//       _errorMessage = error.message;
//       return false;
//     } catch (_) {
//       _errorMessage = 'Something went wrong while checking the pincode.';
//       return false;
//     } finally {
//       _isLoading = false;
//       notifyListeners();
//     }
//   }

//   Future<NationalRateResponse?> loadRates({
//     required Map<String, dynamic> payload,
//   }) async {
//     _isLoading = true;
//     _errorMessage = null;
//     notifyListeners();
//     try {
//       _rates = await _service.getRates(payload: payload);
//       return _rates;
//     } on NationalException catch (error) {
//       _errorMessage = error.message;
//       return null;
//     } catch (_) {
//       _errorMessage = 'Something went wrong while calculating rates.';
//       return null;
//     } finally {
//       _isLoading = false;
//       notifyListeners();
//     }
//   }

//   Future<NationalOrderResponse?> createPostpaidOrder({
//     required Map<String, dynamic> payload,
//   }) async {
//     _isLoading = true;
//     _errorMessage = null;
//     notifyListeners();
//     try {
//       return await _service.createPostpaidOrder(payload: payload);
//     } on NationalException catch (error) {
//       _errorMessage = error.message;
//       return null;
//     } catch (_) {
//       _errorMessage = 'Something went wrong while creating post-paid order.';
//       return null;
//     } finally {
//       _isLoading = false;
//       notifyListeners();
//     }
//   }
// }
// import 'package:dio/dio.dart';
// import 'package:yogayog/core/network/api_client.dart';
// import 'package:yogayog/core/network/api_endpoints.dart';
// import 'package:yogayog/core/services/pincodecheck_service.dart';

// class NationalService {
//   NationalService({PincodeCheckService? service})
//     : _service = service ?? PincodeCheckService();

//   final PincodeCheckService _service;

//   Future<PincodeServiceability> checkPincode(String pincode) {
//     return _service.checkPincode(pincode);
//   }

//   Future<NationalRateResponse> getRates({
//     required Map<String, dynamic> payload,
//   }) async {
//     try {
//       final response = await ApiClient.dio.post(
//         ApiEndpoints.rates,
//         data: payload,
//       );
//       final data = response.data;
//       if (data is! Map || data['success'] != true || data['rates'] is! List) {
//         throw NationalException(
//           data is Map
//               ? data['message']?.toString() ?? 'Unable to calculate rates'
//               : 'Invalid response from the server',
//         );
//       }
//       return NationalRateResponse.fromJson(Map<String, dynamic>.from(data));
//     } on DioException catch (error) {
//       final data = error.response?.data;
//       if (data is Map && data['message'] != null) {
//         throw NationalException(data['message'].toString());
//       }
//       throw NationalException(
//         error.message ?? 'Network error while calculating rates',
//       );
//     }
//   }

//   Future<NationalOrderResponse> createPostpaidOrder({
//     required Map<String, dynamic> payload,
//   }) async {
//     try {
//       final response = await ApiClient.dio.post(
//         ApiEndpoints.createPostpaidOrder,
//         data: payload,
//       );
//       final data = response.data;
//       if (data is! Map || data['success'] != true) {
//         throw NationalException(
//           data is Map
//               ? data['message']?.toString() ??
//                     'Unable to create post-paid order'
//               : 'Invalid response from the server',
//         );
//       }
//       return NationalOrderResponse.fromJson(Map<String, dynamic>.from(data));
//     } on DioException catch (error) {
//       final data = error.response?.data;
//       if (data is Map && data['message'] != null) {
//         throw NationalException(data['message'].toString());
//       }
//       throw NationalException(
//         error.message ?? 'Network error while creating post-paid order',
//       );
//     }
//   }
// }

// class NationalException implements Exception {
//   const NationalException(this.message);
//   final String message;
// }

// class NationalOrderResponse {
//   const NationalOrderResponse({required this.raw});

//   final Map<String, dynamic> raw;

//   factory NationalOrderResponse.fromJson(Map<String, dynamic> json) {
//     return NationalOrderResponse(raw: json);
//   }
// }

// class NationalRateResponse {
//   const NationalRateResponse({
//     required this.rates,
//     required this.zone,
//     required this.distance,
//     required this.raw,
//   });

//   final List<NationalRate> rates;
//   final String zone;
//   final double distance;
//   final Map<String, dynamic> raw;

//   factory NationalRateResponse.fromJson(Map<String, dynamic> json) {
//     return NationalRateResponse(
//       rates: (json['rates'] as List)
//           .whereType<Map>()
//           .map((item) => NationalRate.fromJson(Map<String, dynamic>.from(item)))
//           .toList(),
//       zone: json['zone']?.toString() ?? '',
//       distance: _toDouble(json['distance']),
//       raw: json,
//     );
//   }
// }

// class NationalRate {
//   const NationalRate({required this.raw});

//   final Map<String, dynamic> raw;

//   factory NationalRate.fromJson(Map<String, dynamic> json) {
//     return NationalRate(raw: json);
//   }

//   String get carrierName => raw['carrier_name']?.toString() ?? 'Courier';
//   String get serviceMode => raw['service_mode']?.toString() ?? '';
//   String get deliveryTime => raw['delivery_time']?.toString() ?? '';
//   double get price => _toDouble(raw['price']);
//   String get icon => raw['icon']?.toString() ?? '';
// }

// double _toDouble(dynamic value) {
//   if (value is num) return value.toDouble();
//   return double.tryParse(value?.toString() ?? '') ?? 0;
// }
// import 'package:dio/dio.dart';
// import 'package:yogayog/core/network/api_client.dart';
// import 'package:yogayog/core/network/api_endpoints.dart';

// class PincodeCheckService {
//   PincodeCheckService({Dio? dio}) : _dio = dio ?? ApiClient.dio;

//   final Dio _dio;

//   Future<PincodeServiceability> checkPincode(String pincode) async {
//     try {
//       final response = await _dio.get(
//         ApiEndpoints.pincodeServiceability,
//         queryParameters: {'pincode': pincode},
//       );
//       final data = response.data;
//       if (data is! Map || data['success'] != true) {
//         throw PincodeCheckException(
//           data is Map
//               ? data['message']?.toString() ?? 'Unable to check pincode'
//               : 'Invalid response from the server',
//         );
//       }
//       return PincodeServiceability.fromJson(Map<String, dynamic>.from(data));
//     } on DioException catch (error) {
//       final data = error.response?.data;
//       if (data is Map && data['message'] != null) {
//         throw PincodeCheckException(data['message'].toString());
//       }
//       throw PincodeCheckException(
//         error.message ?? 'Network error while checking pincode',
//       );
//     }
//   }
// }

// class PincodeServiceability {
//   const PincodeServiceability({
//     required this.pincode,
//     required this.serviceable,
//     required this.message,
//     required this.city,
//     required this.state,
//     required this.branchName,
//   });

//   final String pincode;
//   final bool serviceable;
//   final String message;
//   final String city;
//   final String state;
//   final String branchName;

//   factory PincodeServiceability.fromJson(Map<String, dynamic> json) {
//     final data = json['data'] is Map
//         ? Map<String, dynamic>.from(json['data'] as Map)
//         : <String, dynamic>{};
//     final serviceable = json['serviceable'] ?? data['serviceable'];
//     return PincodeServiceability(
//       pincode: data['pincode']?.toString() ?? '',
//       serviceable: serviceable == true,
//       message: json['message']?.toString() ?? '',
//       city: data['city']?.toString() ?? '',
//       state: data['state']?.toString() ?? '',
//       branchName: data['branch_name']?.toString() ?? '',
//     );
//   }
// }

// class PincodeCheckException implements Exception {
//   const PincodeCheckException(this.message);

//   final String message;
// }
