import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { NavigationContainer } from '@react-navigation/native';
import { useNavigationContainerRef } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import HomeStack from './app/Navigation/HomeStack';
import { AuthProvider } from "./app/contexts/AuthContext"; // adjust path
import {HomeProvider} from './app/contexts/HomeContext'; // adjust path
import DeviceStatusChecker from './app/NetworkGps/DeviceStatusChecker';
// Hide the native splash screen before the React tree renders.
SplashScreen.hideAsync().catch(() => {});
export default function App() {
  const navigationRef = useNavigationContainerRef();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await NavigationBar.setVisibilityAsync('visible');
      } catch (error) {
        console.log('Initialization error:', error);
      }
    };

    initializeApp();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <SafeAreaProvider>
        <AuthProvider>
          <HomeProvider navigationRef={navigationRef}>
            <NavigationContainer ref={navigationRef}>
              <DeviceStatusChecker navigationRef={navigationRef} />
              <HomeStack />
            </NavigationContainer>
          </HomeProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </>
  );
}
//http://192.168.23.135:8082
//npx create-expo-app@latest yogayogcollection --template
//npm i expo-splash-screen
//npm install -g eas-cli
//eas login
//eas whoami
//eas init
//eas build:configure
//npx expo install --check
//npx expo install expo-splash-screen
//npx expo run:android 
//npx depcheck
//npm uninstall package-name
//npx expo-doctor
//eas build -p android --profile preview --clear-cache
//npx expo start
//npx expo run:ios
//npx expo prebuild --clean
//npx expo prebuild
//eas build --platform android --profile prorduction
//eas build --platform android --profile preview
//npx eas build --platform android --profile production
//.\gradlew.bat :app:bundleRelease --stacktrace
//npx expo start -c
// cd android
//.\gradlew signingReport
// Debug SHA-1 for this project's android/app/debug.keystore:
// 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
//npx expo install --check
// npx expo prebuild --clean
// npx expo run:android
//npx eas-cli@latest build --platform android --profile development
//gradlew.bat app:assembleDebug --stacktrace
//adb logcat -v color | findstr /I "Google Maps API key authorization AndroidRuntime"
//adb logcat -c
//npx expo run:android --variant release
//npx eas-cli@latest build --platform android --profile preview
//26156609-8bd6-4c3f-b78b-ab3d840e518b
//"lokeash_agarwal"
//979defe4-3256-4544-ac3e-31e4d40b4fe5
//subhasish_singha
//git init
// git add .
// git commit -m "Initial commit"
// git branch -M main
// git remote add origin YOUR_GITHUB_URL
// git push -u origin main
