import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import ImportTitleBar from './ImportTitleBar';
import navigationStrings from '../constants/navigationStrings';

const colors = { background: '#F7F5FD', white: '#FFFFFF', gold: '#FFC20A', teal: '#12B9BD', muted: '#7B7B85' };
const emptyBox = () => ({ length: '', breadth: '', height: '' });

const NationalScreenImportSelectPackage = ({ navigation, route }) => {
  const { pickup, drop, customerId } = route.params || {};
  const scrollRef = useRef(null);
  const [packageType, setPackageType] = useState('Document');
  const [packageSize, setPackageSize] = useState('0 - 500g');
  const [pieces, setPieces] = useState('1');
  const [weight, setWeight] = useState('0.5');
  const [boxes, setBoxes] = useState([emptyBox()]);
  const [reviewOpen, setReviewOpen] = useState(false);
  const boxCount = Math.max(1, Math.min(20, Number.parseInt(pieces, 10) || 1));

  useEffect(() => {
    if (packageType !== 'Non-document') return;
    setBoxes((current) => Array.from({ length: boxCount }, (_, index) => current[index] || emptyBox()));
  }, [boxCount, packageType]);

  const volumetricWeight = useMemo(() => boxes.reduce((total, box) => total + (((Number(box.length) || 0) * (Number(box.breadth) || 0) * (Number(box.height) || 0)) / 5000), 0), [boxes]);
  const updateBox = (index, key, value) => setBoxes((current) => current.map((box, boxIndex) => boxIndex === index ? { ...box, [key]: value } : box));
  const scrollToBox = (index) => setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(0, 300 + (index * 230)), animated: true }), 120);
  const nextParams = { pickup, drop, customerId, importMode: true, service_id: 7, sub_service_id: 8, packageType, packageSize, pieces: boxCount, weight: Number(weight) || 0, boxes: packageType === 'Non-document' ? boxes : [], volumetricWeight: packageType === 'Non-document' ? volumetricWeight : 0 };
  const goNext = () => navigation.navigate(navigationStrings.CHOOSECOURIERNATIONALSCREENIMPORT, nextParams);
  const country = (location, fallback) => location?.country || fallback;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} />
      <ImportTitleBar navigation={navigation} title="Select Package" />
      <KeyboardAvoidingView style={styles.keyboardArea} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={0}>
        <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Select Your Package</Text>
          <View style={styles.optionRow}>{['Document', 'Non-document'].map((type) => <Pressable key={type} style={[styles.packageOption, packageType === type && styles.selectedOption]} onPress={() => setPackageType(type)}><Text style={styles.optionIcon}>{type === 'Document' ? '✉' : '▣'}</Text><Text style={styles.optionText}>{type}</Text></Pressable>)}</View>
          <Text style={styles.sectionTitle}>Select Package Size</Text>
          <View style={styles.chipRow}>{['0 - 500g', '500g - 1kg', 'Greater than 1kg'].map((size) => <Pressable key={size} style={[styles.chip, packageSize === size && styles.selectedChip]} onPress={() => setPackageSize(size)}><Text style={styles.chipText}>{size}</Text></Pressable>)}</View>
          <Text style={styles.sectionTitle}>Enter Package Details</Text>
          <View style={styles.formRow}><Text style={styles.formLabel}>Number of Total Pieces :</Text><View style={styles.formFieldColumn}><TextInput style={styles.formInput} keyboardType="number-pad" value={pieces} onChangeText={(value) => setPieces(value.replace(/[^0-9]/g, ''))} onFocus={() => scrollRef.current?.scrollTo({ y: 150, animated: true })} /></View></View>
          <View style={styles.formRow}><Text style={styles.formLabel}>Approximate Weight (KG) :</Text><View style={styles.formFieldColumn}><TextInput style={styles.formInput} keyboardType="decimal-pad" value={weight} onChangeText={setWeight} /><Text style={styles.hint}>💡 Weight set to 0.5 kg for this size</Text></View></View>
          {packageType === 'Non-document' ? <View style={styles.boxPanel}>{boxes.map((box, index) => <View style={styles.boxCard} key={`box-${index}`}><View style={styles.boxHeader}><Text style={styles.boxTitle}>Box {index + 1}</Text><Pressable onPress={() => { if (boxes.length > 1) setBoxes((current) => current.filter((_, boxIndex) => boxIndex !== index)); }}><Text style={styles.removeBox}>×</Text></Pressable></View>{[['length', 'Length (cm)'], ['breadth', 'Breadth (cm)'], ['height', 'Height (cm)']].map(([key, placeholder]) => <TextInput key={key} style={styles.dimensionInput} placeholder={placeholder} keyboardType="decimal-pad" value={box[key]} onFocus={() => scrollToBox(index)} onChangeText={(value) => updateBox(index, key, value)} />)}<Text style={styles.boxWeight}>Volumetric Weight: {(((Number(box.length) || 0) * (Number(box.breadth) || 0) * (Number(box.height) || 0)) / 5000).toFixed(2)} kg</Text></View>)}<Text style={styles.totalWeight}>Total Volumetric Weight: {volumetricWeight.toFixed(2)} kg</Text></View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={[styles.bottomBar, { paddingBottom: 55 }]}><Pressable style={styles.reviewButton} onPress={() => setReviewOpen(true)}><Text style={styles.reviewText}>Review &amp; Confirm →</Text></Pressable></View>
      <Modal visible={reviewOpen} transparent animationType="fade" onRequestClose={() => setReviewOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.reviewDialog}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.reviewContent}>
              <Text style={styles.reviewTitle}>Confirm Shipment</Text>
              <Text style={styles.reviewTextBlock}>From{`\n`}Country: {country(pickup, 'Australia')}{`\n`}Pickup PIN: {pickup?.pincode || ''}{`\n\n`}To{`\n`}Country: {country(drop, 'India')}{`\n`}Drop PIN: {drop?.pincode || ''}{`\n\n`}Package{`\n`}Type: {packageType}{`\n`}Weight: {Number(weight || 0).toFixed(2)} kg{packageType === 'Non-document' ? `\nVolumetric Weight: ${volumetricWeight.toFixed(2)} kg` : ''}{`\n\n`}Payment{`\n`}Method: Pre-Paid{`\n\n`}Available rates{`\n`}Rates will be calculated after confirmation.</Text>
            </ScrollView>
            <View style={styles.dialogActions}><Pressable onPress={() => setReviewOpen(false)}><Text style={styles.cancelText}>Cancel</Text></Pressable><Pressable style={styles.confirmButton} onPress={() => { setReviewOpen(false); goNext(); }}><Text style={styles.confirmText}>Confirm</Text></Pressable></View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = { screen: { flex: 1, backgroundColor: colors.background }, keyboardArea: { flex: 1 }, content: { padding: 10, paddingBottom: 130 }, sectionTitle: { marginTop: 8, marginBottom: 10, color: '#181818', fontSize: 20, fontWeight: '900' }, optionRow: { flexDirection: 'row', gap: 12 }, packageOption: { flex: 1, height: 68, borderRadius: 15, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', elevation: 2 }, selectedOption: { borderWidth: 2, borderColor: colors.teal, backgroundColor: '#F0FBFF' }, optionIcon: { color: '#168D8E', fontSize: 22 }, optionText: { marginTop: 4, color: '#171717', fontWeight: '800' }, chipRow: { flexDirection: 'row', gap: 7, marginBottom: 8 }, chip: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#C9C7CD', backgroundColor: colors.white }, selectedChip: { borderColor: colors.teal, backgroundColor: '#F0FBFF' }, chipText: { color: '#242424', fontSize: 12, fontWeight: '700' }, formRow: { minHeight: 78, flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, formLabel: { width: '48%', paddingTop: 20, color: '#202020', fontWeight: '800' }, formFieldColumn: { flex: 1 }, formInput: { width: '100%', height: 62, paddingHorizontal: 16, borderRadius: 14, backgroundColor: colors.white, color: '#222', fontSize: 16 }, hint: { marginTop: 5, color: colors.muted, fontSize: 12 }, boxPanel: { marginTop: 12, padding: 10, borderRadius: 18, backgroundColor: colors.white }, boxCard: { marginBottom: 8, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: '#D7D7D7', backgroundColor: '#FCFCFD' }, boxHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, boxTitle: { color: '#687080', fontWeight: '700' }, removeBox: { width: 25, height: 25, borderRadius: 13, backgroundColor: '#FF6262', color: colors.white, textAlign: 'center', fontSize: 23, lineHeight: 23 }, dimensionInput: { height: 48, marginTop: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: '#D5D5D8', borderRadius: 8, backgroundColor: colors.white, fontSize: 16 }, boxWeight: { marginTop: 6, color: '#657080', fontSize: 12, fontWeight: '700' }, totalWeight: { padding: 12, borderRadius: 8, backgroundColor: '#E8F4FF', textAlign: 'center', color: '#28313F', fontWeight: '900' }, bottomBar: { paddingHorizontal: 10, paddingVertical: 10, backgroundColor: colors.background }, reviewButton: { height: 56, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.gold }, reviewText: { color: '#101010', fontSize: 16, fontWeight: '900' }, modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 44 }, reviewDialog: { width: '100%', maxHeight: '86%', padding: 22, borderRadius: 28, backgroundColor: '#F4F0FA' }, reviewContent: { paddingBottom: 4 }, reviewTitle: { color: '#20202A', fontSize: 25, fontWeight: '500', marginBottom: 16 }, reviewTextBlock: { color: '#272633', fontSize: 15, lineHeight: 22 }, dialogActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 24, marginTop: 14 }, cancelText: { color: '#5F4A82', fontSize: 15, fontWeight: '700' }, confirmButton: { paddingHorizontal: 20, paddingVertical: 11, borderRadius: 24, backgroundColor: colors.white, elevation: 2 }, confirmText: { color: '#66578A', fontWeight: '700' } };

export default NationalScreenImportSelectPackage;
