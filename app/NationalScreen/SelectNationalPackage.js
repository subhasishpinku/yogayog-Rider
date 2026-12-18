import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import styles from '../BikeScreen/styles/styles';

const newBox = () => ({ length: '', breadth: '', height: '' });
const boxWeight = (box) => (Number(box.length || 0) * Number(box.breadth || 0) * Number(box.height || 0)) / 5000;

const SelectNationalPackage = ({ navigation, route }) => {
  const { pickup, drop, customerId } = route?.params || {};
  const [type, setType] = useState('Document');
  const [size, setSize] = useState('0 - 500g');
  const [pieces, setPieces] = useState('1');
  const [weight, setWeight] = useState('0.5');
  const [boxes, setBoxes] = useState([newBox()]);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const totalVolumetricWeight = boxes.reduce((total, box) => total + boxWeight(box), 0);
  const changeType = (nextType) => { setType(nextType); if (nextType === 'Non-document' && !boxes.length) setBoxes([newBox()]); };
  const changePieces = (value) => { const clean = value.replace(/[^0-9]/g, '').slice(0, 2); setPieces(clean); if (type === 'Non-document') { const count = Math.max(1, Number(clean) || 1); setBoxes((current) => Array.from({ length: count }, (_, index) => current[index] || newBox())); } };
  const updateBox = (index, key, value) => setBoxes((current) => current.map((box, boxIndex) => boxIndex === index ? { ...box, [key]: value.replace(/[^0-9.]/g, '') } : box));
  const removeBox = (index) => { setBoxes((current) => current.filter((_, boxIndex) => boxIndex !== index)); setPieces((value) => String(Math.max(1, Number(value || 1) - 1))); };
  const nextParams = { pickup, drop, customerId, packageType: type, packageSize: size, pieces: Number(pieces) || 1, weight: Number(weight) || 0.5, boxes, volumetricWeight: totalVolumetricWeight, chargeableWeight: Math.max(Number(weight) || 0.5, totalVolumetricWeight) };
  const review = () => { if (type === 'Non-document' && boxes.some((box) => !Number(box.length) || !Number(box.breadth) || !Number(box.height))) return Alert.alert('Package dimensions', 'Please enter Length, Breadth and Height for every box.'); setConfirmVisible(true); };
  const confirmReview = () => { setConfirmVisible(false); navigation.navigate(navigationStrings.CHOOOSECOURIER, nextParams); };

  return <View style={packageStyles.screen}>
    <StatusBar style="light" backgroundColor="#000000" />
    <View style={packageStyles.header}><Pressable style={packageStyles.headerBack} onPress={() => navigation.goBack()}><Text style={packageStyles.headerBackText}>‹</Text></Pressable><Text style={packageStyles.headerTitle}>Select Package</Text></View>
    <KeyboardAvoidingView style={packageStyles.keyboardArea} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={0}>
    <ScrollView contentContainerStyle={packageStyles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <Text style={packageStyles.sectionTitle}>Select Your Package</Text>
      <View style={packageStyles.optionRow}>
        <Pressable style={[packageStyles.packageOption, type === 'Document' && packageStyles.packageOptionSelected]} onPress={() => changeType('Document')}><Text style={packageStyles.packageIcon}>✉</Text><Text style={packageStyles.optionText}>Document</Text></Pressable>
        <Pressable style={[packageStyles.packageOption, type === 'Non-document' && packageStyles.packageOptionSelected]} onPress={() => changeType('Non-document')}><Text style={packageStyles.packageIconMuted}>▣</Text><Text style={packageStyles.optionText}>Non-document</Text></Pressable>
      </View>
      <Text style={packageStyles.sectionTitle}>Select Package Size</Text>
      <View style={packageStyles.sizeRow}>{['0 - 500g', '500g - 1kg', 'Greater than 1kg'].map((item) => <Pressable key={item} style={[packageStyles.sizeChip, size === item && packageStyles.sizeChipSelected]} onPress={() => setSize(item)}><Text style={[packageStyles.sizeText, size === item && packageStyles.sizeTextSelected]}>{item}</Text></Pressable>)}</View>
      <Text style={packageStyles.sectionTitle}>Enter Package Details</Text>
      <View style={packageStyles.inputRow}><Text style={packageStyles.inputLabel}>Number of Total Pieces :</Text><TextInput style={packageStyles.valueInput} value={pieces} onChangeText={changePieces} keyboardType="number-pad" /></View>
      <View style={packageStyles.inputRow}><Text style={packageStyles.inputLabel}>Approximate Weight (KG) :</Text><View style={packageStyles.weightWrap}><TextInput style={packageStyles.valueInput} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" /><Text style={packageStyles.helperText}>💡 Weight set to 0.5kg for this size</Text></View></View>
      {type === 'Non-document' && <View style={packageStyles.boxesContainer}>{boxes.map((box, index) => <View key={index} style={packageStyles.boxCard}><View style={packageStyles.boxHeader}><Text style={packageStyles.boxTitle}>Box {index + 1}</Text>{boxes.length > 1 && <Pressable style={packageStyles.removeBox} onPress={() => removeBox(index)}><Text style={packageStyles.removeBoxText}>×</Text></Pressable>}</View>{[['length','Length (cm)'],['breadth','Breadth (cm)'],['height','Height (cm)']].map(([key, hint]) => <TextInput key={key} style={packageStyles.dimensionInput} placeholder={hint} value={box[key]} onChangeText={(value) => updateBox(index, key, value)} keyboardType="decimal-pad"/>)}<Text style={packageStyles.boxWeight}>Volumetric Weight: {boxWeight(box).toFixed(2)} kg</Text></View>)}<View style={packageStyles.totalVolumetric}><Text style={packageStyles.totalVolumetricText}>Total Volumetric Weight: {totalVolumetricWeight.toFixed(2)} kg</Text></View></View>}
    </ScrollView>
    </KeyboardAvoidingView>
    <View style={packageStyles.bottom}><Pressable style={styles.primaryButton} onPress={review}><Text style={styles.primaryButtonText}>Review & Confirm →</Text></Pressable></View>
    <Modal visible={confirmVisible} transparent animationType="fade" onRequestClose={() => setConfirmVisible(false)}><View style={packageStyles.dialogBackdrop}><View style={packageStyles.confirmDialog}><Text style={packageStyles.dialogTitle}>Confirm Shipment</Text><ScrollView style={packageStyles.dialogScroll} showsVerticalScrollIndicator={false}><Text style={packageStyles.dialogText}>Package</Text><Text style={packageStyles.dialogText}>Type: {type}</Text><Text style={packageStyles.dialogText}>Size: {size}</Text><Text style={packageStyles.dialogText}>Pieces: {pieces}</Text><Text style={packageStyles.dialogText}>Weight: {Number(weight || 0.5).toFixed(2)} kg</Text><Text style={packageStyles.dialogGap}>From</Text><Text style={packageStyles.dialogText}>Name: {pickup?.name || '-'}</Text><Text style={packageStyles.dialogText}>Phone: {pickup?.mobile || '-'}</Text><Text style={packageStyles.dialogText}>Address: {pickup?.address || '-'}</Text><Text style={packageStyles.dialogText}>City: {pickup?.city || '-'}</Text><Text style={packageStyles.dialogText}>State: {pickup?.state || '-'}</Text><Text style={packageStyles.dialogText}>Pincode: {pickup?.pincode || '-'}</Text><Text style={packageStyles.dialogGap}>To</Text><Text style={packageStyles.dialogText}>Name: {drop?.name || '-'}</Text><Text style={packageStyles.dialogText}>Phone: {drop?.mobile || '-'}</Text><Text style={packageStyles.dialogText}>Address: {drop?.address || '-'}</Text><Text style={packageStyles.dialogText}>City: {drop?.city || '-'}</Text><Text style={packageStyles.dialogText}>State: {drop?.state || '-'}</Text><Text style={packageStyles.dialogText}>Pincode: {drop?.pincode || '-'}</Text><Text style={packageStyles.dialogGap}>Payment</Text><Text style={packageStyles.dialogText}>Method: Pre-Paid</Text></ScrollView><View style={packageStyles.dialogActions}><Pressable style={packageStyles.cancelDialogButton} onPress={() => setConfirmVisible(false)}><Text style={packageStyles.cancelDialogText}>Cancel</Text></Pressable><Pressable style={packageStyles.confirmDialogButton} onPress={confirmReview}><Text style={packageStyles.confirmDialogText}>Confirm</Text></Pressable></View></View></View></Modal>
  </View>;
};

const packageStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F4FB' },
  keyboardArea: { flex: 1 },
  header: { height: 92, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: '#000000' },
  headerBack: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  headerBackText: { color: '#FFFFFF', fontSize: 34, lineHeight: 36 },
  headerTitle: { marginLeft: 12, color: '#FFFFFF', fontSize: 23, fontWeight: '900' },
  content: { padding: 10, paddingBottom: 24 },
  sectionTitle: { marginTop: 10, marginBottom: 10, color: '#17120A', fontSize: 20, fontWeight: '900' },
  optionRow: { flexDirection: 'row', gap: 12 },
  packageOption: { flex: 1, height: 68, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E5E4EA', borderRadius: 15, backgroundColor: '#FFFFFF', elevation: 2 },
  packageOptionSelected: { borderWidth: 2, borderColor: '#00A6A6' },
  packageIcon: { color: '#00A6A6', fontSize: 23 }, packageIconMuted: { color: '#927D73', fontSize: 23 }, optionText: { marginTop: 5, color: '#17120A', fontSize: 14, fontWeight: '800' },
  sizeRow: { flexDirection: 'row', gap: 8 }, sizeChip: { minHeight: 34, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#D7D6DC', borderRadius: 9, backgroundColor: '#FFFFFF' }, sizeChipSelected: { borderColor: '#00A6A6', backgroundColor: '#F0FFFF' }, sizeText: { color: '#17120A', fontSize: 12, fontWeight: '700' }, sizeTextSelected: { color: '#008B8B' },
  inputRow: { minHeight: 66, marginTop: 10, flexDirection: 'row', alignItems: 'center' }, inputLabel: { width: '48%', color: '#17120A', fontSize: 14, fontWeight: '800' }, valueInput: { flex: 1, height: 56, paddingHorizontal: 16, color: '#17120A', fontSize: 16, borderRadius: 12, backgroundColor: '#FFFFFF' }, weightWrap: { flex: 1 }, helperText: { marginTop: 4, color: '#8A8F9C', fontSize: 11 },
  boxesContainer: { marginTop: 14, padding: 10, borderWidth: 1, borderColor: '#E1E1E6', borderRadius: 15, backgroundColor: '#FFFFFF' },
  boxCard: { marginBottom: 8, padding: 8, borderWidth: 1, borderColor: '#D9D9D9', borderRadius: 9, backgroundColor: '#F8F9FA' },
  boxHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }, boxTitle: { color: '#536078', fontSize: 14, fontWeight: '600' }, removeBox: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#FF5959' }, removeBoxText: { color: '#FFFFFF', fontSize: 20, lineHeight: 21 },
  dimensionInput: { height: 48, marginBottom: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: '#E1E1E6', borderRadius: 5, backgroundColor: '#FFFFFF', color: '#17120A' }, boxWeight: { color: '#536078', fontSize: 12, fontWeight: '700' }, totalVolumetric: { paddingVertical: 12, alignItems: 'center', borderRadius: 8, backgroundColor: '#E7F4FF' }, totalVolumetricText: { color: '#17120A', fontWeight: '800' },
  bottom: { paddingHorizontal: 10, paddingTop: 6, paddingBottom: 68, backgroundColor: '#F6F4FB' },
  dialogBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 42, backgroundColor: 'rgba(0,0,0,0.55)' },
  confirmDialog: { width: '100%', maxHeight: '88%', padding: 22, borderRadius: 25, backgroundColor: '#F4F0FA' },
  dialogTitle: { marginBottom: 16, color: '#15121D', fontSize: 25, fontWeight: '500' },
  dialogScroll: { maxHeight: 570 }, dialogText: { color: '#25232B', fontSize: 15, lineHeight: 22 }, dialogGap: { marginTop: 22, marginBottom: 2, color: '#25232B', fontSize: 15 },
  dialogActions: { marginTop: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }, cancelDialogButton: { paddingHorizontal: 14, paddingVertical: 10 }, cancelDialogText: { color: '#614A9A', fontSize: 15, fontWeight: '700' }, confirmDialogButton: { minWidth: 92, paddingHorizontal: 18, paddingVertical: 11, alignItems: 'center', borderWidth: 1, borderColor: '#D9D4DF', borderRadius: 24, backgroundColor: '#FFFFFF' }, confirmDialogText: { color: '#614A9A', fontSize: 15, fontWeight: '700' },
});
export default SelectNationalPackage;
