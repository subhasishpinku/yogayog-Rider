import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import navigationStrings from '../constants/navigationStrings';
import styles from './styles/styles';
import colors from './styles/colors';

const bookingOptions = [
  { label: 'Bike', image: require('../image/bike4.gif'), route: navigationStrings.BIKESCREEN },
  { label: 'Truck', image: require('../image/truck.gif'), route: navigationStrings.TRUCKSCREEN },
  { label: 'National', image: require('../image/bus.gif'), route: navigationStrings.NATIONALSCREEN },
  { label: 'International\nExport', image: require('../image/airplan.gif'), route: navigationStrings.NATIONALSCREENEXPORT },
  { label: 'International\nImport', image: require('../image/airplan.gif'), route: navigationStrings.NATIONALSCREENIMPORT },
];

const NewBooking = ({ navigation }) => {
  const paymentTitle = 'New Booking';

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />
      <View style={styles.titleBar}>
        <Pressable
          style={styles.titleBarBack}
          onPress={() => navigation.goBack()}
        >
        <Text style={styles.titleBarBackText}>‹</Text>
        </Pressable>
        <Text style={styles.titleBarText}>{paymentTitle}</Text>
        <View style={styles.titleBarSpacer} />
      </View>

      <View style={styles.bookingOptionsRow}>
        {bookingOptions.map((option) => (
          <Pressable
            key={option.label}
            accessibilityRole="button"
            accessibilityLabel={`Open ${option.label.replace('\n', ' ')}`}
            style={styles.bookingOption}
            onPress={() => navigation.navigate(option.route)}
          >
            <View style={styles.bookingOptionIconCircle}>
              <Image source={option.image} style={styles.bookingOptionImage} resizeMode="contain" />
            </View>
            <Text style={styles.bookingOptionLabel}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default NewBooking;
