import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';
import colors from './styles/colors';

const ChooseBikeScreen = ({ navigation, route }) => {
  const rates = route?.params?.rates || [];
  const distance = Number(route?.params?.distance || 0);
  const pickup = route?.params?.pickup || {};
  const drop = route?.params?.drop || {};
  const customerId = route?.params?.customerId;
  const [selectedVehicle, setSelectedVehicle] = useState(0);
  const [showAllVehicles, setShowAllVehicles] = useState(false);

  const continueToConfirm = () => {
    const rate = rates[selectedVehicle];
    if (!rate) return;
    navigation.navigate(navigationStrings.CONFIRMBOOKING, { rate, distance, pickup, drop, customerId });
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />
      <View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>Choose Vehicle</Text><View style={styles.titleBarSpacer} /></View>
      <View style={styles.stepsHeader}><Text style={styles.stepDone}>✓ Address</Text><View style={styles.stepLine} /><Text style={styles.stepActive}>2 Vehicle</Text><View style={styles.stepLine} /><Text style={styles.stepMuted}>3 Confirm</Text></View>
      <ScrollView contentContainerStyle={styles.content}>
        {(showAllVehicles ? rates : rates.slice(0, 1)).map((rate, index) => (
          <Pressable key={`${rate.vehicleType}-${index}`} style={[styles.vehicleCard, selectedVehicle === index && styles.vehicleCardSelected]} onPress={() => setSelectedVehicle(index)}>
            <View style={styles.vehicleIcon}><Text style={styles.vehicleEmoji}>{String(rate.vehicleType).toLowerCase() === 'bike' ? '🏍️' : '🚚'}</Text></View>
            <View style={styles.vehicleCopy}><Text style={styles.vehicleName}>{String(rate.vehicleType).toUpperCase()}</Text><Text style={styles.vehicleMeta}>Distance {distance.toFixed(2)} km</Text><Text style={styles.vehicleBase}>Base ₹{Number(rate.basePrice || 0).toFixed(2)} + GST</Text></View>
            <View style={styles.vehicleFare}><Text style={styles.fareText}>₹{Number(rate.price || 0).toFixed(2)}</Text><Text style={styles.fareLabel}>est. fare</Text><View style={[styles.radio, selectedVehicle === index && styles.radioSelected]} /></View>
          </Pressable>
        ))}
        {rates.length > 1 && <Pressable style={styles.viewAllButton} onPress={() => setShowAllVehicles((value) => !value)}><Text style={styles.viewAllText}>{showAllVehicles ? 'Show fewer vehicles' : `View all vehicles (${rates.length})`}</Text></Pressable>}
      </ScrollView>
      <View style={styles.bottomBar}><Pressable style={styles.primaryButton} onPress={continueToConfirm}><Text style={styles.primaryButtonText}>Continue →</Text></Pressable></View>
    </View>
  );
};

export default ChooseBikeScreen;
