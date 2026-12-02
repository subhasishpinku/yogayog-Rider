import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';

import navigationStrings from '../constants/navigationStrings';
import { useHome } from '../contexts/HomeContext';
import imagePath from '../constants/imagePath';
import styles from './styles/styles';
import colors from '../styles/colors';
const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Good night';
};

const DetailSection = ({ title, rows }) => (
  <View style={styles.detailCard}>
    <Text style={styles.detailTitle}>{title}</Text>
    {rows.map(([label, value, tone], index) => (
      <View key={label} style={[styles.detailRow, index === rows.length - 1 && styles.lastDetailRow]}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={[styles.detailValue, tone === 'highlight' && styles.highlightValue, tone === 'warning' && styles.warningValue]}>
          {value}
        </Text>
      </View>
    ))}
  </View>
);

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { fetchRiderProfile, fetchRiderStats, riderProfile, riderStats, uploadRiderDocument } = useHome();
  const [isProfileLoading, setIsProfileLoading] = useState(!riderProfile);
  const [isProfileImageLoading, setIsProfileImageLoading] = useState(false);
  const [profileImageFailed, setProfileImageFailed] = useState(false);
  const [isUpdatingProfileImage, setIsUpdatingProfileImage] = useState(false);
  const logoScale = useRef(new Animated.Value(1)).current;
  const handWave = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setIsProfileLoading(true);
    Promise.all([
      fetchRiderProfile(),
      fetchRiderStats().catch(() => null),
    ])
      .catch(() => {})
      .finally(() => setIsProfileLoading(false));
  }, [fetchRiderProfile, fetchRiderStats]);

  const profile = riderProfile || {};
  const profileImageUrl = profile.profile_picture;

  useEffect(() => {
    setProfileImageFailed(false);
    setIsProfileImageLoading(Boolean(profileImageUrl));
  }, [profileImageUrl]);

  const riderName = profile.name || 'Suresh Kumar';
  const isOnline = Number(riderStats?.online_status) === 1;
  const rating = riderStats?.rating || '4.8';
  const deliveredCount = riderStats?.delivered ?? 312;
  const riderInitials = riderName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const handRotation = handWave.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-18deg', '0deg', '18deg'],
  });

  useEffect(() => {
    const logoAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(logoScale, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    const handAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(handWave, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.timing(handWave, { toValue: -1, duration: 180, useNativeDriver: true }),
        Animated.timing(handWave, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.delay(1200),
      ])
    );

    logoAnimation.start();
    handAnimation.start();
    return () => {
      logoAnimation.stop();
      handAnimation.stop();
    };
  }, [handWave, logoScale]);
  const formattedDob = profile.dob
    ? new Date(`${profile.dob}T00:00:00`).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '15 Mar 1995';
  const accountNumber = profile.ac_numb
    ? `•••• •••• ${String(profile.ac_numb).slice(-4)}`
    : '•••• •••• 4821';
  const personalInformation = [
    ['Full Name', riderName],
    ['Date of Birth', formattedDob],
    ['Gender', 'Not available'],
    ['Address', [profile.address, profile.city].filter(Boolean).join(', ') || 'Not available'],
    ['City / State', [profile.city, profile.state].filter(Boolean).join(', ') || 'Not available'],
    ['PIN Code', profile.pincode || 'Not available'],
  ];
  const contactNumbers = [
    ['Primary Mobile', profile.phone ? `+91 ${profile.phone}` : 'Not available', 'highlight'],
    ['Alternate Mobile', profile.sec_phone || 'Not available'],
    ['Emergency Contact', 'Not available'],
    ['Email', profile.email || 'Not available'],
  ];
  const vehicleDetails = [
    ['Vehicle Type', `🛵 ${profile.veh_type || 'Bike'}`],
    ['Registration No.', profile.veh_number || 'Not available', 'highlight'],
    ['Make / Model', 'Not available'],
    ['Year', profile.created_at ? profile.created_at.slice(0, 4) : 'Not available'],
    ['Insurance Expiry', 'Not available', 'warning'],
  ];
  const bankDetails = [
    ['Account Name', riderName],
    ['Bank Name', 'Not available'],
    ['Account No.', accountNumber],
    ['IFSC Code', profile.ifsc_c || 'Not available'],
    ['Account Type', 'Not available'],
    ['UPI ID', profile.upi || 'Not available', 'highlight'],
  ];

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

    const asset = result.assets[0];
    setIsUpdatingProfileImage(true);

    try {
      await uploadRiderDocument(asset, 'profile_picture');
      await fetchRiderProfile();
      setProfileImageFailed(false);
      Alert.alert('Profile photo updated', 'Your profile photo has been updated successfully.');
    } catch (error) {
      Alert.alert(
        'Profile photo update failed',
        error.response?.data?.message || error.message || 'Unable to update profile photo.'
      );
    } finally {
      setIsUpdatingProfileImage(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" backgroundColor={colors.white} translucent={false} />
       {/* <StatusBar hidden={true} /> */}
        <View style={styles.titleBars}>
        <Pressable style={styles.titleBarBack} onPress={() => navigation.goBack()}>
          <Text style={styles.titleBarBackText}>‹</Text>
        </Pressable>
        <Text style={styles.titleBarText}>Profile</Text>
        <View style={styles.titleBarSpacer} />
      </View>
        {/* <View style={styles.titleBar}>
          <View style={styles.titleBarRing} />
          <View style={styles.titleBarGreetingRow}>
            <Animated.Image
              source={require('../../assets/yogayoglogo1.png')}
              style={[styles.titleBarLogo, { transform: [{ scale: logoScale }] }]}
              resizeMode="contain"
            />
            <Text style={styles.titleBarGreeting}>
              {getTimeBasedGreeting()}{' '}
              <Animated.Text style={{ marginLeft: 5, color: '#FFFFFF', fontSize: 25, transform: [{ rotate: handRotation }] }}>
                ✋︎
              </Animated.Text>
            </Text>
            <Pressable
              style={styles.titleBarWalletButton}
              onPress={() => navigation.navigate(navigationStrings.WITHDRAWEARNINGS)}
            >
              <Text style={styles.titleBarWalletButtonText}>Wallet</Text>
            </Pressable>
            <Pressable
              style={styles.titleBarAvatar}
              onPress={() => navigation.navigate(navigationStrings.ALLPROFILESCREEN)}
            >
              <Text style={styles.titleBarAvatarText}>{riderInitials || 'SK'}</Text>
            </Pressable>
          </View>
        </View> */}
        {isProfileLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#D4AF37" />
          </View>
        ) : riderProfile ? (
          <>
        {/* <View style={{ flex: 1, opacity: isProfileImageLoading ? 0 : 1 }}>
        <View style={styles.header}>
          <View style={styles.headerRing} />
          <View style={styles.profileSummaryRow}>
            <Pressable style={styles.avatar} onPress={handleProfileImagePress} disabled={isUpdatingProfileImage}>
              <Image
                source={profileImageUrl && !profileImageFailed ? { uri: profileImageUrl } : imagePath.demoImage}
                style={styles.avatarImage}
                resizeMode="cover"
                onLoadStart={() => setIsProfileImageLoading(true)}
                onLoadEnd={() => setIsProfileImageLoading(false)}
                onError={() => {
                  setProfileImageFailed(true);
                  setIsProfileImageLoading(false);
                }}
              />
              <Pressable
                style={styles.avatarCameraButton}
                onPress={(event) => {
                  event.stopPropagation?.();
                  handleProfileImagePress();
                }}
                disabled={isUpdatingProfileImage}
                accessibilityRole="button"
                accessibilityLabel="Update profile photo"
              >
                <Text style={styles.avatarCameraIcon}>📷</Text>
              </Pressable>
            </Pressable>
            <View style={styles.profileSummaryInfo}>
              <Text style={[styles.name, styles.profileSummaryName]}>{riderName}</Text>
              <Text style={styles.role}>🛵 {profile.veh_type || 'Bike'} · {profile.rider_code || 'YCG-RDR-0042'}</Text>
              <View style={styles.statusRow}>
                <View style={[styles.statusChip, styles.onlineChip]}>
                  <Text style={styles.onlineText}>• {isOnline ? 'Online' : 'Offline'}</Text>
                </View>
                <View style={[styles.statusChip, styles.ratingChip]}>
                  <Text style={styles.ratingText}>★ {rating} Rating</Text>
                </View>
                <View style={styles.statusChip}>
                  <Text style={styles.statusText}>{deliveredCount} Deliveries</Text>
                </View>
              </View>
            </View>
          </View>
        </View> */}

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
        <DetailSection title="PERSONAL INFORMATION" rows={personalInformation} />
        <DetailSection title="CONTACT NUMBERS" rows={contactNumbers} />
        <DetailSection title="VEHICLE DETAILS" rows={vehicleDetails} />
        <DetailSection title="BANK DETAILS" rows={bankDetails} />

        <Pressable
          style={styles.editButton}
          onPress={() => navigation.navigate(navigationStrings.EDITPROFILESCREEN, { profile })}
        >
          <Text style={styles.editIcon}>✎</Text>
          <Text style={styles.editText}>Edit Profile</Text>
        </Pressable>
      </ScrollView>
        {/* </View> */}
        {/* {isProfileImageLoading ? (
          <View style={{ flex: 1, position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#D4AF37" />
          </View>
        ) : null}
        */}
          </>
        ) : null}
    </View>
  );
};

export default ProfileScreen;

