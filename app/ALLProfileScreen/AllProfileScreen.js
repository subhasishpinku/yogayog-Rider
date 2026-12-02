import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Image, Modal, Platform, Pressable, ScrollView, Text, ToastAndroid, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import styles from './styles/styles';
import navigationStrings from '../constants/navigationStrings';
import { useAuth } from '../contexts/AuthContext';
import { useHome } from '../contexts/HomeContext';
import imagePath from '../constants/imagePath';
import profileStyles from './styles/styles';
import {
  startBackgroundLocation,
  stopBackgroundLocation,
} from '../Services/BackgroundLocation';
import colors from './styles/colors';
const LIVE_LOCATION_ORDER_ID_KEY = 'YOGAYOG_LIVE_LOCATION_ORDER_ID';
const LIVE_LOCATION_FLAG_KEY = 'YOGAYOG_LIVE_LOCATION_FLAG';
const profileItems = [
  { icon: '◉', title: 'Profile Info', subtitle: 'View and manage your rider profile', tone: 'green', route: navigationStrings.PROFILESCREEN },
  { icon: '▣', title: 'Personal Documents Upload Section', subtitle: 'Upload licence, RC, insurance and ID proof', route: navigationStrings.DOCUMENTSUPLOADSECTION },
  { icon: '🏦', title: 'Banking Section', subtitle: 'View and manage your banking details', tone: 'gold', route: navigationStrings.BANKINGSECTION },
  { icon: '▤', title: 'Vehicle Section', subtitle: 'View and manage your vehicle details', tone: 'green', route: navigationStrings.VEHICLESCREEN },
  { icon: '✓', title: 'KYC Page & Verification', subtitle: 'Verify your identity and rider account', badge: 'New', tone: 'gold',route: navigationStrings.KYCVERIFICATION  },
  // { icon: '⌖', title: 'Live Location on Map', subtitle: 'Share your current delivery location', tone: 'green',route: navigationStrings.LIVELOCATIONMAP  },
  // { icon: '₹', title: 'COD Amount to Collect', subtitle: 'Accept payment by QR or Cash', tone: 'gold' , route: navigationStrings.CODAMOUNTCOLLECT},
  // { icon: 'A–H', title: 'Non-Delivery Reasons', subtitle: 'Choose a reason from A–H when delivery fails', route: navigationStrings.NONDELIVERYREPORT },
  // { icon: '↗', title: 'COD Amount Handed Over to Branch', subtitle: 'Record cash handover after your shift', badge: 'New', tone: 'gold' ,route: navigationStrings.CODHANDOVER},
  // { icon: '☎', title: 'Call Customer from App', subtitle: 'Contact the customer without leaving the app', badge: 'New', tone: 'green', route: navigationStrings.CALLCUSTOMER },
];

const AllProfileScreen = () => {
  const navigation = useNavigation();
  const { isLoggingOut, logout } = useAuth();
  const { fetchRiderProfile, fetchRiderStats, riderProfile, riderStats, uploadRiderDocument } = useHome();
  const [isLogoutConfirmVisible, setIsLogoutConfirmVisible] = useState(false);
  const [isProfileImageLoading, setIsProfileImageLoading] = useState(false);
  const [profileImageFailed, setProfileImageFailed] = useState(false);
  const [isUpdatingProfileImage, setIsUpdatingProfileImage] = useState(false);

  useEffect(() => {
    Promise.all([fetchRiderProfile(), fetchRiderStats().catch(() => null)]).catch(() => {});
  }, [fetchRiderProfile, fetchRiderStats]);

  const profile = riderProfile || {};
  const profileImageUrl = profile.profile_picture;
  const riderName = profile.name || 'Suresh Kumar';
  const isOnline = Number(riderStats?.online_status) === 1;
  const rating = riderStats?.rating || '4.8';
  const deliveredCount = riderStats?.delivered ?? 312;

  useEffect(() => {
    setProfileImageFailed(false);
    setIsProfileImageLoading(Boolean(profileImageUrl));
  }, [profileImageUrl]);

  const handleProfileImagePress = async () => {
    if (isUpdatingProfileImage) return;

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow camera access to update your profile photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      cameraType: ImagePicker.CameraType.front,
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]) return;

    setIsUpdatingProfileImage(true);
    try {
      await uploadRiderDocument(result.assets[0], 'profile_picture');
      await fetchRiderProfile();
      setProfileImageFailed(false);
      Alert.alert('Profile photo updated', 'Your profile photo has been updated successfully.');
    } catch (error) {
      Alert.alert('Profile photo update failed', error.response?.data?.message || error.message || 'Unable to update profile photo.');
    } finally {
      setIsUpdatingProfileImage(false);
    }
  };

  const handleLogout = async () => {
    try {
      const [liveLocationFlag, liveLocationOrderId] = await Promise.all([
        AsyncStorage.getItem(LIVE_LOCATION_FLAG_KEY),
        AsyncStorage.getItem(LIVE_LOCATION_ORDER_ID_KEY),
      ]);

      if (['start', 'on_the_way'].includes(liveLocationFlag)) {
        const message = `Order #${liveLocationOrderId || ''} is still active. Complete delivery before logout.`.trim();

        if (Platform.OS === 'android') {
          ToastAndroid.show(message, ToastAndroid.LONG);
        } else {
          Alert.alert('Cannot logout', message);
        }

        return;
      }
    } catch (error) {
      console.log('Live location status check error:', error);
    }

    setIsLogoutConfirmVisible(true);
  };

  const confirmLogout = async () => {
    setIsLogoutConfirmVisible(false);
    await stopTracking();
    await logout();
    await AsyncStorage.clear();
    navigation.replace(navigationStrings.LOGINSCREEN);
  };
 const stopTracking = async () => {
    try {
      await stopBackgroundLocation();
      console.log('Background tracking stopped');
    } catch (error) {
      console.log('Stop error:', error.message);
    }
  };
  return (
  <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />
      <View style={styles.titleBar}>
        <Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}>
          <Text style={styles.titleBarBackText}>‹</Text>
        </Pressable>
        <Text style={styles.titleBarText}>All Profile</Text>
        <View style={styles.titleBarSpacer} />
      </View>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* <View style={styles.header}>
        <Text style={styles.title}>All Profile</Text>
        <Text style={styles.subtitle}>Manage your rider tools and verification</Text>
      </View> */}
      <View style={[profileStyles.profileSummaryRow, { backgroundColor: '#000000' }]}>
        <Pressable style={profileStyles.avatar} onPress={handleProfileImagePress} disabled={isUpdatingProfileImage}>
          <Image
            source={profileImageUrl && !profileImageFailed ? { uri: profileImageUrl } : imagePath.demoImage}
            style={[profileStyles.avatarImage, { width: '95%', height: '95%', margin: 0, borderRadius: 14, alignSelf: 'center' }]}
            resizeMode="cover"
            onLoadStart={() => setIsProfileImageLoading(true)}
            onLoadEnd={() => setIsProfileImageLoading(false)}
            onError={() => {
              setProfileImageFailed(true);
              setIsProfileImageLoading(false);
            }}
          />
          <Pressable
            style={profileStyles.avatarCameraButton}
            onPress={(event) => {
              event.stopPropagation?.();
              handleProfileImagePress();
            }}
            disabled={isUpdatingProfileImage}
            accessibilityRole="button"
            accessibilityLabel="Update profile photo"
          >
            <Text style={profileStyles.avatarCameraIcon}>📷</Text>
          </Pressable>
        </Pressable>
        <View style={profileStyles.profileSummaryInfo}>
          <Text style={[profileStyles.name, profileStyles.profileSummaryName]}>{riderName}</Text>
          <Text style={profileStyles.role}>🛵 {profile.veh_type || 'Bike'} · {profile.rider_code || 'YCG-RDR-0042'}</Text>
          <View style={profileStyles.statusRow}>
            <View style={[profileStyles.statusChip, profileStyles.onlineChip]}>
              <Text style={profileStyles.onlineText}>• {isOnline ? 'Online' : 'Offline'}</Text>
            </View>
            <View style={[profileStyles.statusChip, profileStyles.ratingChip]}>
              <Text style={profileStyles.ratingText}>★ {rating} Rating</Text>
            </View>
            <View style={profileStyles.statusChip}>
              <Text style={profileStyles.statusText}>{deliveredCount} Deliveries</Text>
            </View>
          </View>
        </View>
        </View>
      <Text style={styles.sectionTitle}>RIDER FEATURES</Text>
      {profileItems.map((item) => (
        <Pressable
          key={item.title}
          style={styles.itemCard}
          onPress={() => item.route && navigation.navigate(item.route)}
        >
          <View style={[styles.itemIcon, item.tone === 'gold' && styles.goldIcon, item.tone === 'green' && styles.greenIcon]}>
            <Text style={[styles.itemIconText, item.tone === 'gold' && styles.goldIconText, item.tone === 'green' && styles.greenIconText]}>{item.icon}</Text>
          </View>
          <View style={styles.itemCopy}>
            <View style={styles.itemTitleRow}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              {item.badge && <Text style={styles.badge}>{item.badge}</Text>}
            </View>
            <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        disabled={isLoggingOut}
        onPress={handleLogout}
        style={[styles.logoutCard, isLoggingOut && styles.logoutCardDisabled]}
      >
        <View style={styles.logoutIcon}>
          <Text style={styles.logoutIconText}>↪</Text>
        </View>
        <Text style={styles.logoutText}>
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </Text>
      </Pressable>
    </ScrollView>

    <Modal
      visible={isLogoutConfirmVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setIsLogoutConfirmVisible(false)}
    >
      <View style={styles.logoutModalBackdrop}>
        <View style={styles.logoutModalCard}>
          <View style={styles.logoutModalIcon}>
            <Text style={styles.logoutModalIconText}>↪</Text>
          </View>
          <Text style={styles.logoutModalTitle}>Logout?</Text>
          <Text style={styles.logoutModalMessage}>Are you sure you want to logout from your rider account?</Text>
          <View style={styles.logoutModalActions}>
            <Pressable
              style={styles.logoutCancelButton}
              onPress={() => setIsLogoutConfirmVisible(false)}
            >
              <Text style={styles.logoutCancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              disabled={isLoggingOut}
              style={[styles.logoutConfirmButton, isLoggingOut && styles.logoutCardDisabled]}
              onPress={confirmLogout}
            >
              <Text style={styles.logoutConfirmText}>{isLoggingOut ? 'Logging out...' : 'Logout'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  </View>
  );
};

export default AllProfileScreen;


