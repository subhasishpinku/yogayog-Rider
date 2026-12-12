import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StatusBar, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import navigationStrings from '../constants/navigationStrings';
import colors from './styles/colors';
import { useAuth } from '../contexts/AuthContext';
const riderImage = require('../image/bike4.gif');
const collectionImage = require('../image/collection_icon.gif');

const ChooseModeScreen = ({ navigation }) => {
  const { fetchLoginGreeting } = useAuth();
  const [loadingRole, setLoadingRole] = useState(null);

  const openLogin = async (role) => {
    setLoadingRole(role);
    try {
      const response = await fetchLoginGreeting(role);
      navigation.navigate(navigationStrings.LOGINSCREEN, {
        role,
        greeting: response.greeting,
      });
    } catch (error) {
      console.log('[ChooseModeScreen] login-greetings error:', error);
      navigation.navigate(navigationStrings.LOGINSCREEN, {
        role,
        greeting: role === 'agent' ? 'Welcome, Agent' : 'Welcome, Rider',
      });
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.goldDeep} />

      <View style={styles.header}>
        <Image
          source={require('../image/yogayoglogo2.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Yogayog logo"
        />
        <Text style={styles.title}>Choose your mode</Text>
        <Text style={styles.subtitle}>Select how you want to continue</Text>
      </View>

      <View style={styles.options}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Login as Rider"
          style={({ pressed }) => [styles.optionCard, pressed && styles.optionCardPressed]}
          onPress={() => openLogin('rider')}
          disabled={Boolean(loadingRole)}>
          <View style={[styles.imageFrame, styles.riderFrame]}>
            <Image source={riderImage} style={styles.optionImage} resizeMode="contain" />
          </View>
          <View style={styles.optionCopy}>
            <Text style={styles.optionTitle}>Login As Rider</Text>
            <Text style={styles.optionDescription}>Deliver orders and manage your rider account</Text>
          </View>
          {loadingRole === 'rider' ? <ActivityIndicator color="#7656A6" /> : <Text style={styles.arrow}>›</Text>}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Collection"
          style={({ pressed }) => [styles.optionCard, pressed && styles.optionCardPressed]}
          onPress={() => openLogin('agent')}
          disabled={Boolean(loadingRole)}
        >
          <View style={[styles.imageFrame, styles.collectionFrame]}>
            <Image source={collectionImage} style={styles.optionImage} resizeMode="contain" />
          </View>
          <View style={styles.optionCopy}>
            <Text style={styles.optionTitle}>Collection Center</Text>
            <Text style={styles.optionDescription}>Collect cash and update delivery payments</Text>
          </View>
          {loadingRole === 'agent' ? <ActivityIndicator color="#7656A6" /> : <Text style={styles.arrow}>›</Text>}
        </Pressable>
      </View>

      <Text style={styles.footer}>Yogayog Courier Partner</Text>
    </SafeAreaView>
  );
};

const styles = {
  screen: { flex: 1, paddingHorizontal: 22, backgroundColor: colors.goldDeep },
  header: { alignItems: 'center', paddingTop: 38, paddingBottom: 30 },
  logo: { width: 190, height: 62, marginBottom: 24 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '900', textAlign: 'center' },
  subtitle: { marginTop: 8, color: '#FFFFFF', fontSize: 14, textAlign: 'center' },
  options: { gap: 16 },
  optionCard: { minHeight: 132, flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 22, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E3F0', elevation: 5, shadowColor: '#30234A', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.12, shadowRadius: 9 },
  optionCardPressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
  imageFrame: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center', borderRadius: 18, overflow: 'hidden' },
  riderFrame: { backgroundColor: '#FFF4D0' },
  collectionFrame: { backgroundColor: '#E7F0FF' },
  optionImage: { width: 82, height: 82 },
  optionCopy: { flex: 1, paddingHorizontal: 14 },
  optionTitle: { color: '#15131B', fontSize: 18, fontWeight: '900' },
  optionDescription: { marginTop: 7, color: '#817D88', fontSize: 12, lineHeight: 18 },
  arrow: { color: '#7656A6', fontSize: 32, fontWeight: '300' },
  footer: { marginTop: 'auto', paddingBottom: 24, color: '#FFFFFF', fontSize: 12, textAlign: 'center' },
};

export default ChooseModeScreen;
