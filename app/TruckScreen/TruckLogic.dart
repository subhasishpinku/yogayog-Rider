// import 'package:flutter/material.dart';
// import 'package:yogayog/bikescreen/blick_local_screem.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/internationaldetails/international_details.dart';
// import 'package:yogayog/internationalimport/internationalimport.dart';
// import 'package:yogayog/nationaldetails/national_details.dart';
// import 'package:yogayog/truckscreen/truck_local_screen.dart';

// class BookScreen extends StatefulWidget {
//   const BookScreen({super.key});

//   @override
//   State<BookScreen> createState() => _BookScreenState();
// }

// class _BookScreenState extends State<BookScreen> {
//   String? selectedTitle;

//   static const Color blue = AppColors.primaryMain;
//   static const Color yellow = AppColors.primaryButton;

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: const Color(0xFFF3F3F8),
//       body: SafeArea(
//         child: Column(
//           children: [
//             _buildHeader(context),

//             Expanded(
//               child: ListView(
//                 padding: const EdgeInsets.fromLTRB(10, 12, 10, 20),
//                 children: [
//                   const Text(
//                     'LOCAL RIDES · INSTANT BOOKING',
//                     style: TextStyle(
//                       color: Color(0xFF8A8F9C),
//                       fontSize: 11,
//                       fontWeight: FontWeight.bold,
//                       letterSpacing: 1,
//                     ),
//                   ),

//                   const SizedBox(height: 10),

//                   _localRideCard(
//                     icon: '🏍️',
//                     title: 'Bike',
//                     description: 'Small parcels, docs, within city',
//                     price: '₹49',
//                     weight: 'Up to 20 kg',
//                     time: 'Pickup in 15 min',
//                     onTap: () {
//                       Navigator.push(
//                         context,
//                         MaterialPageRoute(
//                           builder: (context) => const BikeLocalScreen(),
//                         ),
//                       );
//                     },
//                   ),

//                   const SizedBox(height: 12),

//                   _localRideCard(
//                     icon: '🚚',
//                     title: 'Truck',
//                     description: 'Bulk goods, furniture, within city',
//                     price: '₹399',
//                     weight: 'Up to 1,500 kg',
//                     time: 'Pickup in 45 min',
//                     onTap: () {
//                       Navigator.push(
//                         context,
//                         MaterialPageRoute(
//                           builder: (context) => const TruckLocalScreen(),
//                         ),
//                       );
//                     },
//                   ),

//                   const SizedBox(height: 28),

//                   const Text(
//                     'LONG DISTANCE & FREIGHT',
//                     style: TextStyle(
//                       color: Color(0xFF8A8F9C),
//                       fontSize: 11,
//                       fontWeight: FontWeight.bold,
//                       letterSpacing: 1,
//                     ),
//                   ),

//                   const SizedBox(height: 10),

//                   _freightCard(
//                     icon: '🚛',
//                     title: 'National Delivery',
//                     description: 'Door-to-door across India',
//                     buttonText: 'Get Instant Quote →',
//                     onTap: () {
//                       Navigator.push(
//                         context,
//                         MaterialPageRoute(
//                           builder: (context) => const NationalDetails(),
//                         ),
//                       );
//                     },
//                   ),

//                   const SizedBox(height: 12),

//                   _freightCard(
//                     icon: '✈️',
//                     title: 'International Exports',
//                     description: 'Ship out of India — all docs handled',
//                     buttonText: 'Start Export Shipment →',
//                     onTap: () {
//                       Navigator.push(
//                         context,
//                         MaterialPageRoute(
//                           builder: (context) => const InternationalDetails(),
//                         ),
//                       );
//                     },
//                   ),
//                   const SizedBox(height: 12),

//                   _freightCard(
//                     icon: '✈️',
//                     title: 'International Import',
//                     description: 'Ship out of India — all docs handled',
//                     buttonText: 'Start Export Shipment →',
//                     onTap: () {
//                       Navigator.push(
//                         context,
//                         MaterialPageRoute(
//                           builder: (context) => const InternationalImport(),
//                         ),
//                       );
//                     },
//                   ),
//                 ],
//               ),
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _buildHeader(BuildContext context) {
//     return SizedBox(
//       height: 100,
//       width: double.infinity,
//       child: Stack(
//         children: [
//           Container(
//             width: double.infinity,
//             color: blue,
//             padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
//             child: Column(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 // GestureDetector(
//                 //   onTap: () => Navigator.pop(context),
//                 //   child: Container(
//                 //     width: 34,
//                 //     height: 34,
//                 //     decoration: BoxDecoration(
//                 //       color: Colors.white.withOpacity(0.18),
//                 //       borderRadius: BorderRadius.circular(8),
//                 //     ),
//                 //     child: const Icon(
//                 //       Icons.arrow_back,
//                 //       color: Colors.white,
//                 //       size: 20,
//                 //     ),
//                 //   ),
//                 // ),

//                 // const SizedBox(height: 6),
//                 const Text(
//                   'What are you sending?',
//                   style: TextStyle(
//                     color: Colors.white,
//                     fontSize: 20,
//                     height: 1.1,
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),

//                 const SizedBox(height: 2),

//                 const Text(
//                   'Choose a service to get started',
//                   style: TextStyle(
//                     color: Colors.white60,
//                     fontSize: 11,
//                     height: 1.1,
//                   ),
//                 ),
//               ],
//             ),
//           ),

//           Positioned(
//             top: -35,
//             right: -30,
//             child: Container(
//               width: 135,
//               height: 135,
//               decoration: BoxDecoration(
//                 shape: BoxShape.circle,
//                 border: Border.all(
//                   color: Colors.white.withOpacity(0.10),
//                   width: 14,
//                 ),
//               ),
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _localRideCard({
//     required String icon,
//     required String title,
//     required String description,
//     required String price,
//     required String weight,
//     required String time,
//     required VoidCallback onTap,
//   }) {
//     return InkWell(
//       onTap: () {
//         setState(() {
//           selectedTitle = title;
//         });

//         onTap();
//       },
//       borderRadius: BorderRadius.circular(15),
//       child: Container(
//         padding: const EdgeInsets.all(14),
//         decoration: BoxDecoration(
//           color: Colors.white,
//           borderRadius: BorderRadius.circular(15),
//           border: selectedTitle == title
//               ? Border.all(color: yellow, width: 2)
//               : Border.all(color: Colors.transparent, width: 2),
//           boxShadow: const [
//             BoxShadow(
//               color: Colors.black12,
//               blurRadius: 5,
//               offset: Offset(0, 2),
//             ),
//           ],
//         ),
//         child: Row(
//           children: [
//             Container(
//               width: 50,
//               height: 50,
//               decoration: BoxDecoration(
//                 color: const Color(0xFFEEF0FF),
//                 borderRadius: BorderRadius.circular(14),
//               ),
//               child: Center(
//                 child: Text(icon, style: const TextStyle(fontSize: 25)),
//               ),
//             ),

//             const SizedBox(width: 12),

//             Expanded(
//               child: Column(
//                 crossAxisAlignment: CrossAxisAlignment.start,
//                 children: [
//                   Text(
//                     title,
//                     style: const TextStyle(
//                       fontSize: 15,
//                       fontWeight: FontWeight.bold,
//                     ),
//                   ),

//                   const SizedBox(height: 3),

//                   Text(
//                     description,
//                     style: const TextStyle(color: Colors.grey, fontSize: 11),
//                   ),

//                   const SizedBox(height: 8),

//                   Wrap(
//                     spacing: 6,
//                     runSpacing: 4,
//                     children: [_infoChip(weight), _infoChip(time)],
//                   ),
//                 ],
//               ),
//             ),

//             const SizedBox(width: 6),

//             Column(
//               mainAxisAlignment: MainAxisAlignment.center,
//               children: [
//                 Text(
//                   price,
//                   style: const TextStyle(
//                     color: blue,
//                     fontSize: 14,
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),

//                 const SizedBox(height: 8),

//                 _roundArrowButton(),
//               ],
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _freightCard({
//     required String icon,
//     required String title,
//     required String description,
//     required String buttonText,
//     required VoidCallback onTap,
//   }) {
//     return Container(
//       height: 118,
//       padding: const EdgeInsets.all(16),
//       decoration: BoxDecoration(
//         color: blue,
//         borderRadius: BorderRadius.circular(16),
//       ),
//       child: Stack(
//         children: [
//           Positioned(
//             right: -35,
//             top: -35,
//             child: Container(
//               width: 120,
//               height: 120,
//               decoration: BoxDecoration(
//                 shape: BoxShape.circle,
//                 border: Border.all(
//                   color: Colors.white.withOpacity(0.10),
//                   width: 12,
//                 ),
//               ),
//             ),
//           ),

//           Column(
//             crossAxisAlignment: CrossAxisAlignment.start,
//             children: [
//               Row(
//                 children: [
//                   Container(
//                     width: 44,
//                     height: 44,
//                     decoration: BoxDecoration(
//                       color: Colors.white.withOpacity(0.12),
//                       borderRadius: BorderRadius.circular(12),
//                     ),
//                     child: Center(
//                       child: Text(icon, style: const TextStyle(fontSize: 22)),
//                     ),
//                   ),

//                   const SizedBox(width: 12),

//                   Expanded(
//                     child: Column(
//                       crossAxisAlignment: CrossAxisAlignment.start,
//                       children: [
//                         Text(
//                           title,
//                           style: const TextStyle(
//                             color: Colors.white,
//                             fontSize: 14,
//                             fontWeight: FontWeight.bold,
//                           ),
//                         ),

//                         const SizedBox(height: 3),

//                         Text(
//                           description,
//                           maxLines: 1,
//                           overflow: TextOverflow.ellipsis,
//                           style: const TextStyle(
//                             color: Colors.white60,
//                             fontSize: 11,
//                           ),
//                         ),
//                       ],
//                     ),
//                   ),
//                 ],
//               ),

//               const Spacer(),

//               SizedBox(
//                 width: double.infinity,
//                 height: 35,
//                 child: ElevatedButton(
//                   onPressed: onTap,
//                   style: ElevatedButton.styleFrom(
//                     backgroundColor: yellow,
//                     foregroundColor: blue,
//                     elevation: 0,
//                     shape: RoundedRectangleBorder(
//                       borderRadius: BorderRadius.circular(10),
//                     ),
//                   ),
//                   child: Text(
//                     buttonText,
//                     style: const TextStyle(
//                       fontSize: 12,
//                       fontWeight: FontWeight.bold,
//                     ),
//                   ),
//                 ),
//               ),
//             ],
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _infoChip(String text) {
//     return Container(
//       padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
//       decoration: BoxDecoration(
//         color: const Color(0xFFE9EBFF),
//         borderRadius: BorderRadius.circular(12),
//       ),
//       child: Text(
//         text,
//         style: const TextStyle(
//           color: blue,
//           fontSize: 9,
//           fontWeight: FontWeight.bold,
//         ),
//       ),
//     );
//   }

//   Widget _roundArrowButton() {
//     return Container(
//       width: 28,
//       height: 28,
//       decoration: const BoxDecoration(color: yellow, shape: BoxShape.circle),
//       child: const Icon(Icons.arrow_forward, color: blue, size: 17),
//     );
//   }
// }
//  import 'dart:async';
// import 'dart:math' as math;

// import 'package:dio/dio.dart';
// import 'package:flutter/foundation.dart';
// import 'package:flutter/gestures.dart';
// import 'package:flutter/material.dart';
// import 'package:flutter/services.dart';
// import 'package:geocoding/geocoding.dart';
// import 'package:geolocator/geolocator.dart';
// import 'package:google_maps_flutter/google_maps_flutter.dart' as gmaps;
// import 'package:shared_preferences/shared_preferences.dart';
// import 'package:yogayog/bikescreen/choose_bike_screen.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/core/services/bikescreen_service.dart';
// import 'package:yogayog/core/services/home_service.dart';
// import 'package:yogayog/bikescreen/provider/bikescreen_provider.dart';
// import 'package:provider/provider.dart';
// import 'package:yogayog/truckscreen/choose_truck_screen.dart';
// import 'package:yogayog/truckscreen/provider/truck_local_provider.dart';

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

// class TruckLocalScreen extends StatefulWidget {
//   const TruckLocalScreen({super.key});

//   @override
//   State<TruckLocalScreen> createState() => _TruckLocalScreenState();
// }

// class _PlaceSuggestion {
//   const _PlaceSuggestion({required this.placeId, required this.description});

//   final String placeId;
//   final String description;
// }

// class _DropLocation {
//   const _DropLocation({
//     required this.address,
//     required this.city,
//     required this.pincode,
//     required this.state,
//     required this.latitude,
//     required this.longitude,
//   });

//   final String address;
//   final String city;
//   final String pincode;
//   final String state;
//   final double? latitude;
//   final double? longitude;
// }

// String _houseNumberFromAddress(String address) {
//   final firstPart = address.split(',').first.trim();
//   final match = RegExp(
//     r'^(?:house\s*no\.?|h\.?\s*no\.?|flat|plot|#)?\s*([A-Za-z]?\d+[A-Za-z]?(?:[-/]\w+)?)',
//     caseSensitive: false,
//   ).firstMatch(firstPart);
//   return match?.group(1) ?? '';
// }

// class _LocationDetails {
//   const _LocationDetails({
//     required this.address,
//     required this.city,
//     required this.pincode,
//     required this.state,
//     required this.latitude,
//     required this.longitude,
//     required this.houseNumber,
//     required this.name,
//     required this.mobile,
//   });

//   final String address;
//   final String city;
//   final String pincode;
//   final String state;
//   final double? latitude;
//   final double? longitude;
//   final String houseNumber;
//   final String name;
//   final String mobile;
// }

// class _LocationDetailsSheet extends StatefulWidget {
//   const _LocationDetailsSheet({
//     required this.title,
//     required this.initialAddress,
//     required this.initialCity,
//     required this.initialPincode,
//     required this.initialState,
//     required this.initialLatitude,
//     required this.initialLongitude,
//     required this.initialHouseNumber,
//     required this.initialName,
//     required this.initialMobile,
//     required this.searchPlaces,
//     required this.getPlaceDetails,
//     required this.getPincodeDetails,
//     required this.openAddressSearch,
//   });

//   final String title;
//   final String initialAddress;
//   final String initialCity;
//   final String initialPincode;
//   final String initialState;
//   final double? initialLatitude;
//   final double? initialLongitude;
//   final String initialHouseNumber;
//   final String initialName;
//   final String initialMobile;
//   final Future<List<_PlaceSuggestion>> Function(String) searchPlaces;
//   final Future<_DropLocation> Function(String) getPlaceDetails;
//   final Future<_DropLocation?> Function(String) getPincodeDetails;
//   final Future<_DropLocation?> Function() openAddressSearch;

//   @override
//   State<_LocationDetailsSheet> createState() => _LocationDetailsSheetState();
// }

// class _LocationDetailsSheetState extends State<_LocationDetailsSheet> {
//   late final TextEditingController _addressController;
//   late final TextEditingController _cityController;
//   late final TextEditingController _pincodeController;
//   late final TextEditingController _stateController;
//   late final TextEditingController _houseController;
//   late final TextEditingController _nameController;
//   late final TextEditingController _mobileController;
//   Timer? _debounce;
//   List<_PlaceSuggestion> _suggestions = [];
//   String? _error;
//   double? _latitude;
//   double? _longitude;

//   @override
//   void initState() {
//     super.initState();
//     _addressController = TextEditingController(text: widget.initialAddress);
//     _cityController = TextEditingController(text: widget.initialCity);
//     _pincodeController = TextEditingController(text: widget.initialPincode);
//     _stateController = TextEditingController(text: widget.initialState);
//     _houseController = TextEditingController(text: widget.initialHouseNumber);
//     _nameController = TextEditingController(text: widget.initialName);
//     _mobileController = TextEditingController(text: widget.initialMobile);
//     _latitude = widget.initialLatitude;
//     _longitude = widget.initialLongitude;
//   }

//   @override
//   void dispose() {
//     _debounce?.cancel();
//     _addressController.dispose();
//     _cityController.dispose();
//     _pincodeController.dispose();
//     _stateController.dispose();
//     _houseController.dispose();
//     _nameController.dispose();
//     _mobileController.dispose();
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
//         _houseController.text = _houseNumberFromAddress(location.address);
//         _cityController.text = location.city;
//         _pincodeController.text = location.pincode;
//         _stateController.text = location.state;
//         _latitude = location.latitude;
//         _longitude = location.longitude;
//         _suggestions = [];
//         _error = null;
//       });
//     } catch (error) {
//       if (!mounted) return;
//       setState(() => _error = error.toString().replaceFirst('Exception: ', ''));
//     }
//   }

//   Future<void> _openAddressSearch() async {
//     final location = await widget.openAddressSearch();
//     if (!mounted || location == null) return;
//     setState(() {
//       _addressController.text = location.address;
//       _houseController.text = _houseNumberFromAddress(location.address);
//       _cityController.text = location.city;
//       _pincodeController.text = location.pincode;
//       _stateController.text = location.state;
//       _latitude = location.latitude;
//       _longitude = location.longitude;
//       _suggestions = [];
//       _error = null;
//     });
//   }

//   Future<void> _lookupPincode(String value) async {
//     final pincode = value.trim();
//     if (pincode.length != 6) return;
//     final location = await widget.getPincodeDetails(pincode);
//     if (!mounted ||
//         location == null ||
//         _pincodeController.text.trim() != pincode) {
//       return;
//     }
//     final isWestBengal =
//         location.state.toLowerCase().contains('west bengal') ||
//         location.address.toLowerCase().contains('west bengal');
//     if (!isWestBengal) {
//       setState(() => _error = 'Please enter a West Bengal PIN');
//       return;
//     }
//     setState(() {
//       _addressController.text = location.address;
//       _houseController.text = _houseNumberFromAddress(location.address);
//       _cityController.text = location.city;
//       _stateController.text = location.state;
//       _latitude = location.latitude;
//       _longitude = location.longitude;
//       _error = null;
//     });
//   }

//   InputDecoration _decoration(String hint, {Widget? suffixIcon}) {
//     return InputDecoration(
//       hintText: hint,
//       suffixIcon: suffixIcon,
//       filled: true,
//       fillColor: Colors.white,
//       contentPadding: const EdgeInsets.symmetric(horizontal: 13, vertical: 11),
//       border: OutlineInputBorder(
//         borderRadius: BorderRadius.circular(11),
//         borderSide: const BorderSide(color: Color(0xFFE0E2E8)),
//       ),
//       enabledBorder: OutlineInputBorder(
//         borderRadius: BorderRadius.circular(11),
//         borderSide: const BorderSide(color: Color(0xFFE0E2E8)),
//       ),
//     );
//   }

//   Widget _field(
//     TextEditingController controller,
//     String hint, {
//     TextInputType? keyboardType,
//     ValueChanged<String>? onChanged,
//     VoidCallback? onTap,
//     bool readOnly = false,
//   }) {
//     return TextField(
//       controller: controller,
//       keyboardType: keyboardType,
//       onChanged: onChanged,
//       onTap: onTap,
//       readOnly: readOnly,
//       decoration: _decoration(hint),
//     );
//   }

//   void _confirm() {
//     // if (_addressController.text.trim().isEmpty ||
//     //     _pincodeController.text.trim().length != 6 ||
//     //     _nameController.text.trim().isEmpty ||
//     //     _mobileController.text.trim().length != 10) {
//     //   setState(
//     //     () => _error = 'Please enter address, valid PIN, name and phone',
//     //   );
//     //   return;
//     // }
//     Navigator.pop(
//       context,
//       _LocationDetails(
//         address: _addressController.text.trim(),
//         city: _cityController.text.trim(),
//         pincode: _pincodeController.text.trim(),
//         state: _stateController.text.trim(),
//         latitude: _latitude,
//         longitude: _longitude,
//         houseNumber: _houseController.text.trim().isNotEmpty
//             ? _houseController.text.trim()
//             : _houseNumberFromAddress(_addressController.text.trim()),
//         name: _nameController.text.trim(),
//         mobile: _mobileController.text.trim(),
//       ),
//     );
//   }

//   @override
//   Widget build(BuildContext context) {
//     return SafeArea(
//       child: Material(
//         color: Colors.white,
//         borderRadius: const BorderRadius.vertical(top: Radius.circular(22)),
//         child: SingleChildScrollView(
//           padding: const EdgeInsets.fromLTRB(12, 8, 12, 14),
//           child: Column(
//             crossAxisAlignment: CrossAxisAlignment.stretch,
//             children: [
//               Center(
//                 child: Container(
//                   width: 34,
//                   height: 4,
//                   color: const Color(0xFFD9DDE5),
//                 ),
//               ),
//               const SizedBox(height: 14),
//               Text(
//                 widget.title,
//                 style: const TextStyle(
//                   fontSize: 16,
//                   fontWeight: FontWeight.bold,
//                 ),
//               ),
//               const SizedBox(height: 12),
//               _field(
//                 _addressController,
//                 'Full address',
//                 onChanged: _searchAddress,
//                 readOnly: true,
//                 onTap: _openAddressSearch,
//               ),
//               if (_suggestions.isNotEmpty)
//                 ..._suggestions
//                     .take(4)
//                     .map(
//                       (suggestion) => ListTile(
//                         dense: true,
//                         contentPadding: EdgeInsets.zero,
//                         leading: const Icon(Icons.location_on_outlined),
//                         title: Text(suggestion.description),
//                         onTap: () => _selectAddress(suggestion),
//                       ),
//                     ),
//               const SizedBox(height: 9),
//               Row(
//                 children: [
//                   Expanded(
//                     child: _field(
//                       _pincodeController,
//                       'Pickup PIN',
//                       keyboardType: TextInputType.number,
//                       onChanged: _lookupPincode,
//                     ),
//                   ),
//                   const SizedBox(width: 8),
//                   Expanded(child: _field(_houseController, 'House no.')),
//                 ],
//               ),
//               const SizedBox(height: 8),
//               Row(
//                 children: [
//                   Expanded(child: _field(_cityController, 'City')),
//                   const SizedBox(width: 8),
//                   Expanded(child: _field(_stateController, 'State')),
//                 ],
//               ),
//               const SizedBox(height: 8),
//               Row(
//                 children: [
//                   Expanded(child: _field(_nameController, 'Name')),
//                   const SizedBox(width: 8),
//                   Expanded(
//                     child: _field(
//                       _mobileController,
//                       'Phone number',
//                       keyboardType: TextInputType.phone,
//                     ),
//                   ),
//                 ],
//               ),
//               if (_error != null) ...[
//                 const SizedBox(height: 7),
//                 Text(
//                   _error!,
//                   style: const TextStyle(color: Colors.red, fontSize: 12),
//                 ),
//               ],
//               const SizedBox(height: 10),
//               SizedBox(
//                 height: 43,
//                 child: ElevatedButton(
//                   onPressed: _confirm,
//                   style: ElevatedButton.styleFrom(
//                     backgroundColor: Colors.black,
//                     foregroundColor: Colors.white,
//                     shape: RoundedRectangleBorder(
//                       borderRadius: BorderRadius.circular(11),
//                     ),
//                   ),
//                   child: Text(
//                     '${widget.title} & Continue →',
//                     style: const TextStyle(fontWeight: FontWeight.bold),
//                   ),
//                 ),
//               ),
//             ],
//           ),
//         ),
//       ),
//     );
//   }
// }

// class _PickupEditDialog extends StatefulWidget {
//   const _PickupEditDialog({
//     this.title = 'Edit Pickup Location',
//     required this.initialAddress,
//     required this.initialCity,
//     required this.initialPincode,
//     required this.initialState,
//     required this.initialLatitude,
//     required this.initialLongitude,
//     required this.searchPlaces,
//     required this.getPlaceDetails,
//     required this.getPincodeDetails,
//     this.houseNumberController,
//     this.phoneController,
//     this.nameController,
//   });

//   final String title;
//   final String initialAddress;
//   final String initialCity;
//   final String initialPincode;
//   final String initialState;
//   final double? initialLatitude;
//   final double? initialLongitude;
//   final Future<List<_PlaceSuggestion>> Function(String) searchPlaces;
//   final Future<_DropLocation> Function(String) getPlaceDetails;
//   final Future<_DropLocation?> Function(String) getPincodeDetails;
//   final TextEditingController? houseNumberController;
//   final TextEditingController? phoneController;
//   final TextEditingController? nameController;

//   @override
//   State<_PickupEditDialog> createState() => _PickupEditDialogState();
// }

// class _PickupEditDialogState extends State<_PickupEditDialog> {
//   late final TextEditingController _addressController;
//   late final TextEditingController _cityController;
//   late final TextEditingController _pincodeController;
//   late final TextEditingController _stateController;
//   late final TextEditingController _latitudeController;
//   late final TextEditingController _longitudeController;
//   late final TextEditingController _houseController;
//   late final TextEditingController _phoneController;
//   late final TextEditingController _nameController;
//   Timer? _debounce;
//   List<_PlaceSuggestion> _suggestions = [];
//   String? _error;
//   double? _latitude;
//   double? _longitude;

//   @override
//   void initState() {
//     super.initState();
//     _addressController = TextEditingController(text: widget.initialAddress);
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
//     _houseController =
//         widget.houseNumberController ??
//         TextEditingController(
//           text: _houseNumberFromAddress(widget.initialAddress),
//         );
//     _phoneController = widget.phoneController ?? TextEditingController();
//     _nameController = widget.nameController ?? TextEditingController();
//   }

//   @override
//   void dispose() {
//     _debounce?.cancel();
//     _addressController.dispose();
//     _cityController.dispose();
//     _pincodeController.dispose();
//     _stateController.dispose();
//     _latitudeController.dispose();
//     _longitudeController.dispose();
//     if (widget.houseNumberController == null) _houseController.dispose();
//     if (widget.phoneController == null) _phoneController.dispose();
//     if (widget.nameController == null) _nameController.dispose();
//     super.dispose();
//   }

//   void _searchAddress(String value) {
//     _debounce?.cancel();
//     _latitude = null;
//     _longitude = null;
//     _latitudeController.clear();
//     _longitudeController.clear();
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
//         _houseController.text = _houseNumberFromAddress(location.address);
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

//   Future<void> _lookupPincode(String value) async {
//     final pincode = value.trim();
//     if (pincode.length != 6) return;
//     final location = await widget.getPincodeDetails(pincode);
//     if (!mounted ||
//         location == null ||
//         _pincodeController.text.trim() != pincode)
//       return;
//     final isWestBengal =
//         location.state.toLowerCase().contains('west bengal') ||
//         location.address.toLowerCase().contains('west bengal');
//     if (!isWestBengal) {
//       setState(() {
//         _pincodeController.clear();
//         _addressController.clear();
//         _cityController.clear();
//         _stateController.clear();
//         _latitude = null;
//         _longitude = null;
//         _error = 'Please enter a West Bengal PIN';
//       });
//       return;
//     }
//     setState(() {
//       _addressController.text = location.address;
//       _houseController.text = _houseNumberFromAddress(location.address);
//       _cityController.text = location.city;
//       _stateController.text = location.state;
//       _latitude = location.latitude;
//       _longitude = location.longitude;
//       _error = null;
//     });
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
//             if (widget.houseNumberController != null) ...[
//               _field(_houseController, 'House No'),
//               _field(_phoneController, 'Phone', type: TextInputType.phone),
//               _field(_nameController, 'Name'),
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
//               'Pincode',
//               type: TextInputType.number,
//               onChanged: _lookupPincode,
//             ),
//             _field(_stateController, 'State'),
//           ],
//         ),
//       ),
//       actions: [
//         TextButton(
//           onPressed: () => Navigator.pop(
//             context,
//             const _PickupLocation(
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
//             _PickupLocation(
//               address: _addressController.text.trim(),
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

// class _PlaceSearchDialog extends StatefulWidget {
//   const _PlaceSearchDialog({
//     this.title = 'Choose Drop Location',
//     required this.searchPlaces,
//     required this.getPlaceDetails,
//   });

//   final Future<List<_PlaceSuggestion>> Function(String) searchPlaces;
//   final Future<_DropLocation> Function(String) getPlaceDetails;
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

// class _PickupLocation {
//   const _PickupLocation({
//     required this.address,
//     required this.city,
//     required this.pincode,
//     required this.state,
//     required this.latitude,
//     required this.longitude,
//     this.clear = false,
//   });

//   final String address;
//   final String city;
//   final String pincode;
//   final String state;
//   final double? latitude;
//   final double? longitude;
//   final bool clear;
// }

// class _TruckLocalScreenState extends State<TruckLocalScreen> {
//   final packageController = TextEditingController();
//   final weightController = TextEditingController(text: '20');
//   final approximateWeightController = TextEditingController(text: '0.5');
//   final pickupPincodeController = TextEditingController();
//   final pickupHouseNumberController = TextEditingController();
//   final dropHouseNumberController = TextEditingController();
//   final pincodeController = TextEditingController();
//   final piecesController = TextEditingController(text: '1');
//   final pickupNameController = TextEditingController();
//   final pickupPhoneController = TextEditingController();
//   final dropNameController = TextEditingController();
//   final dropPhoneController = TextEditingController();
//   final List<PackageBox> packageBoxes = [];
//   String selectedPackageSize = '0 - 500g';
//   String selectedPackageType = 'Document';
//   String _pickupAddress = 'Fetching current location...';
//   String _pickupCity = '';
//   String _pickupPincode = '';
//   String? _pickupPincodeError;
//   String _pickupState = '';
//   double? _pickupLatitude;
//   double? _pickupLongitude;
//   String _dropAddress = 'Tap to add destination';
//   String _dropCity = '';
//   String _dropPincode = '';
//   String? _dropPincodeError;
//   String _dropState = '';
//   double? _dropLatitude;
//   double? _dropLongitude;
//   gmaps.GoogleMapController? _routeMapController;
//   bool _isLoadingRates = false;

//   static const _googlePlacesApiKey = String.fromEnvironment(
//     'GOOGLE_MAPS_API_KEY',
//     defaultValue: 'AIzaSyC6atqg-XZ8SVzSlLrt5W5mhCgkG-8h6Lo',
//   );

//   static const Color blue = AppColors.primaryMain;
//   static const Color yellow = AppColors.primaryButton;
//   @override
//   void initState() {
//     super.initState();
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
//     packageController.dispose();
//     weightController.dispose();
//     approximateWeightController.dispose();
//     pickupPincodeController.dispose();
//     pickupHouseNumberController.dispose();
//     dropHouseNumberController.dispose();
//     pincodeController.dispose();
//     piecesController.dispose();
//     pickupNameController.dispose();
//     pickupPhoneController.dispose();
//     dropNameController.dispose();
//     dropPhoneController.dispose();
//     for (final box in packageBoxes) {
//       box.dispose();
//     }
//     super.dispose();
//   }

//   Future<List<_PlaceSuggestion>> _searchPlaces(String query) async {
//     if (query.trim().length < 2 || _googlePlacesApiKey.isEmpty) return [];
//     final response = await Dio().get(
//       'https://maps.googleapis.com/maps/api/place/autocomplete/json',
//       queryParameters: {
//         'input': query.trim(),
//         'key': _googlePlacesApiKey,
//         'components': 'country:in',
//         'location': '22.5726,88.3639',
//         'radius': 300000,
//         'strictbounds': 'true',
//       },
//     );
//     final data = response.data;
//     if (data is! Map ||
//         data['status'] != 'OK' && data['status'] != 'ZERO_RESULTS') {
//       throw Exception(
//         data is Map
//             ? data['error_message'] ?? 'Places search failed'
//             : 'Places search failed',
//       );
//     }
//     final predictions = data['predictions'];
//     return predictions is List
//         ? predictions
//               .whereType<Map>()
//               .where((item) {
//                 final description = item['description']?.toString() ?? '';
//                 final normalized = description.toLowerCase();
//                 return normalized.contains('west bengal') ||
//                     normalized.contains('kolkata');
//               })
//               .map(
//                 (item) => _PlaceSuggestion(
//                   placeId: item['place_id']?.toString() ?? '',
//                   description: item['description']?.toString() ?? '',
//                 ),
//               )
//               .toList()
//         : [];
//   }

//   Future<_DropLocation> _getPlaceDetails(String placeId) async {
//     final response = await Dio().get(
//       'https://maps.googleapis.com/maps/api/place/details/json',
//       queryParameters: {
//         'place_id': placeId,
//         'fields': 'formatted_address,address_component,geometry',
//         'key': _googlePlacesApiKey,
//       },
//     );
//     final data = response.data;
//     final result = data is Map ? data['result'] : null;
//     if (data is! Map || data['status'] != 'OK' || result is! Map) {
//       throw Exception(
//         data is Map
//             ? data['error_message'] ?? 'Unable to load place'
//             : 'Unable to load place',
//       );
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

//     return _DropLocation(
//       address: result['formatted_address']?.toString() ?? '',
//       city: component('locality').isNotEmpty
//           ? component('locality')
//           : component('administrative_area_level_2'),
//       pincode: component('postal_code'),
//       state: component('administrative_area_level_1'),
//       latitude: location is Map ? coordinate(location['lat']) : null,
//       longitude: location is Map ? coordinate(location['lng']) : null,
//     );
//   }

//   Future<_DropLocation?> _getGoogleLocationFromPincode(String pincode) async {
//     if (_googlePlacesApiKey.isEmpty) return null;
//     final response = await Dio().get(
//       'https://maps.googleapis.com/maps/api/geocode/json',
//       queryParameters: {
//         'address': '$pincode, India',
//         'components': 'country:IN|postal_code:$pincode',
//         'key': _googlePlacesApiKey,
//       },
//     );
//     final data = response.data;
//     final results = data is Map ? data['results'] : null;
//     if (data is! Map ||
//         data['status'] != 'OK' ||
//         results is! List ||
//         results.isEmpty) {
//       return null;
//     }
//     final result = Map<String, dynamic>.from(results.first as Map);
//     String component(String type) {
//       final components = result['address_components'];
//       if (components is! List) return '';
//       for (final item in components.whereType<Map>()) {
//         if (item['types'] is List && item['types'].contains(type)) {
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
//     return _DropLocation(
//       address: result['formatted_address']?.toString() ?? '$pincode, India',
//       city: component('locality').isNotEmpty
//           ? component('locality')
//           : component('administrative_area_level_2'),
//       pincode: component('postal_code').isEmpty
//           ? pincode
//           : component('postal_code'),
//       state: component('administrative_area_level_1'),
//       latitude: location is Map ? coordinate(location['lat']) : null,
//       longitude: location is Map ? coordinate(location['lng']) : null,
//     );
//   }

//   Future<gmaps.LatLng?> _geocodeFullAddress(String address) async {
//     if (_googlePlacesApiKey.isEmpty || address.trim().isEmpty) return null;
//     try {
//       final response = await Dio().get(
//         'https://maps.googleapis.com/maps/api/geocode/json',
//         queryParameters: {
//           'address': address,
//           'components': 'country:IN',
//           'region': 'in',
//           'key': _googlePlacesApiKey,
//         },
//       );
//       final data = response.data;
//       final results = data is Map ? data['results'] : null;
//       if (data is! Map ||
//           data['status'] != 'OK' ||
//           results is! List ||
//           results.isEmpty) {
//         return null;
//       }
//       final first = results.first;
//       final geometry = first is Map ? first['geometry'] : null;
//       final location = geometry is Map ? geometry['location'] : null;
//       final latitude = location is Map ? location['lat'] : null;
//       final longitude = location is Map ? location['lng'] : null;
//       if (latitude is num && longitude is num) {
//         return gmaps.LatLng(latitude.toDouble(), longitude.toDouble());
//       }
//     } catch (_) {}
//     return null;
//   }

//   Future<void> _updateAddressFromPincode({
//     required bool pickup,
//     required String pincode,
//   }) async {
//     if (pincode.length != 6) return;
//     final location = await _getGoogleLocationFromPincode(pincode);
//     if (!mounted || location == null) {
//       if (mounted) {
//         setState(() {
//           if (pickup) {
//             pickupPincodeController.clear();
//             _pickupPincode = '';
//             _pickupPincodeError = 'Enter a valid West Bengal PIN';
//           } else {
//             pincodeController.clear();
//             _dropPincode = '';
//             _dropPincodeError = 'Enter a valid West Bengal PIN';
//           }
//         });
//       }
//       return;
//     }
//     final current = pickup
//         ? pickupPincodeController.text
//         : pincodeController.text;
//     if (current != pincode) return;
//     final isWestBengal =
//         location.state.toLowerCase().contains('west bengal') ||
//         location.address.toLowerCase().contains('west bengal');
//     if (!isWestBengal) {
//       setState(() {
//         if (pickup) {
//           pickupPincodeController.clear();
//           _pickupPincode = '';
//           _pickupPincodeError = 'PIN must be within West Bengal';
//           _pickupAddress = 'Tap to add pickup location';
//           _pickupCity = '';
//           _pickupState = '';
//           _pickupLatitude = null;
//           _pickupLongitude = null;
//         } else {
//           pincodeController.clear();
//           _dropPincode = '';
//           _dropPincodeError = 'PIN must be within West Bengal';
//           _dropAddress = 'Tap to add destination';
//           _dropCity = '';
//           _dropState = '';
//           _dropLatitude = null;
//           _dropLongitude = null;
//         }
//       });
//       _showMessage('Pickup and drop locations must be within West Bengal');
//       return;
//     }
//     setState(() {
//       if (pickup) {
//         _pickupPincodeError = null;
//         _pickupAddress = location.address;
//         _pickupCity = location.city;
//         _pickupState = location.state;
//         _pickupPincode = pincode;
//         _pickupLatitude = location.latitude;
//         _pickupLongitude = location.longitude;
//         pickupHouseNumberController.text = _houseNumberFromAddress(
//           location.address,
//         );
//       } else {
//         _dropPincodeError = null;
//         _dropAddress = location.address;
//         _dropCity = location.city;
//         _dropState = location.state;
//         _dropPincode = pincode;
//         _dropLatitude = location.latitude;
//         _dropLongitude = location.longitude;
//       }
//     });
//   }

//   Future<_DropLocation?> _openDropSearchDialog({
//     bool validateContact = true,
//   }) async {
//     if (validateContact && !_validateDropContact()) return null;
//     if (_googlePlacesApiKey.isEmpty) {
//       _showMessage('Google Places API key is not configured');
//       return null;
//     }
//     final selected = await showDialog<_DropLocation>(
//       context: context,
//       builder: (_) => _PlaceSearchDialog(
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//       ),
//     );
//     if (selected == null || !mounted) return selected;
//     setState(() {
//       _dropAddress = selected.address;
//       dropHouseNumberController.text = _houseNumberFromAddress(
//         selected.address,
//       );
//       _dropCity = selected.city;
//       _dropPincode = selected.pincode;
//       pincodeController.text = selected.pincode;
//       _dropState = selected.state;
//       _dropLatitude = selected.latitude;
//       _dropLongitude = selected.longitude;
//     });
//     final saved = await context.read<BikescreenProvider>().saveDropLocation(
//       payload: _dropLocationPayload(selected),
//     );
//     if (!mounted) return selected;
//     // _showMessage(
//     //   saved
//     //       ? 'Drop address saved successfully'
//     //       : context.read<BikescreenProvider>().errorMessage ??
//     //             'Unable to save drop address',
//     // );
//     return selected;
//   }

//   Future<void> _openLocationDetails({required bool pickup}) async {
//     final result = await showModalBottomSheet<_LocationDetails>(
//       context: context,
//       isScrollControlled: true,
//       backgroundColor: Colors.transparent,
//       builder: (_) => _LocationDetailsSheet(
//         title: pickup ? 'Pickup details' : 'Drop details',
//         initialAddress: pickup
//             ? _pickupAddress
//             : _dropAddress == 'Tap to add destination'
//             ? ''
//             : _dropAddress,
//         initialCity: pickup ? _pickupCity : _dropCity,
//         initialPincode: pickup ? _pickupPincode : _dropPincode,
//         initialState: pickup ? _pickupState : _dropState,
//         initialLatitude: pickup ? _pickupLatitude : _dropLatitude,
//         initialLongitude: pickup ? _pickupLongitude : _dropLongitude,
//         initialHouseNumber: pickup
//             ? pickupHouseNumberController.text
//             : dropHouseNumberController.text,
//         initialName: pickup
//             ? pickupNameController.text
//             : dropNameController.text,
//         initialMobile: pickup
//             ? pickupPhoneController.text
//             : dropPhoneController.text,
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//         getPincodeDetails: _getGoogleLocationFromPincode,
//         openAddressSearch: pickup
//             ? _openPickupSearchDialog
//             : () => _openDropSearchDialog(validateContact: false),
//       ),
//     );
//     if (result == null || !mounted) return;
//     setState(() {
//       if (pickup) {
//         _pickupAddress = result.address;
//         _pickupCity = result.city;
//         _pickupPincode = result.pincode;
//         pickupPincodeController.text = result.pincode;
//         _pickupState = result.state;
//         _pickupLatitude = result.latitude;
//         _pickupLongitude = result.longitude;
//         pickupHouseNumberController.text = result.houseNumber.isNotEmpty
//             ? result.houseNumber
//             : _houseNumberFromAddress(result.address);
//         pickupNameController.text = result.name;
//         pickupPhoneController.text = result.mobile;
//       } else {
//         _dropAddress = result.address;
//         _dropCity = result.city;
//         _dropPincode = result.pincode;
//         pincodeController.text = result.pincode;
//         _dropState = result.state;
//         _dropLatitude = result.latitude;
//         _dropLongitude = result.longitude;
//         dropHouseNumberController.text = result.houseNumber.isNotEmpty
//             ? result.houseNumber
//             : _houseNumberFromAddress(result.address);
//         dropNameController.text = result.name;
//         dropPhoneController.text = result.mobile;
//       }
//     });
//     final payload = {
//       'name': result.name,
//       'mobile': result.mobile,
//       'service_id': 1,
//       'house_numb': result.houseNumber.isNotEmpty
//           ? result.houseNumber
//           : _houseNumberFromAddress(result.address),
//       'street': result.address,
//       'city': result.city,
//       'district': result.city,
//       'state': result.state,
//       'pin': result.pincode,
//       'country': 'India',
//       'country_cde': 'IN',
//       'flag': pickup ? 'pick' : 'drop',
//       'lat': result.latitude,
//       'lon': result.longitude,
//     };
//     final saved = pickup
//         ? await context.read<BikescreenProvider>().savePickupLocation(
//             payload: payload,
//           )
//         : await context.read<BikescreenProvider>().saveDropLocation(
//             payload: payload,
//           );
//     if (!mounted) return;
//     _showMessage(
//       saved
//           ? '${pickup ? 'Pickup' : 'Drop'} address saved successfully'
//           : context.read<BikescreenProvider>().errorMessage ??
//                 'Unable to save address',
//     );
//   }

//   Future<void> _openPickupDetailsBottomSheet() async {
//     await _openLocationDetails(pickup: true);
//   }

//   Future<void> _openDropDetailsBottomSheet() async {
//     await _openLocationDetails(pickup: false);
//   }

//   Future<_DropLocation?> _openPickupSearchDialog() async {
//     if (_googlePlacesApiKey.isEmpty) {
//       _showMessage('Google Places API key is not configured');
//       return null;
//     }
//     final selected = await showDialog<_DropLocation>(
//       context: context,
//       builder: (_) => _PlaceSearchDialog(
//         title: 'Choose Pickup Location',
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//       ),
//     );
//     if (selected == null || !mounted) return selected;
//     setState(() {
//       _pickupAddress = selected.address;
//       pickupHouseNumberController.text = _houseNumberFromAddress(
//         selected.address,
//       );
//       _pickupCity = selected.city;
//       _pickupPincode = selected.pincode;
//       pickupPincodeController.text = selected.pincode;
//       _pickupState = selected.state;
//       _pickupLatitude = selected.latitude;
//       _pickupLongitude = selected.longitude;
//     });
//     return selected;
//   }

//   Future<void> _editDrop() async {
//     if (!_validateDropContact()) return;
//     // if (pincodeController.text.trim().length != 6) {
//     //   _showMessage('Please enter drop PIN first');
//     //   return;
//     // }
//     if (_googlePlacesApiKey.isEmpty) {
//       _showMessage('Google Places API key is not configured');
//       return;
//     }
//     final result = await showDialog<_PickupLocation>(
//       context: context,
//       builder: (_) => _PickupEditDialog(
//         title: 'Edit Drop Location',
//         initialAddress: _dropAddress,
//         initialCity: _dropCity,
//         initialPincode: _dropPincode,
//         initialState: _dropState,
//         initialLatitude: _dropLatitude,
//         initialLongitude: _dropLongitude,
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//         getPincodeDetails: _getGoogleLocationFromPincode,
//         houseNumberController: dropHouseNumberController,
//         phoneController: dropPhoneController,
//         nameController: dropNameController,
//       ),
//     );
//     if (result == null || !mounted) return;
//     if (result.clear) {
//       setState(() {
//         _dropAddress = 'Tap to add destination';
//         _dropCity = '';
//         _dropPincode = '';
//         pincodeController.clear();
//         _dropState = '';
//         _dropLatitude = null;
//         _dropLongitude = null;
//       });
//       return;
//     }
//     var latitude = result.latitude;
//     var longitude = result.longitude;
//     if (latitude == null || longitude == null) {
//       final location = await _geocodeFullAddress(result.address);
//       latitude = location?.latitude;
//       longitude = location?.longitude;
//     }
//     final selected = _DropLocation(
//       address: result.address,
//       city: result.city,
//       pincode: result.pincode,
//       state: result.state,
//       latitude: latitude,
//       longitude: longitude,
//     );
//     setState(() {
//       _dropAddress = result.address;
//       _dropCity = result.city;
//       _dropPincode = result.pincode;
//       pincodeController.text = result.pincode;
//       _dropState = result.state;
//       _dropLatitude = latitude;
//       _dropLongitude = longitude;
//     });
//     final saved = await context.read<BikescreenProvider>().saveDropLocation(
//       payload: _dropLocationPayload(selected),
//     );
//     if (!mounted) return;
//     _showMessage(
//       saved
//           ? 'Drop location saved successfully'
//           : context.read<BikescreenProvider>().errorMessage ??
//                 'Unable to save drop location',
//     );
//   }

//   Map<String, dynamic> _dropLocationPayload(_DropLocation location) {
//     return {
//       'name': dropNameController.text.trim(),
//       'mobile': dropPhoneController.text.trim(),
//       'service_id': 1,
//       'house_numb': dropHouseNumberController.text.trim(),
//       'street': location.address,
//       'city': location.city,
//       'district': location.city,
//       'state': location.state,
//       'pin': location.pincode,
//       'country': 'India',
//       'country_cde': 'IN',
//       'lat': location.latitude,
//       'lon': location.longitude,
//       'flag': 'drop',
//     };
//   }

//   void _showMessage(String message) {
//     ScaffoldMessenger.of(
//       context,
//     ).showSnackBar(SnackBar(content: Text(message)));
//   }

//   bool _validateDropContact() {
//     final name = dropNameController.text.trim();
//     final phone = dropPhoneController.text.trim();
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

//   Future<void> _openSavedLocations() async {
//     final provider = context.read<BikescreenProvider>();
//     await provider.loadLocations(serviceId: 1);
//     if (!mounted) return;
//     if (provider.errorMessage != null && provider.locations.isEmpty) {
//       _showMessage(provider.errorMessage!);
//       return;
//     }
//     final selected = await showDialog<SavedLocation>(
//       context: context,
//       builder: (_) => _SavedLocationDialog(
//         title: 'Select Pickup Location',
//         locations: provider.locations,
//       ),
//     );
//     if (selected == null || !mounted) return;
//     final houseNumber = selected.houseNumber.trim().isNotEmpty
//         ? selected.houseNumber.trim()
//         : _houseNumberFromAddress(selected.address);
//     setState(() {
//       pickupNameController.text = selected.name;
//       pickupPhoneController.text = selected.mobile;
//       _pickupAddress = selected.address;
//       pickupHouseNumberController.text = houseNumber;
//       _pickupCity = selected.city;
//       _pickupPincode = selected.pincode;
//       pickupPincodeController.text = selected.pincode;
//       _pickupState = selected.state;
//       _pickupLatitude = selected.latitude;
//       _pickupLongitude = selected.longitude;
//     });
//   }

//   Future<void> _openSavedDropLocations() async {
//     if (!_validateDropContact()) return;
//     final provider = context.read<BikescreenProvider>();
//     await provider.loadLocations(serviceId: 1);
//     if (!mounted) return;
//     if (provider.errorMessage != null && provider.locations.isEmpty) {
//       _showMessage(provider.errorMessage!);
//       return;
//     }
//     final selected = await showDialog<SavedLocation>(
//       context: context,
//       builder: (_) => _SavedLocationDialog(
//         title: 'Select Drop Location',
//         locations: provider.locations,
//       ),
//     );
//     if (selected == null || !mounted) return;
//     final houseNumber = selected.houseNumber.trim().isNotEmpty
//         ? selected.houseNumber.trim()
//         : _houseNumberFromAddress(selected.address);
//     setState(() {
//       dropNameController.text = selected.name;
//       dropPhoneController.text = selected.mobile;
//       _dropAddress = selected.address;
//       dropHouseNumberController.text = houseNumber;
//       _dropCity = selected.city;
//       _dropPincode = selected.pincode;
//       pincodeController.text = selected.pincode;
//       _dropState = selected.state;
//       _dropLatitude = selected.latitude;
//       _dropLongitude = selected.longitude;
//     });
//     await _chooseVehicle();
//   }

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
//         _pickupLatitude = position.latitude;
//         _pickupLongitude = position.longitude;
//         _pickupAddress = [
//           place?.street,
//           place?.subLocality,
//           place?.locality,
//         ].where((value) => value?.trim().isNotEmpty == true).join(', ');
//         _pickupCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//         _pickupPincode = place?.postalCode ?? '';
//         pickupPincodeController.text = _pickupPincode;
//         _pickupState = place?.administrativeArea ?? '';
//         if (_pickupAddress.isEmpty) _pickupAddress = 'Current location';
//         pickupHouseNumberController.text = _houseNumberFromAddress(
//           _pickupAddress,
//         );
//       });
//     } catch (error) {
//       if (!mounted) return;
//       setState(
//         () => _pickupAddress = error.toString().replaceFirst('Exception: ', ''),
//       );
//     }
//   }

//   Future<void> _pickLocationFromMap({
//     required bool pickup,
//     required String address,
//   }) async {
//     var initial = pickup
//         ? (_pickupLatitude != null && _pickupLongitude != null
//               ? gmaps.LatLng(_pickupLatitude!, _pickupLongitude!)
//               : const gmaps.LatLng(22.5726, 88.3639))
//         : (_dropLatitude != null && _dropLongitude != null
//               ? gmaps.LatLng(_dropLatitude!, _dropLongitude!)
//               : const gmaps.LatLng(22.5726, 88.3639));

//     if (address.trim().isNotEmpty &&
//         address != 'Fetching current location...' &&
//         address != 'Tap to add destination') {
//       try {
//         if (_googlePlacesApiKey.isNotEmpty) {
//           final response = await Dio().get(
//             'https://maps.googleapis.com/maps/api/geocode/json',
//             queryParameters: {
//               'address': address,
//               'components': 'country:IN',
//               'region': 'in',
//               'key': _googlePlacesApiKey,
//             },
//           );
//           final data = response.data;
//           final results = data is Map ? data['results'] : null;
//           if (data is Map &&
//               data['status'] == 'OK' &&
//               results is List &&
//               results.isNotEmpty) {
//             final first = results.first;
//             final geometry = first is Map ? first['geometry'] : null;
//             final location = geometry is Map ? geometry['location'] : null;
//             final latitude = location is Map ? location['lat'] : null;
//             final longitude = location is Map ? location['lng'] : null;
//             if (latitude is num && longitude is num) {
//               initial = gmaps.LatLng(latitude.toDouble(), longitude.toDouble());
//             }
//           }
//         }
//       } catch (_) {
//         // Keep the saved coordinates when the address cannot be geocoded.
//       }
//     }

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
//               height: 420,
//               child: gmaps.GoogleMap(
//                 initialCameraPosition: gmaps.CameraPosition(
//                   target: initial,
//                   zoom: 15,
//                 ),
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
//                 onTap: (value) {
//                   setDialogState(() => marker = value);
//                 },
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
//                     : () {
//                         Navigator.pop(dialogContext, marker);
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
//       final fullAddress = [
//         place?.name,
//         place?.street,
//         place?.subLocality,
//         place?.locality,
//         place?.administrativeArea,
//         place?.postalCode,
//         place?.country,
//       ].where((value) => value?.trim().isNotEmpty == true).join(', ');
//       final address = fullAddress.isEmpty
//           ? 'Selected map location'
//           : fullAddress;
//       final pincode = place?.postalCode ?? '';
//       setState(() {
//         if (pickup) {
//           _pickupAddress = address;
//           _pickupCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//           _pickupState = place?.administrativeArea ?? '';
//           _pickupPincode = pincode;
//           pickupPincodeController.text = pincode;
//           pickupHouseNumberController.text = _houseNumberFromAddress(address);
//           _pickupLatitude = selected.latitude;
//           _pickupLongitude = selected.longitude;
//         } else {
//           _dropAddress = address;
//           _dropCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//           _dropState = place?.administrativeArea ?? '';
//           _dropPincode = pincode;
//           pincodeController.text = pincode;
//           dropHouseNumberController.text = _houseNumberFromAddress(address);
//           _dropLatitude = selected.latitude;
//           _dropLongitude = selected.longitude;
//         }
//       });
//     } catch (_) {
//       _showMessage('Unable to read address from selected map location');
//     }
//   }

//   Future<void> _editPickup() async {
//     if (pickupPincodeController.text.trim().length != 6) {
//       _showMessage('Please enter pickup PIN first');
//       return;
//     }
//     final result = await showDialog<_PickupLocation>(
//       context: context,
//       builder: (_) => _PickupEditDialog(
//         initialAddress: _pickupAddress,
//         initialCity: _pickupCity,
//         initialPincode: _pickupPincode,
//         initialState: _pickupState,
//         initialLatitude: _pickupLatitude,
//         initialLongitude: _pickupLongitude,
//         searchPlaces: _searchPlaces,
//         getPlaceDetails: _getPlaceDetails,
//         getPincodeDetails: _getGoogleLocationFromPincode,
//         houseNumberController: pickupHouseNumberController,
//         phoneController: pickupPhoneController,
//         nameController: pickupNameController,
//       ),
//     );
//     if (result == null || !mounted) return;
//     if (result.clear) {
//       setState(() {
//         _pickupAddress = '';
//         _pickupCity = '';
//         _pickupPincode = '';
//         pickupPincodeController.clear();
//         _pickupState = '';
//         _pickupLatitude = null;
//         _pickupLongitude = null;
//       });
//       return;
//     }
//     var latitude = result.latitude;
//     var longitude = result.longitude;
//     if (latitude == null || longitude == null) {
//       final location = await _geocodeFullAddress(result.address);
//       latitude = location?.latitude;
//       longitude = location?.longitude;
//     }
//     setState(() {
//       _pickupAddress = result.address;
//       _pickupCity = result.city;
//       _pickupPincode = result.pincode;
//       pickupPincodeController.text = result.pincode;
//       _pickupState = result.state;
//       _pickupLatitude = latitude;
//       _pickupLongitude = longitude;
//     });
//     final saved = await context.read<BikescreenProvider>().savePickupLocation(
//       payload: {
//         'name': pickupNameController.text.trim(),
//         'mobile': pickupPhoneController.text.trim(),
//         'service_id': 1,
//         'house_numb': pickupHouseNumberController.text.trim(),
//         'street': result.address,
//         'city': result.city,
//         'district': result.city,
//         'state': result.state,
//         'pin': result.pincode,
//         'country': 'India',
//         'country_cde': 'IN',
//         "flag": "pick",
//         'lat': latitude,
//         'lon': longitude,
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

//   Widget _dialogField(
//     TextEditingController controller,
//     String label, {
//     TextInputType? type,
//     bool readOnly = false,
//   }) {
//     return Padding(
//       padding: const EdgeInsets.only(bottom: 10),
//       child: TextField(
//         controller: controller,
//         readOnly: readOnly,
//         keyboardType: type,
//         decoration: InputDecoration(
//           labelText: label,
//           border: const OutlineInputBorder(),
//         ),
//       ),
//     );
//   }

//   Future<void> _chooseVehicle() async {
//     if (_isLoadingRates) return;
//     // if (pickupHouseNumberController.text.trim().isEmpty) {
//     //   _showMessage('Please enter pickup house number');
//     //   return;
//     // }
//     // if (dropHouseNumberController.text.trim().isEmpty) {
//     //   _showMessage('Please enter drop house number');
//     //   return;
//     // }
//     // if (packageController.text.trim().isEmpty) {
//     //   ScaffoldMessenger.of(context).showSnackBar(
//     //     const SnackBar(content: Text('Please enter package description')),
//     //   );
//     // if (weightController.text.trim().isEmpty) {
//     //   ScaffoldMessenger.of(context).showSnackBar(
//     //     const SnackBar(content: Text('Please enter Approx weight')),
//     //   );

//     //   final approximateWeight =
//     //       double.tryParse(approximateWeightController.text) ?? 0;

//     //   final volumetricWeight = packageBoxes.fold<double>(
//     //     0,
//     //     (total, box) => total + box.volumetricWeight,
//     //   );
//     //  Navigator.push(
//     //         context,
//     //         MaterialPageRoute(
//     //           builder: (_) => ChooseTruckScreen(
//     //             approximateWeightKg: approximateWeight,
//     //             volumetricWeightKg: volumetricWeight,
//     //           ),
//     //         ),
//     //       );
//     //   return;
//     // }
//     // if (pickupNameController.text.trim().isEmpty ||
//     //     pickupPhoneController.text.trim().length != 10 ||
//     //     dropNameController.text.trim().isEmpty ||
//     //     dropPhoneController.text.trim().length != 10) {
//     //   _showMessage(
//     //     'Please enter pickup and drop name with valid 10-digit phone number',
//     //   );
//     //   return;
//     // }
//     if (!_isWithinWestBengalServiceArea(_pickupLatitude, _pickupLongitude) ||
//         !_isWithinWestBengalServiceArea(_dropLatitude, _dropLongitude)) {
//       _showMessage(
//         'Pickup and drop locations must be within 300 km of Kolkata',
//       );
//       return;
//     }
//     final pickupDropDistance = Geolocator.distanceBetween(
//       _pickupLatitude!,
//       _pickupLongitude!,
//       _dropLatitude!,
//       _dropLongitude!,
//     );
//     if (pickupDropDistance > 300000) {
//       _showMessage('Pickup and drop distance must be within 300 km');
//       return;
//     }
//     final weight = double.tryParse(weightController.text.trim());
//     if (weight == null || weight <= 0) {
//       _showMessage('Please enter a valid weight');
//       return;
//     }
//     if (_pickupPincode.trim().isEmpty || _dropPincode.trim().isEmpty) {
//       _showMessage('Please select valid pickup and drop pincodes');
//       return;
//     }
//     final provider = context.read<TruckLocalProvider>();
//     final pincodeResults = await Future.wait([
//       provider.checkPincode(pincode: _pickupPincode.trim()),
//       provider.checkPincode(pincode: _dropPincode.trim()),
//     ]);
//     // if (!mounted) return;
//     // if (pincodeResults.any((result) => result == null)) {
//     //   _showMessage(
//     //     provider.errorMessage ?? 'Unable to check pincode serviceability',
//     //   );
//     //   return;
//     // }
//     // final hasAvailableServiceMessage = pincodeResults.any(
//     //   (result) => result!.message.toLowerCase().contains(
//     //     'service is available for this pincode',
//     //   ),
//     // );
//     // if (hasAvailableServiceMessage) {
//     //   _showMessage('Truck service is not available for this pincode');
//     //   return;
//     // }
//     setState(() => _isLoadingRates = true);
//     final rates = await provider.loadRates(
//       payload: {
//         'service_id': 1,
//         'sub_service_id': 3,
//         'package_type_id': 1,
//         'weight': weight,
//         'pickup_lat': _pickupLatitude,
//         'pickup_lng': _pickupLongitude,
//         'drop_lat': _dropLatitude,
//         'drop_lng': _dropLongitude,
//         'pickup_pincode': _pickupPincode.trim(),
//         'delivery_pincode': _dropPincode.trim(),
//       },
//     );
//     if (!mounted) return;
//     setState(() => _isLoadingRates = false);
//     if (rates == null || rates.rates.isEmpty) {
//       _showMessage(
//         context.read<TruckLocalProvider>().errorMessage ??
//             'No truck rate found',
//       );
//       return;
//     }
//     Navigator.push(
//       context,
//       MaterialPageRoute(
//         builder: (_) => ChooseTruckScreen(
//           rateResponse: rates,
//           approximateWeightKg: weight,
//           volumetricWeightKg: 0,
//           pickupAddress: _pickupAddress,
//           dropAddress: _dropAddress,
//           pickup: {
//             'name': pickupNameController.text.trim(),
//             'mobile': pickupPhoneController.text.trim(),
//             'address': _pickupAddress,
//             'house_no': pickupHouseNumberController.text.trim(),
//             'city': _pickupCity,
//             'state': _pickupState,
//             'pincode': _pickupPincode,
//             'lat': _pickupLatitude,
//             'lng': _pickupLongitude,
//             'country': 'India',
//           },
//           drop: {
//             'name': dropNameController.text.trim(),
//             'mobile': dropPhoneController.text.trim(),
//             'address': _dropAddress,
//             'house_no': dropHouseNumberController.text.trim(),
//             'city': _dropCity,
//             'state': _dropState,
//             'pincode': _dropPincode,
//             'lat': _dropLatitude,
//             'lng': _dropLongitude,
//             'country': 'India',
//           },
//           onDropDetailsRequired: () {
//             Navigator.of(context).pop();
//             Navigator.of(context).pop();
//             WidgetsBinding.instance.addPostFrameCallback((_) {
//               if (mounted) _openDropDetailsBottomSheet();
//             });
//           },
//         ),
//       ),
//     );
//   }

//   bool _isWithinWestBengalServiceArea(double? latitude, double? longitude) {
//     if (latitude == null || longitude == null) return false;
//     const kolkataLatitude = 22.5726;
//     const kolkataLongitude = 88.3639;
//     return Geolocator.distanceBetween(
//           kolkataLatitude,
//           kolkataLongitude,
//           latitude,
//           longitude,
//         ) <=
//         300000;
//   }

//   Widget _textField({
//     required TextEditingController controller,
//     required String hintText,
//     TextInputType? keyboardType,
//     ValueChanged<String>? onChanged,
//   }) {
//     return TextField(
//       controller: controller,
//       keyboardType: keyboardType,
//       onChanged: onChanged,
//       decoration: InputDecoration(
//         hintText: hintText,
//         filled: true,
//         fillColor: Colors.white,
//         contentPadding: const EdgeInsets.symmetric(
//           horizontal: 16,
//           vertical: 15,
//         ),
//         border: OutlineInputBorder(borderRadius: BorderRadius.circular(15)),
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
//             (index) => _packageBoxCard(index, packageBoxes[index]),
//           ),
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

//   Widget _packageBoxCard(int index, PackageBox box) {
//     InputDecoration decoration(String hint) => InputDecoration(
//       hintText: hint,
//       filled: true,
//       fillColor: Colors.white,
//       contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
//       border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
//     );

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
//           const SizedBox(height: 6),
//           Row(
//             children: [
//               Expanded(
//                 child: TextField(
//                   controller: box.lengthController,
//                   keyboardType: TextInputType.number,
//                   onChanged: (_) => setState(() {}),
//                   decoration: decoration('Length (cm)'),
//                 ),
//               ),
//               const SizedBox(width: 6),
//               Expanded(
//                 child: TextField(
//                   controller: box.breadthController,
//                   keyboardType: TextInputType.number,
//                   onChanged: (_) => setState(() {}),
//                   decoration: decoration('Breadth (cm)'),
//                 ),
//               ),
//               const SizedBox(width: 6),
//               Expanded(
//                 child: TextField(
//                   controller: box.heightController,
//                   keyboardType: TextInputType.number,
//                   onChanged: (_) => setState(() {}),
//                   decoration: decoration('Height (cm)'),
//                 ),
//               ),
//             ],
//           ),
//           const SizedBox(height: 4),
//           Text(
//             'Volumetric weight: ${box.volumetricWeight.toStringAsFixed(2)} kg',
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

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: const Color(0xFFF2F2F7),
//       body: SafeArea(
//         child: Column(
//           children: [
//             _buildHeader(context),

//             Expanded(
//               child: SingleChildScrollView(
//                 padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
//                 child: Column(
//                   crossAxisAlignment: CrossAxisAlignment.start,
//                   children: [
//                     const SizedBox(height: 14),

//                     _buildLocationCard(),

//                     const SizedBox(height: 22),
//                     if (_pickupAddress.trim().isNotEmpty &&
//                         _dropAddress.trim().isNotEmpty &&
//                         _dropAddress != 'Tap to add destination' &&
//                         _pickupLatitude != null &&
//                         _pickupLongitude != null &&
//                         _dropLatitude != null &&
//                         _dropLongitude != null)
//                       _buildRouteMap(),

//                     // const Text(
//                     //   'Select Your Package',
//                     //   style: TextStyle(
//                     //     fontSize: 18,
//                     //     fontWeight: FontWeight.bold,
//                     //   ),
//                     // ),
//                     // const SizedBox(height: 8),

//                     // Row(
//                     //   children: [
//                     //     Expanded(
//                     //       child: _packageTypeCard(
//                     //         title: 'Document',
//                     //         icon: Icons.mail_outline,
//                     //         packageType: 'Document',
//                     //       ),
//                     //     ),
//                     //     const SizedBox(width: 18),
//                     //     Expanded(
//                     //       child: _packageTypeCard(
//                     //         title: 'Non-document',
//                     //         icon: Icons.inventory_2_outlined,
//                     //         packageType: 'Non-document',
//                     //       ),
//                     //     ),
//                     //   ],
//                     // ),
//                     // const Text(
//                     //   'Select Package Size',
//                     //   style: TextStyle(
//                     //     fontSize: 18,
//                     //     fontWeight: FontWeight.bold,
//                     //   ),
//                     // ),

//                     // const SizedBox(height: 8),

//                     // Wrap(
//                     //   spacing: 8,
//                     //   children: [
//                     //     _packageSizeChip('0 - 500g'),
//                     //     _packageSizeChip('500g - 1kg'),
//                     //     _packageSizeChip('Greater than 1kg'),
//                     //   ],
//                     // ),

//                     // const SizedBox(height: 18),

//                     // const Text(
//                     //   'Enter Package Details',
//                     //   style: TextStyle(
//                     //     fontSize: 18,
//                     //     fontWeight: FontWeight.bold,
//                     //   ),
//                     // ),

//                     // const SizedBox(height: 10),
//                     // Row(
//                     //   children: [
//                     //     const SizedBox(
//                     //       width: 190,
//                     //       child: Text(
//                     //         'Number of Total Pieces :',
//                     //         style: TextStyle(
//                     //           fontSize: 13,
//                     //           fontWeight: FontWeight.bold,
//                     //         ),
//                     //       ),
//                     //     ),
//                     //     Expanded(
//                     //       child: _textField(
//                     //         controller: piecesController,
//                     //         hintText: '1',
//                     //         keyboardType: TextInputType.number,
//                     //         onChanged: _onPiecesChanged,
//                     //       ),
//                     //     ),
//                     //   ],
//                     // ),
//                     // const SizedBox(height: 8),

//                     // Row(
//                     //   crossAxisAlignment: CrossAxisAlignment.start,
//                     //   children: [
//                     //     const SizedBox(
//                     //       width: 190,
//                     //       child: Padding(
//                     //         padding: EdgeInsets.only(top: 14),
//                     //         child: Text(
//                     //           'Approximate Weight (KG) :',
//                     //           style: TextStyle(
//                     //             fontSize: 13,
//                     //             fontWeight: FontWeight.bold,
//                     //           ),
//                     //         ),
//                     //       ),
//                     //     ),
//                     //     Expanded(
//                     //       child: Column(
//                     //         crossAxisAlignment: CrossAxisAlignment.start,
//                     //         children: [
//                     //           _textField(
//                     //             controller: approximateWeightController,
//                     //             hintText: 'e.g., 2.5',
//                     //             keyboardType: TextInputType.number,
//                     //           ),
//                     //           if (selectedPackageSize != 'Greater than 1kg')
//                     //             Padding(
//                     //               padding: const EdgeInsets.only(
//                     //                 left: 4,
//                     //                 top: 4,
//                     //               ),
//                     //               child: Text(
//                     //                 '💡 Weight set to '
//                     //                 '${approximateWeightController.text}kg '
//                     //                 'for this size',
//                     //                 style: const TextStyle(
//                     //                   color: Color(0xFF536078),
//                     //                   fontSize: 12,
//                     //                 ),
//                     //               ),
//                     //             ),
//                     //         ],
//                     //       ),
//                     //     ),
//                     //   ],
//                     // ),

//                     // if (selectedPackageType == 'Non-document') ...[
//                     //   const SizedBox(height: 16),
//                     //   _packageBoxesWidget(),
//                     // ],

//                     // const Text(
//                     //   'PACKAGE DESCRIPTION',
//                     //   style: TextStyle(
//                     //     color: Color(0xFF667085),
//                     //     fontSize: 12,
//                     //     fontWeight: FontWeight.w600,
//                     //     letterSpacing: .6,
//                     //   ),
//                     // ),

//                     // const SizedBox(height: 6),

//                     // TextField(
//                     //   controller: packageController,
//                     //   decoration: _inputDecoration(
//                     //     'e.g. Documents, parcel, spare parts...',
//                     //   ),
//                     // ),
//                     // const SizedBox(height: 16),

//                     // const Text(
//                     //   'PIN CODE',
//                     //   style: TextStyle(
//                     //     color: Color(0xFF667085),
//                     //     fontSize: 12,
//                     //     fontWeight: FontWeight.w600,
//                     //     letterSpacing: .6,
//                     //   ),
//                     // ),
//                     // const SizedBox(height: 6),
//                   ],
//                 ),
//               ),
//             ),
//             SafeArea(
//               top: false,
//               minimum: const EdgeInsets.fromLTRB(16, 8, 16, 12),
//               child: SizedBox(
//                 width: double.infinity,
//                 height: 60,
//                 child: ElevatedButton(
//                   onPressed: _isLoadingRates ? null : _chooseVehicle,
//                   style: ElevatedButton.styleFrom(
//                     backgroundColor: yellow,
//                     foregroundColor: blue,
//                     elevation: 0,
//                     shape: RoundedRectangleBorder(
//                       borderRadius: BorderRadius.circular(16),
//                     ),
//                   ),
//                   child: _isLoadingRates
//                       ? const SizedBox(
//                           width: 22,
//                           height: 22,
//                           child: CircularProgressIndicator(strokeWidth: 2),
//                         )
//                       : const Text(
//                           'Choose Vehicle →',
//                           style: TextStyle(
//                             fontSize: 16,
//                             fontWeight: FontWeight.bold,
//                           ),
//                         ),
//                 ),
//               ),
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _buildHeader(BuildContext context) {
//     return SizedBox(
//       height: 110,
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
//                   'Truck Delivery',
//                   style: TextStyle(
//                     color: Colors.white,
//                     fontSize: 21,
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),
//               ],
//             ),

//             const SizedBox(height: 3),

//             const Text(
//               'Bike or Truck — picked up in minutes',
//               style: TextStyle(color: Colors.white60, fontSize: 13),
//             ),
//             const SizedBox(height: 6),
//             // _buildSteps(),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _buildSteps() {
//     return Row(
//       children: [
//         _stepItem('1', 'Address', true),
//         _stepLine(),
//         _stepItem('2', 'Vehicle', false),
//         _stepLine(),
//         _stepItem('3', 'Confirm', false),
//       ],
//     );
//   }

//   Widget _stepItem(String number, String title, bool active) {
//     return Column(
//       children: [
//         Container(
//           width: 28,
//           height: 28,
//           alignment: Alignment.center,
//           decoration: BoxDecoration(
//             shape: BoxShape.circle,
//             color: active ? yellow : Colors.white24,
//             border: Border.all(
//               color: active ? const Color(0xFFD6A900) : Colors.white54,
//               width: 1.5,
//             ),
//           ),
//           child: Text(
//             number,
//             style: TextStyle(
//               color: active ? blue : Colors.white70,
//               fontWeight: FontWeight.bold,
//             ),
//           ),
//         ),
//         const SizedBox(height: 5),
//         Text(
//           title,
//           style: TextStyle(
//             color: active ? yellow : Colors.white70,
//             fontSize: 10,
//             fontWeight: active ? FontWeight.bold : FontWeight.normal,
//           ),
//         ),
//       ],
//     );
//   }

//   Widget _stepLine() {
//     return Expanded(
//       child: Container(
//         height: 2,
//         margin: const EdgeInsets.only(bottom: 20),
//         color: Colors.white54,
//       ),
//     );
//   }

//   Future<void> _updateRouteMarkerFromDrag({
//     required bool pickup,
//     required gmaps.LatLng location,
//   }) async {
//     final previous = pickup
//         ? gmaps.LatLng(_pickupLatitude!, _pickupLongitude!)
//         : gmaps.LatLng(_dropLatitude!, _dropLongitude!);
//     if (!mounted) return;
//     setState(() {
//       if (pickup) {
//         _pickupLatitude = location.latitude;
//         _pickupLongitude = location.longitude;
//       } else {
//         _dropLatitude = location.latitude;
//         _dropLongitude = location.longitude;
//       }
//     });

//     try {
//       final places = await placemarkFromCoordinates(
//         location.latitude,
//         location.longitude,
//       );
//       final place = places.isNotEmpty ? places.first : null;
//       final state = place?.administrativeArea ?? '';
//       if (!state.toLowerCase().contains('west bengal')) {
//         if (mounted) {
//           setState(() {
//             if (pickup) {
//               _pickupLatitude = previous.latitude;
//               _pickupLongitude = previous.longitude;
//             } else {
//               _dropLatitude = previous.latitude;
//               _dropLongitude = previous.longitude;
//             }
//           });
//           _showMessage(
//             pickup
//                 ? 'Pickup marker must stay within West Bengal'
//                 : 'Drop marker must stay within West Bengal',
//           );
//         }
//         return;
//       }

//       final fullAddress = [
//         place?.name,
//         place?.street,
//         place?.subLocality,
//         place?.locality,
//       ].where((value) => value?.trim().isNotEmpty == true).join(', ');
//       final address = fullAddress.isEmpty
//           ? 'Selected map location'
//           : fullAddress;
//       final pincode = place?.postalCode ?? '';
//       if (!mounted) return;
//       setState(() {
//         if (pickup) {
//           _pickupAddress = address;
//           _pickupCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//           _pickupPincode = pincode;
//           pickupPincodeController.text = pincode;
//           _pickupState = state;
//           pickupHouseNumberController.text = _houseNumberFromAddress(address);
//         } else {
//           _dropAddress = address;
//           _dropCity = place?.locality ?? place?.subAdministrativeArea ?? '';
//           _dropPincode = pincode;
//           pincodeController.text = pincode;
//           _dropState = state;
//           dropHouseNumberController.text = _houseNumberFromAddress(address);
//         }
//       });
//     } catch (_) {
//       if (!mounted) return;
//       setState(() {
//         if (pickup) {
//           _pickupLatitude = previous.latitude;
//           _pickupLongitude = previous.longitude;
//         } else {
//           _dropLatitude = previous.latitude;
//           _dropLongitude = previous.longitude;
//         }
//       });
//       _showMessage('Unable to read address from dragged map marker');
//     }
//   }

//   List<gmaps.LatLng> _curvedRoutePoints(
//     gmaps.LatLng pickup,
//     gmaps.LatLng drop,
//   ) {
//     final deltaLatitude = drop.latitude - pickup.latitude;
//     final deltaLongitude = drop.longitude - pickup.longitude;
//     final distance = math.sqrt(
//       deltaLatitude * deltaLatitude + deltaLongitude * deltaLongitude,
//     );
//     if (distance == 0) return [pickup, drop];
//     final curveOffset = (distance * .35).clamp(.01, .08);
//     final control = gmaps.LatLng(
//       (pickup.latitude + drop.latitude) / 2 -
//           deltaLongitude / distance * curveOffset,
//       (pickup.longitude + drop.longitude) / 2 +
//           deltaLatitude / distance * curveOffset,
//     );

//     return List<gmaps.LatLng>.generate(20, (index) {
//       final t = index / 19;
//       final inverse = 1 - t;
//       return gmaps.LatLng(
//         inverse * inverse * pickup.latitude +
//             2 * inverse * t * control.latitude +
//             t * t * drop.latitude,
//         inverse * inverse * pickup.longitude +
//             2 * inverse * t * control.longitude +
//             t * t * drop.longitude,
//       );
//     });
//   }

//   Widget _buildRouteMap() {
//     const kolkata = gmaps.LatLng(22.5726, 88.3639);
//     final pickup = _pickupLatitude != null && _pickupLongitude != null
//         ? gmaps.LatLng(_pickupLatitude!, _pickupLongitude!)
//         : null;
//     final drop = _dropLatitude != null && _dropLongitude != null
//         ? gmaps.LatLng(_dropLatitude!, _dropLongitude!)
//         : null;
//     final points = [if (pickup != null) pickup, if (drop != null) drop];
//     final center = points.isEmpty
//         ? kolkata
//         : gmaps.LatLng(
//             points.map((point) => point.latitude).reduce((a, b) => a + b) /
//                 points.length,
//             points.map((point) => point.longitude).reduce((a, b) => a + b) /
//                 points.length,
//           );

//     return Padding(
//       padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
//       child: SizedBox(
//         height: 300,
//         width: double.infinity,
//         child: ClipRRect(
//           borderRadius: BorderRadius.circular(16),
//           child: Stack(
//             children: [
//               gmaps.GoogleMap(
//                 onMapCreated: (controller) => _routeMapController = controller,
//                 initialCameraPosition: gmaps.CameraPosition(
//                   target: center,
//                   zoom: points.length > 1 ? 11.5 : 12.5,
//                 ),
//                 gestureRecognizers: <Factory<OneSequenceGestureRecognizer>>{
//                   Factory<OneSequenceGestureRecognizer>(
//                     () => EagerGestureRecognizer(),
//                   ),
//                 },
//                 markers: {
//                   if (pickup != null)
//                     gmaps.Marker(
//                       markerId: const gmaps.MarkerId('pickup_route_marker'),
//                       position: pickup,
//                       draggable: true,
//                       onDragEnd: (location) => _updateRouteMarkerFromDrag(
//                         pickup: true,
//                         location: location,
//                       ),
//                       icon: gmaps.BitmapDescriptor.defaultMarkerWithHue(
//                         gmaps.BitmapDescriptor.hueYellow,
//                       ),
//                       infoWindow: const gmaps.InfoWindow(title: 'Pickup'),
//                     ),
//                   if (drop != null)
//                     gmaps.Marker(
//                       markerId: const gmaps.MarkerId('drop_route_marker'),
//                       position: drop,
//                       draggable: true,
//                       onDragEnd: (location) => _updateRouteMarkerFromDrag(
//                         pickup: false,
//                         location: location,
//                       ),
//                       icon: gmaps.BitmapDescriptor.defaultMarkerWithHue(
//                         gmaps.BitmapDescriptor.hueAzure,
//                       ),
//                       infoWindow: const gmaps.InfoWindow(title: 'Drop'),
//                     ),
//                 },
//                 polylines: pickup != null && drop != null
//                     ? {
//                         gmaps.Polyline(
//                           polylineId: const gmaps.PolylineId('pickup_to_drop'),
//                           points: _curvedRoutePoints(pickup, drop),
//                           color: Colors.black,
//                           width: 4,
//                         ),
//                       }
//                     : {},
//                 zoomControlsEnabled: false,
//                 myLocationButtonEnabled: false,
//                 compassEnabled: false,
//               ),
//               Positioned(
//                 right: 10,
//                 bottom: 10,
//                 child: Column(
//                   children: [
//                     _routeZoomButton(
//                       icon: Icons.add,
//                       onPressed: () => _routeMapController?.animateCamera(
//                         gmaps.CameraUpdate.zoomIn(),
//                       ),
//                     ),
//                     const SizedBox(height: 6),
//                     _routeZoomButton(
//                       icon: Icons.remove,
//                       onPressed: () => _routeMapController?.animateCamera(
//                         gmaps.CameraUpdate.zoomOut(),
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

//   Widget _routeZoomButton({
//     required IconData icon,
//     required VoidCallback onPressed,
//   }) {
//     return Material(
//       color: Colors.white,
//       borderRadius: BorderRadius.circular(6),
//       elevation: 2,
//       child: InkWell(
//         onTap: onPressed,
//         borderRadius: BorderRadius.circular(6),
//         child: SizedBox(
//           width: 36,
//           height: 36,
//           child: Icon(icon, color: Colors.black87),
//         ),
//       ),
//     );
//   }

//   Widget _buildLocationCard() {
//     return Column(
//       children: [
//         _truckLocationCard(pickup: true),
//         const SizedBox(height: 6),
//         _truckLocationCard(pickup: false),
//       ],
//     );
//   }

//   Widget _truckLocationCard({required bool pickup}) {
//     final address = pickup ? _pickupAddress : _dropAddress;
//     final city = pickup ? _pickupCity : _dropCity;
//     final pincode = pickup ? _pickupPincode : _dropPincode;
//     final state = pickup ? _pickupState : _dropState;
//     const showInlineLocationFields = false;

//     return Container(
//       padding: const EdgeInsets.fromLTRB(8, 8, 8, 6),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(17),
//         boxShadow: const [
//           BoxShadow(color: Colors.black12, blurRadius: 8, offset: Offset(0, 3)),
//         ],
//       ),
//       child: Column(
//         children: [
//           _truckLocationHeader(pickup: pickup),
//           // ignore: dead_code
//           if (showInlineLocationFields) ...[
//             const SizedBox(height: 5),
//             Row(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 Expanded(
//                   child: Column(
//                     crossAxisAlignment: CrossAxisAlignment.start,
//                     children: [
//                       _pinCodeField(
//                         label: 'Drop PIN',
//                         controller: pincodeController,
//                         hint: 'Drop PIN',
//                         readOnly: false,
//                         onChanged: (value) {
//                           _dropPincode = value;
//                           _dropPincodeError = null;
//                           if (value.trim().isEmpty) {
//                             setState(() {
//                               _dropAddress = 'Tap to add destination';
//                               _dropCity = '';
//                               _dropState = '';
//                               _dropLatitude = null;
//                               _dropLongitude = null;
//                             });
//                           }
//                           _updateAddressFromPincode(
//                             pickup: false,
//                             pincode: value,
//                           );
//                         },
//                       ),
//                       if (_dropPincodeError != null)
//                         Text(
//                           _dropPincodeError!,
//                           style: const TextStyle(
//                             color: Colors.red,
//                             fontSize: 11,
//                             fontWeight: FontWeight.w600,
//                           ),
//                         ),
//                     ],
//                   ),
//                 ),
//                 const SizedBox(width: 10),
//                 Expanded(
//                   child: Column(
//                     crossAxisAlignment: CrossAxisAlignment.start,
//                     children: [
//                       const Text(
//                         'DROP HOUSE NO',
//                         style: TextStyle(
//                           color: Color(0xFF667085),
//                           fontSize: 11,
//                           fontWeight: FontWeight.w600,
//                         ),
//                       ),
//                       const SizedBox(height: 5),
//                       TextField(
//                         controller: dropHouseNumberController,
//                         decoration: InputDecoration(
//                           hintText: 'Drop House No',
//                           filled: true,
//                           fillColor: Colors.white,
//                           contentPadding: const EdgeInsets.symmetric(
//                             horizontal: 12,
//                             vertical: 8,
//                           ),
//                           border: OutlineInputBorder(
//                             borderRadius: BorderRadius.circular(14),
//                             borderSide: const BorderSide(
//                               color: Color(0xFFE0E2E8),
//                             ),
//                           ),
//                           enabledBorder: OutlineInputBorder(
//                             borderRadius: BorderRadius.circular(14),
//                             borderSide: const BorderSide(
//                               color: Color(0xFFE0E2E8),
//                             ),
//                           ),
//                         ),
//                       ),
//                     ],
//                   ),
//                 ),
//               ],
//             ),
//             Row(
//               children: [
//                 Expanded(child: _contactField(dropNameController, 'Drop name')),
//                 const SizedBox(width: 10),
//                 Expanded(
//                   child: _contactField(
//                     dropPhoneController,
//                     'Drop phone',
//                     phone: true,
//                   ),
//                 ),
//               ],
//             ),
//           ],
//           const SizedBox(height: 6),
//           Row(
//             crossAxisAlignment: CrossAxisAlignment.start,
//             children: [
//               IconButton(
//                 onPressed: () =>
//                     _pickLocationFromMap(pickup: pickup, address: address),
//                 icon: Icon(
//                   Icons.map_outlined,
//                   color: pickup ? yellow : Colors.black,
//                   size: 22,
//                 ),
//                 tooltip: pickup ? 'Choose pickup on map' : 'Choose drop on map',
//                 padding: EdgeInsets.zero,
//                 constraints: const BoxConstraints(minWidth: 32, minHeight: 32),
//               ),
//               const SizedBox(width: 10),
//               Expanded(
//                 child: InkWell(
//                   onTap: pickup
//                       ? _openPickupDetailsBottomSheet
//                       : _openDropDetailsBottomSheet,
//                   child: Column(
//                     crossAxisAlignment: CrossAxisAlignment.start,
//                     children: [
//                       Text(
//                         pickup ? 'PICKUP' : 'DROP',
//                         style: const TextStyle(
//                           color: Color(0xFF8A8F9C),
//                           fontSize: 11,
//                           letterSpacing: .8,
//                         ),
//                       ),
//                       const SizedBox(height: 2),
//                       Text(
//                         address,
//                         maxLines: 2,
//                         overflow: TextOverflow.ellipsis,
//                         style: TextStyle(
//                           color: !pickup && address == 'Tap to add destination'
//                               ? const Color(0xFF8A8F9C)
//                               : Colors.black,
//                           fontSize: 14,
//                           fontWeight:
//                               !pickup && address == 'Tap to add destination'
//                               ? FontWeight.normal
//                               : FontWeight.bold,
//                         ),
//                       ),
//                       if (city.isNotEmpty)
//                         Text(
//                           city,
//                           style: const TextStyle(
//                             color: Color(0xFF8A8F9C),
//                             fontSize: 13,
//                           ),
//                         ),
//                       Text(
//                         '${pincode.isNotEmpty ? pincode : 'Pincode unavailable'}, ${state.isNotEmpty ? state : 'State unavailable'}',
//                         style: const TextStyle(
//                           color: Color(0xFF8A8F9C),
//                           fontSize: 13,
//                         ),
//                       ),
//                     ],
//                   ),
//                 ),
//               ),
//               TextButton.icon(
//                 // onPressed: pickup ? _editPickup : _editDrop,
//                 onPressed: pickup
//                     ? _openPickupDetailsBottomSheet
//                     : _openDropDetailsBottomSheet,

//                 icon: const Icon(Icons.edit, color: blue, size: 16),
//                 label: const Text(
//                   'Edit',
//                   style: TextStyle(color: blue, fontWeight: FontWeight.bold),
//                 ),
//               ),
//             ],
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _truckLocationHeader({required bool pickup}) {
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
//   Widget _buildLocationCard() {
//     return Container(
//     return Container(
//       padding: const EdgeInsets.fromLTRB(16, 16, 16, 14),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(17),
//         boxShadow: const [
//           BoxShadow(color: Colors.black12, blurRadius: 8, offset: Offset(0, 3)),
//         ],
//       ),
//       child: Column(
//         children: [
//           // _savedLocationSearchBox(),
//           // const SizedBox(height: 12),
//           Row(
//             crossAxisAlignment: CrossAxisAlignment.start,
//             children: [
//               Expanded(
//                 child: _pinCodeField(
//                   label: 'Pickup PIN',
//                   controller: pickupPincodeController,
//                   hint: 'Pickup PIN',
//                   readOnly: true,
//                   onChanged: (value) => _pickupPincode = value,
//                 ),
//               ),
//               const SizedBox(width: 10),
//               Expanded(
//                 child: _pinCodeField(
//                   label: 'Drop PIN',
//                   controller: pincodeController,
//                   hint: 'Drop PIN',
//                   onChanged: (value) {
//                     if (value.length == 6) _dropPincode = value;
//                   },
//                 ),
//               ),
//             ],
//           ),
//           const SizedBox(height: 3),
//           Row(
//             children: [
//               Expanded(
//                 child: _contactField(pickupNameController, 'Pickup name'),
//               ),
//               const SizedBox(width: 10),
//               Expanded(
//                 child: _contactField(
//                   pickupPhoneController,
//                   'Pickup phone',
//                   phone: true,
//                 ),
//               ),
//             ],
//           ),
//           const SizedBox(height: 10),
//           Row(
//             crossAxisAlignment: CrossAxisAlignment.start,
//             children: [
//               _locationIndicator(yellow),

//               const SizedBox(width: 14),

//               Expanded(
//                 child: Column(
//                   crossAxisAlignment: CrossAxisAlignment.start,
//                   children: [
//                     Text(
//                       'PICKUP',
//                       style: TextStyle(
//                         color: Color(0xFF8A8F9C),
//                         fontSize: 11,
//                         letterSpacing: .8,
//                       ),
//                     ),
//                     SizedBox(height: 3),
//                     Text(
//                       _pickupAddress,
//                       style: TextStyle(
//                         fontSize: 14,
//                         fontWeight: FontWeight.bold,
//                       ),
//                     ),
//                     if (_pickupCity.isNotEmpty) ...[
//                       const SizedBox(height: 2),
//                       Text(
//                         _pickupCity,
//                         style: const TextStyle(
//                           color: Color(0xFF8A8F9C),
//                           fontSize: 13,
//                         ),
//                       ),
//                     ],
//                     const SizedBox(height: 2),
//                     Text(
//                       '${_pickupPincode.isNotEmpty ? _pickupPincode : 'Pincode unavailable'}, ${_pickupState.isNotEmpty ? _pickupState : 'State unavailable'}',
//                       style: const TextStyle(
//                         color: Color(0xFF8A8F9C),
//                         fontSize: 13,
//                       ),
//                     ),
//                   ],
//                 ),
//               ),

//               Column(
//                 children: [
//                   TextButton(
//                     onPressed: _editPickup,
//                     child: const Text(
//                       'Edit',
//                       style: TextStyle(
//                         color: blue,
//                         fontWeight: FontWeight.bold,
//                       ),
//                     ),
//                   ),
//                   Padding(
//                     padding: const EdgeInsets.only(left: 18),
//                     child: TextButton(
//                       onPressed: _openSavedLocations,
//                       child: const Text(
//                         'Save\nAddress',
//                         style: TextStyle(
//                           color: blue,
//                           fontWeight: FontWeight.bold,
//                         ),
//                       ),
//                     ),
//                   ),
//                 ],
//               ),
//             ],
//           ),

//           const Divider(height: 22),

//           // _savedDropLocationSearchBox(),
//           // const SizedBox(height: 12),
//           Row(
//             children: [
//               Expanded(child: _contactField(dropNameController, 'Drop name')),
//               const SizedBox(width: 10),
//               Expanded(
//                 child: _contactField(
//                   dropPhoneController,
//                   'Drop phone',
//                   phone: true,
//                 ),
//               ),
//             ],
//           ),
//           const SizedBox(height: 10),

//           Row(
//             crossAxisAlignment: CrossAxisAlignment.start,
//             children: [
//               _locationIndicator(blue),

//               const SizedBox(width: 14),

//               Expanded(
//                 child: InkWell(
//                   onTap: _openDropSearchDialog,
//                   child: Column(
//                     crossAxisAlignment: CrossAxisAlignment.start,
//                     children: [
//                       Text(
//                         'DROP',
//                         style: TextStyle(
//                           color: Color(0xFF8A8F9C),
//                           fontSize: 11,
//                           letterSpacing: .8,
//                         ),
//                       ),
//                       SizedBox(height: 3),
//                       Text(
//                         _dropAddress,
//                         maxLines: 2,
//                         overflow: TextOverflow.ellipsis,
//                         style: TextStyle(
//                           color: _dropAddress == 'Tap to add destination'
//                               ? const Color(0xFF8A8F9C)
//                               : Colors.black,
//                           fontSize: 14,
//                           fontWeight: _dropAddress == 'Tap to add destination'
//                               ? FontWeight.normal
//                               : FontWeight.bold,
//                         ),
//                       ),
//                       if (_dropAddress != 'Tap to add destination') ...[
//                         if (_dropCity.isNotEmpty) ...[
//                           const SizedBox(height: 2),
//                           Text(
//                             _dropCity,
//                             style: const TextStyle(
//                               color: Color(0xFF8A8F9C),
//                               fontSize: 13,
//                             ),
//                           ),
//                         ],
//                         const SizedBox(height: 2),
//                         Text(
//                           '${_dropPincode.isNotEmpty ? _dropPincode : 'Pincode unavailable'}, ${_dropState.isNotEmpty ? _dropState : 'State unavailable'}',
//                           maxLines: 1,
//                           overflow: TextOverflow.ellipsis,
//                           style: const TextStyle(
//                             color: Color(0xFF8A8F9C),
//                             fontSize: 13,
//                           ),
//                         ),
//                       ],
//                     ],
//                   ),
//                 ),
//               ),

//               Column(
//                 children: [
//                   TextButton(
//                     onPressed: _editDrop,
//                     child: const Text(
//                       'Edit',
//                       style: TextStyle(
//                         color: blue,
//                         fontWeight: FontWeight.bold,
//                       ),
//                     ),
//                   ),
//                   Padding(
//                     padding: const EdgeInsets.only(left: 18),
//                     child: TextButton(
//                       onPressed: _openSavedDropLocations,
//                       child: const Text(
//                         'Save\nAddress',
//                         style: TextStyle(
//                           color: blue,
//                           fontWeight: FontWeight.bold,
//                         ),
//                       ),
//                     ),
//                   ),
//                 ],
//               ),
//             ],
//           ),
//         ],
//       ),
//     );
//   }

//   */

//   Widget _contactField(
//     TextEditingController controller,
//     String hint, {
//     bool phone = false,
//   }) {
//     return TextField(
//       controller: controller,
//       keyboardType: phone ? TextInputType.phone : TextInputType.name,
//       maxLength: phone ? 10 : null,
//       inputFormatters: phone ? [FilteringTextInputFormatter.digitsOnly] : null,
//       decoration: _inputDecoration(hint).copyWith(counterText: ''),
//     );
//   }

//   Widget _savedLocationSearchBox() {
//     return InkWell(
//       onTap: _openSavedLocations,
//       borderRadius: BorderRadius.circular(12),
//       child: Container(
//         height: 48,
//         padding: const EdgeInsets.symmetric(horizontal: 14),
//         decoration: BoxDecoration(
//           color: const Color(0xFFF7F7FC),
//           borderRadius: BorderRadius.circular(12),
//           border: Border.all(color: const Color(0xFFE0E2E8)),
//         ),
//         child: const Row(
//           children: [
//             Icon(Icons.search, color: Color(0xFF667085)),
//             SizedBox(width: 10),
//             Expanded(
//               child: Text(
//                 'Search saved pickup location',
//                 style: TextStyle(color: Color(0xFF667085)),
//               ),
//             ),
//             Icon(Icons.keyboard_arrow_down, color: Color(0xFF667085)),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _locationIndicator(Color color) {
//     return Column(
//       children: [
//         Container(
//           width: 12,
//           height: 12,
//           decoration: BoxDecoration(color: color, shape: BoxShape.circle),
//         ),
//         Container(width: 2, height: 30, color: const Color(0xFFD9DCE5)),
//       ],
//     );
//   }

//   Widget _pinCodeField({
//     required String label,
//     required TextEditingController controller,
//     required String hint,
//     required ValueChanged<String> onChanged,
//     bool readOnly = false,
//   }) {
//     return Column(
//       crossAxisAlignment: CrossAxisAlignment.start,
//       children: [
//         Text(
//           label,
//           style: const TextStyle(
//             color: Color(0xFF667085),
//             fontSize: 11,
//             fontWeight: FontWeight.w600,
//           ),
//         ),
//         const SizedBox(height: 5),
//         TextField(
//           controller: controller,
//           readOnly: readOnly,
//           keyboardType: TextInputType.number,
//           maxLength: 6,
//           inputFormatters: [FilteringTextInputFormatter.digitsOnly],
//           onChanged: onChanged,
//           decoration: _inputDecoration(hint).copyWith(counterText: ''),
//         ),
//       ],
//     );
//   }

//   Widget _savedDropLocationSearchBox() {
//     return InkWell(
//       onTap: _openSavedDropLocations,
//       borderRadius: BorderRadius.circular(12),
//       child: Container(
//         height: 48,
//         padding: const EdgeInsets.symmetric(horizontal: 14),
//         decoration: BoxDecoration(
//           color: const Color(0xFFF7F7FC),
//           borderRadius: BorderRadius.circular(12),
//           border: Border.all(color: const Color(0xFFE0E2E8)),
//         ),
//         child: const Row(
//           children: [
//             Icon(Icons.search, color: Color(0xFF667085)),
//             SizedBox(width: 10),
//             Expanded(
//               child: Text(
//                 'Search saved drop location',
//                 style: TextStyle(color: Color(0xFF667085)),
//               ),
//             ),
//             Icon(Icons.keyboard_arrow_down, color: Color(0xFF667085)),
//           ],
//         ),
//       ),
//     );
//   }

//   InputDecoration _inputDecoration(String hint) {
//     return InputDecoration(
//       hintText: hint,
//       hintStyle: const TextStyle(color: Color(0xFF667085), fontSize: 15),
//       filled: true,
//       fillColor: Colors.white,
//       contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
//       border: OutlineInputBorder(
//         borderRadius: BorderRadius.circular(14),
//         borderSide: const BorderSide(color: Color(0xFFE0E2E8)),
//       ),
//       enabledBorder: OutlineInputBorder(
//         borderRadius: BorderRadius.circular(14),
//         borderSide: const BorderSide(color: Color(0xFFE0E2E8)),
//       ),
//       focusedBorder: OutlineInputBorder(
//         borderRadius: BorderRadius.circular(14),
//         borderSide: const BorderSide(color: blue, width: 1.5),
//       ),
//     );
//   }
// }

// class _SavedLocationDialog extends StatefulWidget {
//   const _SavedLocationDialog({
//     this.title = 'Select Pickup Location',
//     required this.locations,
//   });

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
//       return '${location.name} ${location.address} ${location.city} ${location.pincode} ${location.name} ${location.mobile}'
//           .toLowerCase()
//           .contains(query);
//     }).toList();

//     return AlertDialog(
//       title: Text(widget.title, style: TextStyle(fontWeight: FontWeight.w800)),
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
// import 'package:flutter/material.dart';
// import 'package:yogayog/bikescreen/bike_confirm_screen.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/truckscreen/truck_confirm_screen.dart';
// import 'package:yogayog/core/services/truck_local_service.dart';

// class ChooseTruckScreen extends StatefulWidget {
//   const ChooseTruckScreen({
//     super.key,
//     this.approximateWeightKg = 0,
//     this.volumetricWeightKg = 0,
//     required this.rateResponse,
//     required this.pickup,
//     required this.drop,
//     this.pickupAddress = '',
//     this.dropAddress = '',
//     this.onDropDetailsRequired,
//   });

//   final double approximateWeightKg;
//   final double volumetricWeightKg;
//   final TruckRateResponse rateResponse;
//   final Map<String, dynamic> pickup;
//   final Map<String, dynamic> drop;
//   final String pickupAddress;
//   final String dropAddress;
//   final VoidCallback? onDropDetailsRequired;

//   @override
//   State<ChooseTruckScreen> createState() => _ChooseTruckScreenState();
// }

// class _ChooseTruckScreenState extends State<ChooseTruckScreen> {
//   static const Color blue = AppColors.primaryMain;
//   static const Color yellow = AppColors.primaryButton;

//   int selectedVehicle = 0;
//   bool scheduleLater = false;

//   double get totalWeight =>
//       widget.approximateWeightKg > widget.volumetricWeightKg
//       ? widget.approximateWeightKg
//       : widget.volumetricWeightKg;

//   List<TruckVehicleRate> get vehicles => widget.rateResponse.rates;

//   String _vehicleDisplayName(String value) {
//     final key = value.trim().toLowerCase().replaceAll(RegExp(r'[_-]+'), ' ');
//     const names = {
//       'tata ace': 'Tata Ace',
//       'truck 8ft': '8 ft Truck',
//       'pickup 9ft': 'Pickup 9 ft',
//       'tata 407': 'Tata 407',
//     };
//     if (names.containsKey(key)) return names[key]!;
//     return key
//         .split(' ')
//         .where((part) => part.isNotEmpty)
//         .map((part) => '${part[0].toUpperCase()}${part.substring(1)}')
//         .join(' ');
//   }

//   @override
//   Widget build(BuildContext context) {
//     return Scaffold(
//       backgroundColor: const Color(0xFFF2F2F7),
//       body: SafeArea(
//         child: Column(
//           children: [
//             _header(context),

//             Expanded(
//               child: ListView(
//                 padding: const EdgeInsets.fromLTRB(12, 14, 12, 24),
//                 children: [
//                   const SizedBox(height: 14),

//                   ...List.generate(
//                     vehicles.length,
//                     (index) => Padding(
//                       padding: const EdgeInsets.only(bottom: 12),
//                       child: _vehicleCard(index),
//                     ),
//                   ),
//                 ],
//               ),
//             ),
//           ],
//         ),
//       ),
//       bottomNavigationBar: SafeArea(
//         minimum: const EdgeInsets.fromLTRB(12, 8, 12, 10),
//         child: SizedBox(
//           height: 52,
//           child: ElevatedButton(
//             onPressed: _continueToConfirm,
//             style: ElevatedButton.styleFrom(
//               backgroundColor: yellow,
//               foregroundColor: blue,
//               elevation: 0,
//               shape: RoundedRectangleBorder(
//                 borderRadius: BorderRadius.circular(16),
//               ),
//             ),
//             child: const Text(
//               'Continue →',
//               style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
//             ),
//           ),
//         ),
//       ),
//     );
//   }

//   void _continueToConfirm() {
//     Navigator.push(
//       context,
//       MaterialPageRoute(
//         builder: (_) => TruckConfirmScreen(
//           rate: vehicles[selectedVehicle],
//           distance: widget.rateResponse.distance,
//           pickup: widget.pickup,
//           drop: widget.drop,
//           pickupAddress: widget.pickupAddress,
//           dropAddress: widget.dropAddress,
//           onDropDetailsRequired: widget.onDropDetailsRequired,
//           approximateWeightKg: widget.approximateWeightKg,
//           volumetricWeightKg: widget.volumetricWeightKg,
//         ),
//       ),
//     );
//   }

//   Widget _header(BuildContext context) {
//     return Container(
//       height: 100,
//       width: double.infinity,
//       color: blue,
//       padding: const EdgeInsets.fromLTRB(20, 14, 20, 16),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Row(
//             children: [
//               InkWell(
//                 onTap: () => Navigator.pop(context),
//                 child: Container(
//                   width: 34,
//                   height: 34,
//                   decoration: BoxDecoration(
//                     color: Colors.white.withOpacity(.18),
//                     borderRadius: BorderRadius.circular(9),
//                   ),
//                   child: const Icon(
//                     Icons.arrow_back,
//                     color: Colors.white,
//                     size: 20,
//                   ),
//                 ),
//               ),

//               const SizedBox(width: 12),

//               const Text(
//                 'Choose Vehicle',
//                 style: TextStyle(
//                   color: Colors.white,
//                   fontSize: 20,
//                   fontWeight: FontWeight.bold,
//                 ),
//               ),
//             ],
//           ),

//           const SizedBox(height: 3),

//           Text(
//             'Prices include pickup & drop · Shipment weight: '
//             '${totalWeight.toStringAsFixed(2)} kg',
//             style: const TextStyle(color: Colors.white60, fontSize: 12),
//           ),
//           // const SizedBox(height: 6),
//           // _steps(),
//         ],
//       ),
//     );
//   }

//   Widget _steps() {
//     return Row(
//       children: [
//         _step('✓', 'Address', true),
//         _line(),
//         _step('2', 'Vehicle', true),
//         _line(),
//         _step('3', 'Confirm', false),
//       ],
//     );
//   }

//   Widget _step(String number, String label, bool active) {
//     return Column(
//       children: [
//         Container(
//           width: 28,
//           height: 28,
//           alignment: Alignment.center,
//           decoration: BoxDecoration(
//             shape: BoxShape.circle,
//             color: number == '✓'
//                 ? blue
//                 : active
//                 ? yellow
//                 : Colors.white24,
//             border: Border.all(color: active ? blue : Colors.white54),
//           ),
//           child: Text(
//             number,
//             style: TextStyle(
//               color: number == '✓'
//                   ? Colors.white
//                   : active
//                   ? blue
//                   : Colors.white70,
//               fontWeight: FontWeight.bold,
//             ),
//           ),
//         ),
//         const SizedBox(height: 4),
//         Text(
//           label,
//           style: TextStyle(
//             color: active ? yellow : Colors.white70,
//             fontSize: 10,
//             fontWeight: active ? FontWeight.bold : FontWeight.normal,
//           ),
//         ),
//       ],
//     );
//   }

//   Widget _line() {
//     return Expanded(
//       child: Container(
//         height: 2,
//         margin: const EdgeInsets.only(bottom: 20),
//         color: Colors.white54,
//       ),
//     );
//   }

//   Widget _vehicleCard(int index) {
//     final vehicle = vehicles[index];
//     final selected = selectedVehicle == index;

//     return GestureDetector(
//       onTap: () => setState(() => selectedVehicle = index),
//       child: Container(
//         padding: const EdgeInsets.all(12),
//         decoration: BoxDecoration(
//           color: Colors.white,
//           borderRadius: BorderRadius.circular(15),
//           border: Border.all(
//             color: selected ? blue : Colors.transparent,
//             width: selected ? 2 : 0,
//           ),
//         ),
//         child: Row(
//           children: [
//             Container(
//               width: 52,
//               height: 52,
//               decoration: BoxDecoration(
//                 color: const Color(0xFFEEF0FF),
//                 borderRadius: BorderRadius.circular(14),
//               ),
//               child: Center(
//                 child: Text(
//                   vehicle.vehicleType.toLowerCase().contains('truck')
//                       ? '🚚'
//                       : '🚛',
//                   style: const TextStyle(fontSize: 27),
//                 ),
//               ),
//             ),

//             const SizedBox(width: 12),

//             Expanded(
//               child: Column(
//                 crossAxisAlignment: CrossAxisAlignment.start,
//                 children: [
//                   Text(
//                     _vehicleDisplayName(vehicle.vehicleType),
//                     style: const TextStyle(
//                       fontSize: 14,
//                       fontWeight: FontWeight.bold,
//                     ),
//                   ),

//                   const SizedBox(height: 3),

//                   Text(
//                     'Distance ${widget.rateResponse.distance.toStringAsFixed(2)} km',
//                     style: const TextStyle(
//                       color: Color(0xFF8A8F9C),
//                       fontSize: 11,
//                     ),
//                   ),

//                   const SizedBox(height: 3),

//                   Text(
//                     'Shipment weight: ${totalWeight.toStringAsFixed(2)} kg',
//                     style: const TextStyle(
//                       color: Color(0xFF8A8F9C),
//                       fontSize: 11,
//                     ),
//                   ),

//                   const SizedBox(height: 6),

//                   Text(
//                     'Base ₹${vehicle.basePrice.toStringAsFixed(2)} + GST',
//                     style: const TextStyle(
//                       color: blue,
//                       fontSize: 10,
//                       fontWeight: FontWeight.bold,
//                     ),
//                   ),
//                 ],
//               ),
//             ),

//             const SizedBox(width: 6),

//             Column(
//               children: [
//                 Text(
//                   '₹${vehicle.price.toStringAsFixed(2)}',
//                   style: const TextStyle(
//                     color: blue,
//                     fontSize: 15,
//                     fontWeight: FontWeight.bold,
//                   ),
//                 ),

//                 const Text(
//                   'est. fare',
//                   style: TextStyle(color: Color(0xFF8A8F9C), fontSize: 10),
//                 ),

//                 const SizedBox(height: 5),

//                 Container(
//                   width: 19,
//                   height: 19,
//                   decoration: BoxDecoration(
//                     shape: BoxShape.circle,
//                     border: Border.all(
//                       color: selected ? blue : const Color(0xFFD9DCE5),
//                       width: 2,
//                     ),
//                   ),
//                   child: selected
//                       ? Center(
//                           child: Container(
//                             width: 9,
//                             height: 9,
//                             decoration: const BoxDecoration(
//                               color: blue,
//                               shape: BoxShape.circle,
//                             ),
//                           ),
//                         )
//                       : null,
//                 ),
//               ],
//             ),
//           ],
//         ),
//       ),
//     );
//   }

//   Widget _scheduleCard() {
//     return Container(
//       padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(15),
//       ),
//       child: Row(
//         children: [
//           const Expanded(
//             child: Column(
//               crossAxisAlignment: CrossAxisAlignment.start,
//               children: [
//                 Text(
//                   'Schedule for later?',
//                   style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
//                 ),
//                 SizedBox(height: 3),
//                 Text(
//                   'Default: pickup now',
//                   style: TextStyle(color: Color(0xFF8A8F9C), fontSize: 11),
//                 ),
//               ],
//             ),
//           ),

//           Switch(
//             value: scheduleLater,
//             activeColor: blue,
//             onChanged: (value) {
//               setState(() => scheduleLater = value);
//             },
//           ),
//         ],
//       ),
//     );
//   }
// }
// import 'dart:async';

// import 'package:flutter/material.dart';
// import 'package:yogayog/Payment/Payment_wallet_Screen.dart';
// import 'package:yogayog/Payment/payment_screen.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/core/services/truck_local_service.dart';
// import 'package:yogayog/core/services/viewledger_service.dart';

// class TruckConfirmScreen extends StatefulWidget {
//   const TruckConfirmScreen({
//     super.key,
//     required this.rate,
//     required this.distance,
//     required this.pickup,
//     required this.drop,
//     this.pickupAddress = '',
//     this.dropAddress = '',
//     this.approximateWeightKg = 0,
//     this.volumetricWeightKg = 0,
//     this.onDropDetailsRequired,
//   });

//   final TruckVehicleRate rate;
//   final double distance;
//   final Map<String, dynamic> pickup;
//   final Map<String, dynamic> drop;
//   final String pickupAddress;
//   final String dropAddress;
//   final double approximateWeightKg;
//   final double volumetricWeightKg;
//   final VoidCallback? onDropDetailsRequired;

//   @override
//   State<TruckConfirmScreen> createState() => _TruckConfirmScreenState();
// }

// class _TruckConfirmScreenState extends State<TruckConfirmScreen> {
//   static const Color blue = AppColors.primaryMain;
//   static const Color yellow = AppColors.primaryButton;

//   final instructionController = TextEditingController();
//   late final TextEditingController _dropNameController;
//   late final TextEditingController _dropPhoneController;
//   late final TextEditingController _dropHouseController;
//   bool _isCheckingWallet = false;
//   Timer? _dropDetailsTimer;
//   bool _dropDetailsRedirected = false;

//   @override
//   void initState() {
//     super.initState();
//     _dropNameController = TextEditingController(
//       text: _locationValue(widget.drop, 'name', ''),
//     );
//     _dropPhoneController = TextEditingController(
//       text: _locationValue(widget.drop, 'mobile', ''),
//     );
//     _dropHouseController = TextEditingController(
//       text: _locationValue(widget.drop, 'house_no', ''),
//     );
//     final hasMissingDropDetails =
//         _dropNameController.text.trim().isEmpty ||
//         _dropPhoneController.text.trim().isEmpty;
//     if (hasMissingDropDetails) {
//       _dropDetailsTimer = Timer(const Duration(seconds: 5), () {
//         unawaited(_returnToDropDetails());
//       });
//     }
//   }

//   double get totalWeight =>
//       widget.approximateWeightKg > widget.volumetricWeightKg
//       ? widget.approximateWeightKg
//       : widget.volumetricWeightKg;

//   String _locationValue(
//     Map<String, dynamic> location,
//     String key,
//     String fallback,
//   ) {
//     final value = location[key]?.toString().trim() ?? '';
//     return value.isEmpty ? fallback : value;
//   }

//   String _cityPin(Map<String, dynamic> location) {
//     final city = location['city']?.toString().trim() ?? '';
//     final pin = location['pincode']?.toString().trim() ?? '';
//     final parts = [
//       city,
//       if (pin.isNotEmpty) 'PIN $pin',
//     ].where((part) => part.isNotEmpty).toList();
//     return parts.isEmpty ? 'Not provided' : parts.join(' · ');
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

//   Future<void> _proceedToPayment() async {
//     if (_isCheckingWallet) return;
//     if (_dropNameController.text.trim().isEmpty ||
//         _dropPhoneController.text.trim().isEmpty) {
//       await _returnToDropDetails();
//       return;
//     }
//     widget.drop['name'] = _dropNameController.text.trim();
//     widget.drop['mobile'] = _dropPhoneController.text.trim();
//     widget.drop['house_no'] = _dropHouseController.text.trim();
//     setState(() => _isCheckingWallet = true);

//     final orderPayload = <String, dynamic>{
//       'order_type': 'local',
//       'payment_method': 'ONLINE',
//       'price': widget.rate.price,
//       'pieces': 1,
//       'package_type_id': 1,
//       'service_id': 1,
//       'sub_service_id': 3,
//       'pickup_date': DateTime.now().toIso8601String().substring(0, 10),
//       'delivery_instructions': instructionController.text.trim(),
//       'pickup': widget.pickup,
//       'drop': widget.drop,
//     };

//     try {
//       final ledger = await ViewledgerService().getLedger();
//       if (!mounted) return;

//       if (ledger.currentBalance >= widget.rate.price) {
//         orderPayload['payment_method'] = 'WALLET';
//         Navigator.push(
//           context,
//           MaterialPageRoute(
//             builder: (_) => PaymentWalletScreen(
//               amount: widget.rate.price,
//               currentBalance: ledger.currentBalance,
//               orderPayload: orderPayload,
//             ),
//           ),
//         );
//       } else {
//         Navigator.push(
//           context,
//           MaterialPageRoute(
//             builder: (_) => PaymentScreen(
//               amount: widget.rate.price,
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
//           builder: (_) => PaymentScreen(
//             amount: widget.rate.price,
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
//         content: const Text('Please complete Drop Name and Phone Number.'),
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
//       backgroundColor: const Color(0xFFF2F2F7),
//       body: SafeArea(
//         child: Column(
//           children: [
//             _buildHeader(context),

//             Expanded(
//               child: SingleChildScrollView(
//                 padding: const EdgeInsets.fromLTRB(16, 14, 16, 24),
//                 child: Column(
//                   crossAxisAlignment: CrossAxisAlignment.start,
//                   children: [
//                     const SizedBox(height: 5),

//                     _buildSummaryCard(),

//                     const SizedBox(height: 10),

//                     _buildDropDetailsCard(),

//                     const SizedBox(height: 5),

//                     // const Text(
//                     //   'DELIVERY INSTRUCTIONS (OPTIONAL)',
//                     //   style: TextStyle(
//                     //     color: Color(0xFF667085),
//                     //     fontSize: 11,
//                     //     fontWeight: FontWeight.bold,
//                     //     letterSpacing: .6,
//                     //   ),
//                     // ),

//                     // const SizedBox(height: 6),

//                     // TextField(
//                     //   controller: instructionController,
//                     //   maxLines: 1,
//                     //   decoration: InputDecoration(
//                     //     hintText: 'e.g. Call on arrival, leave at gate...',
//                     //     hintStyle: const TextStyle(
//                     //       color: Color(0xFF8A8F9C),
//                     //       fontSize: 14,
//                     //     ),
//                     //     filled: true,
//                     //     fillColor: Colors.white,
//                     //     contentPadding: const EdgeInsets.symmetric(
//                     //       horizontal: 16,
//                     //       vertical: 15,
//                     //     ),
//                     //     border: OutlineInputBorder(
//                     //       borderRadius: BorderRadius.circular(14),
//                     //       borderSide: BorderSide.none,
//                     //     ),
//                     //   ),
//                     // ),
//                     // const SizedBox(height: 26),
//                     // _buildCommissionCard(),
//                     // const SizedBox(height: 12),
//                     // _buildDocumentNotice(),

//                     /*
//                     SizedBox(
//                       width: double.infinity,
//                       height: 52,
//                       child: ElevatedButton(
//                         onPressed: _proceedToPayment,
//                         style: ElevatedButton.styleFrom(
//                           backgroundColor: yellow,
//                           foregroundColor: blue,
//                           elevation: 0,
//                           shape: RoundedRectangleBorder(
//                             borderRadius: BorderRadius.circular(15),
//                           ),
//                         ),
//                         child: const Text(
//                           'Proceed to Payment →',
//                           style: TextStyle(
//                             fontSize: 15,
//                             fontWeight: FontWeight.bold,
//                           ),
//                         ),
//                       ),
//                     ),
//                     */
//                   ],
//                 ),
//               ),
//             ),
//           ],
//         ),
//       ),
//       bottomNavigationBar: SafeArea(
//         minimum: const EdgeInsets.fromLTRB(16, 8, 16, 12),
//         child: _buildBookingActions(),
//       ),
//     );
//   }

//   Widget _buildHeader(BuildContext context) {
//     return Container(
//       height: 100,
//       width: double.infinity,
//       color: blue,
//       padding: const EdgeInsets.fromLTRB(20, 14, 20, 20),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           Row(
//             children: [
//               GestureDetector(
//                 onTap: () => Navigator.pop(context),
//                 child: Container(
//                   width: 36,
//                   height: 36,
//                   decoration: BoxDecoration(
//                     color: Colors.white.withOpacity(.18),
//                     borderRadius: BorderRadius.circular(10),
//                   ),
//                   child: const Icon(Icons.arrow_back, color: Colors.white),
//                 ),
//               ),

//               const SizedBox(width: 12),

//               const Text(
//                 'Confirm Booking',
//                 style: TextStyle(
//                   color: Colors.white,
//                   fontSize: 20,
//                   fontWeight: FontWeight.bold,
//                 ),
//               ),
//             ],
//           ),

//           const SizedBox(height: 3),

//           const Text(
//             'Review before paying',
//             style: TextStyle(color: Colors.white60, fontSize: 12),
//           ),
//           // const SizedBox(height: 6),
//           // _buildSteps(),
//         ],
//       ),
//     );
//   }

//   Widget _buildSteps() {
//     return Row(
//       children: [
//         _step('✓', 'Address', true),
//         _line(),
//         _step('✓', 'Vehicle', true),
//         _line(),
//         _step('3', 'Confirm', true),
//       ],
//     );
//   }

//   Widget _step(String number, String title, bool active) {
//     return Column(
//       children: [
//         Container(
//           width: 27,
//           height: 27,
//           alignment: Alignment.center,
//           decoration: BoxDecoration(
//             shape: BoxShape.circle,
//             color: number == '3' ? yellow : blue,
//           ),
//           child: Text(
//             number,
//             style: TextStyle(
//               color: number == '3' ? blue : Colors.white,
//               fontWeight: FontWeight.bold,
//             ),
//           ),
//         ),

//         const SizedBox(height: 5),

//         Text(
//           title,
//           style: TextStyle(
//             color: active ? yellow : Colors.white70,
//             fontSize: 10,
//             fontWeight: active ? FontWeight.bold : FontWeight.normal,
//           ),
//         ),
//       ],
//     );
//   }

//   Widget _line() {
//     return Expanded(
//       child: Container(
//         height: 2,
//         margin: const EdgeInsets.only(bottom: 20),
//         color: Colors.white54,
//       ),
//     );
//   }

//   Widget _buildSummaryCard() {
//     return Container(
//       padding: const EdgeInsets.fromLTRB(16, 16, 16, 14),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(17),
//         boxShadow: const [
//           BoxShadow(color: Colors.black12, blurRadius: 7, offset: Offset(0, 3)),
//         ],
//       ),
//       child: Column(
//         children: [
//           _summaryRow(
//             'Pickup address',
//             _locationValue(widget.pickup, 'address', widget.pickupAddress),
//           ),
//           ExpansionTile(
//             tilePadding: EdgeInsets.zero,
//             initiallyExpanded: false,
//             title: const Text(
//               'View booking details',
//               style: TextStyle(color: blue, fontWeight: FontWeight.bold),
//             ),
//             subtitle: Text(
//               'Total ₹${widget.rate.price.toStringAsFixed(2)}',
//               style: const TextStyle(color: Color(0xFF8A8F9C)),
//             ),
//             children: [
//               _summaryRow(
//                 'Pickup name',
//                 _locationValue(widget.pickup, 'name', 'Not provided'),
//               ),
//               _summaryRow(
//                 'Pickup number',
//                 _locationValue(widget.pickup, 'mobile', 'Not provided'),
//               ),
//               _summaryRow('Pickup city/PIN', _cityPin(widget.pickup)),
//               _summaryRow(
//                 'Drop address',
//                 _locationValue(widget.drop, 'address', widget.dropAddress),
//               ),
//               _summaryRow(
//                 'Drop name',
//                 _locationValue(widget.drop, 'name', 'Not provided'),
//               ),
//               _summaryRow(
//                 'Drop number',
//                 _locationValue(widget.drop, 'mobile', 'Not provided'),
//               ),
//               _summaryRow('Drop city/PIN', _cityPin(widget.drop)),
//               _summaryRow('Vehicle', '🚚 ${widget.rate.vehicleType}'),
//               _summaryRow(
//                 'Distance',
//                 '${widget.distance.toStringAsFixed(2)} km',
//               ),
//               _summaryRow('Weight', '${totalWeight.toStringAsFixed(2)} kg'),
//               _summaryRow('Pickup', 'Now (~15 min)'),
//               _summaryRow(
//                 'Base Fare',
//                 '₹${widget.rate.breakdown.basePrice.toStringAsFixed(2)}',
//               ),
//               _summaryRow(
//                 'Other Charges',
//                 '₹${widget.rate.breakdown.otherCharges.toStringAsFixed(2)}',
//               ),
//               _summaryRow(
//                 'GST',
//                 '₹${widget.rate.breakdown.gstAmount.toStringAsFixed(2)}',
//               ),
//               const Divider(height: 18),
//               Row(
//                 children: [
//                   const Text(
//                     'Total',
//                     style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
//                   ),
//                   const Spacer(),
//                   Text(
//                     '₹${widget.rate.price.toStringAsFixed(2)}',
//                     style: const TextStyle(
//                       color: blue,
//                       fontSize: 17,
//                       fontWeight: FontWeight.bold,
//                     ),
//                   ),
//                 ],
//               ),
//             ],
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _buildDropDetailsCard() {
//     return Container(
//       width: double.infinity,
//       padding: const EdgeInsets.fromLTRB(14, 14, 14, 12),
//       decoration: BoxDecoration(
//         color: Colors.white,
//         borderRadius: BorderRadius.circular(17),
//         boxShadow: const [
//           BoxShadow(color: Colors.black12, blurRadius: 7, offset: Offset(0, 3)),
//         ],
//       ),
//       child: Column(
//         crossAxisAlignment: CrossAxisAlignment.start,
//         children: [
//           const Text(
//             'DROP DETAILS',
//             style: TextStyle(
//               fontSize: 12,
//               fontWeight: FontWeight.bold,
//               letterSpacing: .5,
//             ),
//           ),
//           const SizedBox(height: 10),
//           _dropDetailField(
//             icon: Icons.person_outline,
//             label: 'Drop Name',
//             controller: _dropNameController,
//           ),
//           const SizedBox(height: 8),
//           _dropDetailField(
//             icon: Icons.phone_outlined,
//             label: 'Drop Phone Number',
//             controller: _dropPhoneController,
//             keyboardType: TextInputType.phone,
//           ),
//           const SizedBox(height: 8),
//           _dropDetailField(
//             icon: Icons.home_outlined,
//             label: 'Drop House No',
//             controller: _dropHouseController,
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _dropDetailField({
//     required IconData icon,
//     required String label,
//     required TextEditingController controller,
//     TextInputType? keyboardType,
//   }) {
//     return Container(
//       width: double.infinity,
//       height: 55,
//       padding: const EdgeInsets.symmetric(horizontal: 12),
//       decoration: BoxDecoration(
//         color: const Color(0xFFF7F8FA),
//         borderRadius: BorderRadius.circular(10),
//         border: Border.all(color: const Color(0xFFE8EAEE)),
//       ),
//       child: Row(
//         children: [
//           Icon(icon, size: 18, color: Colors.black87),
//           const SizedBox(width: 12),
//           Expanded(
//             child: TextField(
//               controller: controller,
//               readOnly: true,
//               showCursor: false,
//               keyboardType: keyboardType,
//               decoration: InputDecoration(
//                 labelText: label,
//                 hintText: controller.text.trim().isEmpty ? 'Missing' : null,
//                 labelStyle: const TextStyle(
//                   color: Color(0xFF8A8F9C),
//                   fontSize: 10,
//                 ),
//                 border: InputBorder.none,
//                 isDense: true,
//                 contentPadding: EdgeInsets.zero,
//               ),
//               style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
//             ),
//           ),
//         ],
//       ),
//     );
//   }

//   Widget _buildCommissionCard() {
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

//   Widget _buildDocumentNotice() {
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

//   Widget _buildBookingActions() {
//     return Row(
//       children: [
//         // Expanded(
//         //   child: SizedBox(
//         //     height: 80,
//         //     child: OutlinedButton.icon(
//         //       onPressed: () {
//         //         ScaffoldMessenger.of(context).showSnackBar(
//         //           const SnackBar(content: Text('Document checklist is ready.')),
//         //         );
//         //       },
//         //       icon: const Text('📄', style: TextStyle(fontSize: 20)),
//         //       label: const Text(
//         //         'Check Docs',
//         //         style: TextStyle(
//         //           color: AppColors.primaryMain,
//         //           fontSize: 17,
//         //           fontWeight: FontWeight.w800,
//         //         ),
//         //       ),
//         //       style: OutlinedButton.styleFrom(
//         //         backgroundColor: const Color(0xFFE8F5EF),
//         //         side: BorderSide.none,
//         //         shape: RoundedRectangleBorder(
//         //           borderRadius: BorderRadius.circular(15),
//         //         ),
//         //       ),
//         //     ),
//         //   ),
//         // ),
//         // const SizedBox(width: 10),
//         Expanded(
//           child: SizedBox(
//             height: 60,
//             child: ElevatedButton(
//               onPressed: _isCheckingWallet ? null : _proceedToPayment,
//               style: ElevatedButton.styleFrom(
//                 backgroundColor: yellow,
//                 foregroundColor: Colors.black,
//                 elevation: 0,
//                 shape: RoundedRectangleBorder(
//                   borderRadius: BorderRadius.circular(15),
//                 ),
//               ),
//               child: _isCheckingWallet
//                   ? const SizedBox(
//                       width: 24,
//                       height: 24,
//                       child: CircularProgressIndicator(strokeWidth: 2),
//                     )
//                   : const Text(
//                       'Confirm Booking',
//                       textAlign: TextAlign.center,
//                       style: TextStyle(
//                         fontSize: 17,
//                         fontWeight: FontWeight.w800,
//                       ),
//                     ),
//             ),
//           ),
//         ),
//       ],
//     );
//   }

//   Widget _summaryRow(String title, String value) {
//     return Padding(
//       padding: const EdgeInsets.symmetric(vertical: 6),
//       child: Row(
//         children: [
//           SizedBox(
//             width: 118,
//             child: Text(
//               title,
//               style: const TextStyle(color: Color(0xFF8A8F9C), fontSize: 12),
//             ),
//           ),
//           const SizedBox(width: 12),
//           Flexible(
//             child: Text(
//               value.isEmpty ? '—' : value,
//               textAlign: TextAlign.left,
//               maxLines: 2,
//               overflow: TextOverflow.ellipsis,
//               style: const TextStyle(
//                 color: Color(0xFF202020),
//                 fontSize: 12,
//                 fontWeight: FontWeight.w600,
//               ),
//             ),
//           ),
//         ],
//       ),
//     );
//   }
// }
// import 'package:flutter/material.dart';
// import 'package:provider/provider.dart';
// import 'package:yogayog/Payment/provider/payment_provider.dart';
// import 'package:yogayog/bookingsuccess/bookingsuccess.dart';
// import 'package:yogayog/constants/app_colors.dart';

// class PaymentWalletScreen extends StatelessWidget {
//   const PaymentWalletScreen({
//     super.key,
//     required this.amount,
//     required this.currentBalance,
//     required this.orderPayload,
//   });

//   final double amount;
//   final double currentBalance;
//   final Map<String, dynamic> orderPayload;

//   Future<void> _payFromWallet(BuildContext context) async {
//     final provider = context.read<PaymentProvider>();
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
//             context.read<PaymentProvider>().errorMessage ??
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
//     final isLoading = context.watch<PaymentProvider>().isLoading;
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
// import 'package:flutter/material.dart';
// import 'package:yogayog/constants/app_colors.dart';
// import 'package:yogayog/bookingsuccess/bookingsuccess.dart';
// import 'package:yogayog/Payment/provider/payment_provider.dart';
// import 'package:provider/provider.dart';
// import 'package:billdesk_sdk/sdk.dart';
// import 'package:yogayog/core/services/payment_service.dart';

// class PaymentScreen extends StatefulWidget {
//   const PaymentScreen({
//     super.key,
//     this.amount = 149,
//     this.orderPayload = const {},
//   });

//   final double amount;
//   final Map<String, dynamic> orderPayload;

//   @override
//   State<PaymentScreen> createState() => _PaymentScreenState();
// }

// class _PaymentScreenState extends State<PaymentScreen> {
//   String? selectedMethod;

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
//     final isTopUp = widget.orderPayload.isEmpty;
//     final payload = Map<String, dynamic>.from(widget.orderPayload)
//       ..['payment_method'] = isCashOnDelivery ? 'COD' : 'ONLINE';
//     if (!isCashOnDelivery) {
//       // The payment API requires amount for every online payment, including
//       // booking payments whose order payload may not contain it.
//       payload['amount'] = widget.amount;
//       // payload['amount'] = isTopUp ? widget.amount : 1;

//       final payment = await context
//           .read<PaymentProvider>()
//           .createBillDeskPayment(payload: payload);
//       if (!mounted) return;
//       if (payment == null) {
//         ScaffoldMessenger.of(context).showSnackBar(
//           SnackBar(
//             content: Text(
//               context.read<PaymentProvider>().errorMessage ??
//                   'Unable to initialize BillDesk payment',
//             ),
//           ),
//         );
//         return;
//       }
//       _openBillDesk(payment, orderPayload: payload);
//       return;
//     }
//     if (isTopUp) {
//       Navigator.of(context).pushAndRemoveUntil(
//         MaterialPageRoute(builder: (_) => const BookingSuccess()),
//         (route) => false,
//       );
//       return;
//     }
//     final order = await context.read<PaymentProvider>().createOrder(
//       payload: payload,
//     );
//     if (!mounted) return;
//     if (order == null) {
//       final message =
//           context.read<PaymentProvider>().errorMessage ??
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
//     if (!mounted) return;
//     final order = await context.read<PaymentProvider>().createOrder(
//       payload: orderPayload,
//     );
//     if (!mounted) return;
//     if (order == null) {
//       ScaffoldMessenger.of(context).showSnackBar(
//         SnackBar(
//           content: Text(
//             context.read<PaymentProvider>().errorMessage ??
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
//               onPressed: context.watch<PaymentProvider>().isLoading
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
//               child: context.watch<PaymentProvider>().isLoading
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
//           _divider(),
//           _paymentTile(
//             icon: Icons.money,
//             iconColor: Colors.amber,
//             title: 'Pay at Drop',
//             subtitle: 'Cash / UPI',
//             method: 'Cash on Delivery - Drop',
//           ),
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
// import 'package:yogayog/core/services/truck_local_service.dart';
// import 'package:yogayog/core/services/pincodecheck_service.dart';

// class TruckLocalProvider extends ChangeNotifier {
//   TruckLocalProvider({TruckLocalService? service}) : _service = service ?? TruckLocalService();
//   final TruckLocalService _service;
//   bool _isLoading = false;
//   String? _errorMessage;
//   TruckRateResponse? _rates;

//   bool get isLoading => _isLoading;
//   String? get errorMessage => _errorMessage;
//   TruckRateResponse? get rates => _rates;

//   Future<PincodeServiceability?> checkPincode({required String pincode}) async {
//     try {
//       return await _service.checkPincode(pincode: pincode);
//     } on PincodeCheckException catch (error) {
//       _errorMessage = error.message;
//       notifyListeners();
//       return null;
//     }
//   }
 

//   Future<TruckRateResponse?> loadRates({required Map<String, dynamic> payload}) async {
//     if (_isLoading) return null;
//     _isLoading = true;
//     _errorMessage = null;
//     notifyListeners();
//     try {
//       _rates = await _service.getRates(payload: payload);
//       return _rates;
//     } on TruckLocalException catch (error) {
//       _errorMessage = error.message;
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

// class TruckLocalService {
//   TruckLocalService({Dio? dio}) : _dio = dio ?? ApiClient.dio;
//   final Dio _dio;

//   Future<PincodeServiceability> checkPincode({required String pincode}) async {
//     return PincodeCheckService(dio: _dio).checkPincode(pincode);
//   }

//   Future<TruckRateResponse> getRates({required Map<String, dynamic> payload}) async {
//     try {
//       final response = await _dio.post(ApiEndpoints.rates, data: payload);
//       final data = response.data;
//       if (data is! Map || data['success'] != true || data['rates'] is! List) {
//         throw TruckLocalException(
//           data is Map ? data['message']?.toString() ?? 'Unable to calculate truck rates' : 'Invalid response from the server',
//         );
//       }
//       return TruckRateResponse.fromJson(Map<String, dynamic>.from(data));
//     } on DioException catch (error) {
//       final data = error.response?.data;
//       throw TruckLocalException(
//         data is Map && data['message'] != null
//             ? data['message'].toString()
//             : error.message ?? 'Network error while calculating truck rates',
//       );
//     }
//   }
// }

// class TruckRateResponse {
//   const TruckRateResponse({required this.serviceType, required this.distance, required this.rates});
//   final String serviceType;
//   final double distance;
//   final List<TruckVehicleRate> rates;

//   factory TruckRateResponse.fromJson(Map<String, dynamic> json) => TruckRateResponse(
//         serviceType: json['service_type']?.toString() ?? '',
//         distance: _truckDouble(json['distance']),
//         rates: (json['rates'] as List).whereType<Map>().map((item) => TruckVehicleRate.fromJson(Map<String, dynamic>.from(item))).toList(),
//       );
// }

// class TruckVehicleRate {
//   const TruckVehicleRate({required this.vehicleType, required this.basePrice, required this.price, required this.breakdown});
//   final String vehicleType;
//   final double basePrice;
//   final double price;
//   final TruckPriceBreakdown breakdown;

//   factory TruckVehicleRate.fromJson(Map<String, dynamic> json) => TruckVehicleRate(
//         vehicleType: json['vehicle_type']?.toString() ?? '',
//         basePrice: _truckDouble(json['base_price']),
//         price: _truckDouble(json['price']),
//         breakdown: TruckPriceBreakdown.fromJson(json['price_breakdown'] is Map ? Map<String, dynamic>.from(json['price_breakdown']) : const {}),
//       );
// }

// class TruckPriceBreakdown {
//   const TruckPriceBreakdown({required this.basePrice, required this.otherCharges, required this.gstAmount, required this.finalPrice});
//   final double basePrice;
//   final double otherCharges;
//   final double gstAmount;
//   final double finalPrice;

//   factory TruckPriceBreakdown.fromJson(Map<String, dynamic> json) => TruckPriceBreakdown(
//         basePrice: _truckDouble(json['base_price']),
//         otherCharges: _truckDouble(json['other_charges']),
//         gstAmount: _truckDouble(json['gst_amount']),
//         finalPrice: _truckDouble(json['final_price']),
//       );
// }

// double _truckDouble(Object? value) => value is num ? value.toDouble() : double.tryParse(value?.toString() ?? '') ?? 0;

// class TruckLocalException implements Exception {
//   const TruckLocalException(this.message);
//   final String message;
//   @override
//   String toString() => message;
// }
// import 'package:dio/dio.dart';
// import 'package:yogayog/core/network/api_client.dart';
// import 'package:yogayog/core/network/api_endpoints.dart';

// class ViewledgerService {
//   ViewledgerService({Dio? dio}) : _dio = dio ?? ApiClient.dio;

//   final Dio _dio;

//   Future<WalletLedger> getLedger() async {
//     try {
//       final response = await _dio.get(ApiEndpoints.customerWalletLedger);
//       final data = response.data;

//       if (data is! Map) {
//         throw const ViewledgerException('Invalid response from the server');
//       }

//       return WalletLedger.fromJson(Map<String, dynamic>.from(data));
//     } on DioException catch (error) {
//       final data = error.response?.data;
//       if (data is Map && data['message'] != null) {
//         throw ViewledgerException(data['message'].toString());
//       }
//       throw ViewledgerException(
//         error.message ?? 'Network error while loading wallet ledger',
//       );
//     }
//   }
// }

// class WalletLedger {
//   const WalletLedger({
//     required this.currentBalance,
//     required this.totalCredit,
//     required this.totalDebit,
//     required this.transactions,
//   });

//   final double currentBalance;
//   final double totalCredit;
//   final double totalDebit;
//   final List<WalletTransaction> transactions;

//   factory WalletLedger.fromJson(Map<String, dynamic> json) {
//     final rawTransactions = json['transactions'];
//     return WalletLedger(
//       currentBalance: _toDouble(json['current_balance']),
//       totalCredit: _toDouble(json['total_credit']),
//       totalDebit: _toDouble(json['total_debit']),
//       transactions: rawTransactions is List
//           ? rawTransactions
//                 .whereType<Map>()
//                 .map(
//                   (item) => WalletTransaction.fromJson(
//                     Map<String, dynamic>.from(item),
//                   ),
//                 )
//                 .toList()
//           : const [],
//     );
//   }

//   static double _toDouble(Object? value) {
//     if (value is num) return value.toDouble();
//     return double.tryParse(value?.toString() ?? '') ?? 0;
//   }
// }

// class WalletTransaction {
//   const WalletTransaction({
//     required this.transactionId,
//     required this.transaction,
//     required this.type,
//     required this.amount,
//     required this.description,
//     required this.createdAt,
//     required this.runningBalance,
//     required this.status,
//   });

//   final String transactionId;
//   final String transaction;
//   final String type;
//   final double amount;
//   final String description;
//   final String createdAt;
//   final double runningBalance;
//   final String status;

//   factory WalletTransaction.fromJson(Map<String, dynamic> json) {
//     return WalletTransaction(
//       transactionId: json['transaction_id']?.toString() ?? '',
//       transaction: json['transaction']?.toString() ?? '',
//       type: json['txn_direction']?.toString() ??
//           json['transaction_type']?.toString() ?? '',
//       amount: WalletLedger._toDouble(json['amount']),
//       description: json['description']?.toString() ?? '',
//       createdAt: json['created_at']?.toString() ?? '',
//       runningBalance: WalletLedger._toDouble(json['running_balance']),
//       status: json['status']?.toString() ?? '',
//     );
//   }
// }

// class ViewledgerException implements Exception {
//   const ViewledgerException(this.message);

//   final String message;

//   @override
//   String toString() => message;
// }
// import 'package:flutter/foundation.dart';
// import 'package:yogayog/core/services/payment_service.dart';

// class PaymentProvider extends ChangeNotifier {
//   PaymentProvider({PaymentService? service})
//     : _service = service ?? PaymentService();
//   final PaymentService _service;
//   bool _isLoading = false;
//   String? _errorMessage;

//   bool get isLoading => _isLoading;
//   String? get errorMessage => _errorMessage;

//   Future<bool> payFromWallet({required double amount}) async {
//     if (_isLoading) return false;
//     _isLoading = true;
//     _errorMessage = null;
//     notifyListeners();
//     try {
//       await _service.payFromWallet(amount: amount);
//       return true;
//     } on PaymentException catch (error) {
//       _errorMessage = error.message;
//       return false;
//     } catch (_) {
//       _errorMessage = 'Something went wrong while debiting wallet.';
//       return false;
//     } finally {
//       _isLoading = false;
//       notifyListeners();
//     }
//   }

//   Future<PaymentOrderResponse?> createOrder({
//     required Map<String, dynamic> payload,
//   }) async {
//     if (_isLoading) return null;
//     _isLoading = true;
//     _errorMessage = null;
//     notifyListeners();
//     try {
//       return await _service.createOrder(payload: payload);
//     } on PaymentException catch (error) {
//       _errorMessage = error.message;
//       return null;
//     } catch (_) {
//       _errorMessage = 'Something went wrong while creating order.';
//       return null;
//     } finally {
//       _isLoading = false;
//       notifyListeners();
//     }
//   }

//   Future<BillDeskPaymentResponse?> createBillDeskPayment({
//     required Map<String, dynamic> payload,
//   }) async {
//     if (_isLoading) return null;
//     _isLoading = true;
//     _errorMessage = null;
//     notifyListeners();
//     try {
//       return await _service.createBillDeskPayment(payload: payload);
//     } on PaymentException catch (error) {
//       _errorMessage = error.message;
//       return null;
//     } catch (_) {
//       _errorMessage = 'Something went wrong while initializing payment.';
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

// class PaymentService {
//   PaymentService({Dio? dio}) : _dio = dio ?? ApiClient.dio;
//   final Dio _dio;

//   Future<void> payFromWallet({required double amount}) async {
//     try {
//       final response = await _dio.post(
//         ApiEndpoints.customerWalletPay,
//         queryParameters: {'amount': amount},
//       );
//       final data = response.data;
//       if (response.statusCode == null ||
//           response.statusCode! >= 400 ||
//           (data is Map && data['success'] == false)) {
//         throw PaymentException(
//           data is Map
//               ? data['message']?.toString() ?? 'Unable to debit wallet'
//               : 'Unable to debit wallet',
//         );
//       }
//     } on DioException catch (error) {
//       final data = error.response?.data;
//       throw PaymentException(
//         data is Map && data['message'] != null
//             ? data['message'].toString()
//             : error.message ?? 'Network error while debiting wallet',
//       );
//     }
//   }

//   Future<PaymentOrderResponse> createOrder({
//     required Map<String, dynamic> payload,
//   }) async {
//     try {
//       final response = await _dio.post(ApiEndpoints.createOrder, data: payload);
//       final data = response.data;
//       if (data is! Map || data['success'] != true || data['order'] is! Map) {
//         throw PaymentException(
//           data is Map
//               ? data['message']?.toString() ?? 'Unable to create order'
//               : 'Invalid response from the server',
//         );
//       }
//       return PaymentOrderResponse.fromJson(Map<String, dynamic>.from(data));
//     } on DioException catch (error) {
//       final data = error.response?.data;
//       if (data is Map && data['message'] != null) {
//         throw PaymentException(data['message'].toString());
//       }
//       throw PaymentException(
//         error.message ?? 'Network error while creating order',
//       );
//     }
//   }

//   Future<BillDeskPaymentResponse> createBillDeskPayment({
//     required Map<String, dynamic> payload,
//   }) async {
//     try {
//       final response = await _dio.post(
//         ApiEndpoints.createPayment,
//         data: payload,
//       );
//       final data = response.data;
//       if (data is! Map ||
//           data['success'] != true ||
//           data['gatewayResponse'] is! Map) {
//         throw PaymentException(
//           data is Map
//               ? data['message']?.toString() ?? 'Unable to initialize payment'
//               : 'Invalid response from the payment server',
//         );
//       }
//       return BillDeskPaymentResponse.fromJson(Map<String, dynamic>.from(data));
//     } on DioException catch (error) {
//       final data = error.response?.data;
//       throw PaymentException(
//         data is Map && data['message'] != null
//             ? data['message'].toString()
//             : error.message ?? 'Network error while initializing payment',
//       );
//     }
//   }
// }

// class BillDeskPaymentResponse {
//   const BillDeskPaymentResponse({
//     required this.orderId,
//     required this.merchantId,
//     required this.billDeskOrderId,
//     required this.authToken,
//   });

//   final String orderId;
//   final String merchantId;
//   final String billDeskOrderId;
//   final String authToken;

//   factory BillDeskPaymentResponse.fromJson(Map<String, dynamic> json) {
//     final gateway = Map<String, dynamic>.from(json['gatewayResponse'] as Map);
//     final links = gateway['links'] is List
//         ? gateway['links'] as List
//         : const [];
//     Map<String, dynamic> redirect = const <String, dynamic>{};
//     for (final link in links) {
//       if (link is Map && link['rel']?.toString() == 'redirect') {
//         redirect = Map<String, dynamic>.from(link);
//         break;
//       }
//     }
//     final headers = redirect['headers'] is Map
//         ? Map<String, dynamic>.from(redirect['headers'] as Map)
//         : const <String, dynamic>{};

//     final authToken = headers['authorization']?.toString() ?? '';
//     final parameters = redirect['parameters'] is Map
//         ? Map<String, dynamic>.from(redirect['parameters'] as Map)
//         : const <String, dynamic>{};
//     final billDeskOrderId = parameters['bdorderid']?.toString() ?? '';
//     final merchantId = gateway['mercid']?.toString() ?? '';
//     if (authToken.isEmpty || billDeskOrderId.isEmpty || merchantId.isEmpty) {
//       throw const PaymentException('Payment gateway details are incomplete');
//     }
//     return BillDeskPaymentResponse(
//       orderId:
//           json['orderId']?.toString() ?? gateway['orderid']?.toString() ?? '',
//       merchantId: merchantId,
//       billDeskOrderId: billDeskOrderId,
//       authToken: authToken,
//     );
//   }
// }

// class PaymentOrderResponse {
//   const PaymentOrderResponse({
//     required this.orderId,
//     required this.invoiceId,
//     required this.invoiceUrl,
//     this.databaseId,
//   });
//   final String orderId;
//   final String invoiceId;
//   final String invoiceUrl;

//   /// Numeric database id required by `/orders/{id}/invoice/download`.
//   final int? databaseId;

//   factory PaymentOrderResponse.fromJson(Map<String, dynamic> json) {
//     final order = json['order'] is Map
//         ? Map<String, dynamic>.from(json['order'])
//         : const <String, dynamic>{};
//     return PaymentOrderResponse(
//       orderId: order['order_id']?.toString() ?? order['id']?.toString() ?? '',
//       invoiceId: order['invoice_id']?.toString() ?? '',
//       invoiceUrl: order['invoice_url']?.toString() ?? '',
//       databaseId: int.tryParse(order['id']?.toString() ?? ''),
//     );
//   }
// }

// class PaymentException implements Exception {
//   const PaymentException(this.message);
//   final String message;
//   @override
//   String toString() => message;
// }
// import 'package:dio/dio.dart';
// import 'package:cookie_jar/cookie_jar.dart';
// import 'package:dio_cookie_manager/dio_cookie_manager.dart';
// import 'package:shared_preferences/shared_preferences.dart';

// class ApiClient {
//   static final CookieJar cookieJar = CookieJar();

//   static void setToken(String token) {
//     dio.options.headers['Authorization'] = 'Bearer $token';
//   }

//   static void clearToken() {
//     dio.options.headers.remove('Authorization');
//   }

//   static Future<void> loadToken() async {
//     final preferences = await SharedPreferences.getInstance();
//     final token = preferences.getString('auth_token');
//     print('token: $token');
//     if (token != null && token.isNotEmpty) {
//       setToken(token);
//     }
//   }

//   static final Dio dio =
//       Dio(
//           BaseOptions(
//             baseUrl: "https://courier.yogayog.net/api/",
//             connectTimeout: const Duration(seconds: 20),
//             receiveTimeout: const Duration(seconds: 20),
//             headers: {
//               "Accept": "application/json",
//               "Content-Type": "application/json",
//             },
//             validateStatus: (status) => status != null && status < 500,
//           ),
//         )
//         ..interceptors.add(CookieManager(cookieJar))
//         ..interceptors.add(
//           InterceptorsWrapper(
//             onRequest: (options, handler) {
//               print("Request: ${options.method} ${options.path}");
//               print("Data: ${options.data}");
//               return handler.next(options);
//             },
//             onResponse: (response, handler) {
//               print("Response: ${response.statusCode} ${response.data}");
//               return handler.next(response);
//             },
//             onError: (DioException e, handler) {
//               print("Error: ${e.message}");
//               print("Error Response: ${e.response?.data}");
//               return handler.next(e);
//             },
//           ),
//         );
// }
// class ApiEndpoints {
//   // ================= AUTH =================
//   static const String authSendOtp = "auth/send-otp";
//   static const String authVerifyOtp = "auth/verify-otp";
//   static const String authRegisterCustomer = "auth/register-customer";
//   static const String mailSendOtp = "mail/send-otp";
//   static const String mailVerifyOtp = "mail/verify-otp";
//   static const String authLogout = "logout";
//   static const String profile = "profile";
//   static const String staticServices = "static-services";
//   static const String homeScreenMiddleBanners = "home-screen-middle-banners";
//   static const String trackOrder = "track-order";
//   static const String customerWalletLedger = "customer-wallet-ledger";
//   static const String customerWalletPay = "customer-wallet-pay";
//   static const String bookings = "bookings";
//   static const String locations = "locations";
//   static const String rates = "rates";
//   static const String createOrder = "order/create";
//   static const String createPayment = "payment/create";
//   static const String verifyPan = "kyc/verify-pan";
//   static const String verifyAadhar = "kyc/verify-aadhar";
//   static const String verifyVoter = "kyc/verify-voter";
//   static const String uploadKycDocument = "kyc/documents";
//   static const String uploadShipmentDocument = "upload-document";
//   static const String createPostpaidOrder = "order/create-postpaid";
//   static const String pickupLocation = "locations/pickup";
//   static const String dropLocation = "locations/drop";

//   static const String nearbyBranches = "nearby-branches";
//   static const String cutoffTimes = "cutoff-times";
//   static const String contacts = "contacts";
//   static const String pincodeServiceability = "check/pincode-serviceability";
//   static const String termsAndConditions = "terms-and-conditions";
//   static const String invoices = "orders/invoices";
//   static const String sendIssue = "order/send-issue";
//   static const String getIssues = "order/get-issues";
//   static const String reschedulePickup = "order/reschedule-pickup";
//   static String invoiceDownload(int orderId) => 'orders/$orderId/invoice/download';

//   static String cutoffTime(int serviceId) => '$cutoffTimes/$serviceId';
// }
