import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';

const ChooseTruckScreen = ({ navigation, route }) => {
  const { rates = [], pickup, drop, distance = 0, weight = 100, customerId } = route?.params || {};
  const [selected, setSelected] = useState(0);
  return <View style={styles.screen}><StatusBar style="dark" backgroundColor="#FFFFFF" /><View style={styles.titleBar}><Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}><Text style={styles.titleBarBackText}>‹</Text></Pressable><Text style={styles.titleBarText}>Choose Vehicle</Text><View style={styles.titleBarSpacer} /></View><ScrollView contentContainerStyle={styles.content}>{rates.map((rate, index) => <Pressable key={`${rate.vehicle_type}-${index}`} style={[styles.vehicle, selected === index && styles.vehicleSelected]} onPress={() => setSelected(index)}><View style={styles.vehicleIcon}><Text style={styles.vehicleEmoji}>🚚</Text></View><View style={styles.vehicleCopy}><Text style={styles.vehicleName}>{String(rate.vehicle_type || 'Truck').replace(/_/g, ' ').toUpperCase()}</Text><Text style={styles.vehicleMeta}>Distance {Number(distance).toFixed(2)} km</Text><Text style={styles.vehicleMeta}>Shipment weight: {Number(weight).toFixed(2)} kg</Text><Text style={styles.vehicleBase}>Base ₹{Number(rate.base_price || 0).toFixed(2)} + GST</Text></View><View style={styles.fare}><Text style={styles.fareText}>₹{Number(rate.price || 0).toFixed(2)}</Text><Text style={styles.fareLabel}>est. fare</Text><View style={[styles.radio, selected === index && styles.radioOn]} /></View></Pressable>)}</ScrollView><View style={styles.bottom}><Pressable style={styles.button} onPress={() => navigation.navigate(navigationStrings.TRUCKCONFIRMSCREEN, { rate: rates[selected], pickup, drop, distance, weight, customerId })}><Text style={styles.buttonText}>Continue →</Text></Pressable></View></View>;
};
export default ChooseTruckScreen;
