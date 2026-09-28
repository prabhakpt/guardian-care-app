import './global.css';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { NotificationProvider } from '@golden-ages/mobile-common';
import AppNavigator from './src/navigation/AppNavigator';

const API_URL = __DEV__
  ? 'http://192.168.1.65:3001'
  : 'https://your-production-api.com';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NotificationProvider apiUrl={API_URL} userType="user">
          <AppNavigator />
        </NotificationProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
