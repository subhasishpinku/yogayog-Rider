import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import styles from './styles/styles';

import EarningsScreen from '../EarningsScreen/EarningsScreen';
import HomeScreen from '../HomeScreen/HomeScreen';
import ActiveList from '../ActiveScreen/ActiveList';
import EarningsScreenTab from '../EarningsScreen/EarningsScreenTab';
import NonDeliveryReportBottom from '../NonDeliveryReport/NonDeliveryReportBottom';
import CODHandover from '../CODHandover/CODHandover';
import { useHome } from '../contexts/HomeContext';

const DashboardScreen = ({ route }) => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('home');
  const [activeListFilter, setActiveListFilter] = useState('all');
  const { fetchRiderProfile, riderProfile } = useHome();
  const iconScale = useRef(new Animated.Value(1)).current;
  const iconTranslateY = useRef(new Animated.Value(0)).current;
  const navigateToTab = (tab, filter = 'all') => {
    if (tab === 'active') setActiveListFilter(filter);
    setActiveTab(tab);
  };
  useEffect(() => {
    if (route?.params?.activeTab) setActiveTab(route.params.activeTab);
  }, [route?.params?.activeTab]);
  useEffect(() => {
    fetchRiderProfile().catch((error) => {
      console.log('[DashboardScreen] profile load error:', error.message);
    });
  }, [fetchRiderProfile]);
  const screens = { home: <HomeScreen navigation={navigation} onNavigateToTab={navigateToTab} profile={riderProfile} />, active: <ActiveList initialStatus={activeListFilter} />, earnings: <EarningsScreen />, nonDelivery: <NonDeliveryReportBottom />, codHandover: <CODHandover /> };
  const tabs = [['home', '🏠', 'Home'], ['active', '📦', 'Active'], ['earnings', '💰', 'Earnings'], ['nonDelivery', '⚠️', 'Non-Delivery'], ['codHandover', '💵', 'COD Handover']];

  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        if (activeTab !== 'home') {
          setActiveTab('home');
          return true;
        }

        return false;
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      return () => subscription.remove();
    }, [activeTab]),
  );

  useEffect(() => {
    const iconAnimation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(iconScale, {
            toValue: 1.15,
            duration: 450,
            useNativeDriver: true,
          }),
          Animated.timing(iconTranslateY, {
            toValue: -3,
            duration: 450,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(iconScale, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
          Animated.timing(iconTranslateY, {
            toValue: 0,
            duration: 450,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    iconAnimation.start();
    return () => iconAnimation.stop();
  }, [iconScale, iconTranslateY]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {screens[activeTab]}
      <View style={styles.bottomTabs}>
        {tabs.map(([key, icon, label]) => (
          <Pressable key={key} style={styles.tab} onPress={() => setActiveTab(key)}>
            <Animated.Text
              style={[
                styles.tabIcon,
                key === activeTab && {
                  transform: [{ translateY: iconTranslateY }, { scale: iconScale }],
                },
              ]}
            >
              {icon}
            </Animated.Text>
            <Text style={key === activeTab ? styles.activeTab : styles.tabLabel}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};
export default DashboardScreen;



