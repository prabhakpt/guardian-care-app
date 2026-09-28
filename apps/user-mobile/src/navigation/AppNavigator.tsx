import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

// Auth Screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import UserLoginScreen from '../screens/auth/UserLoginScreen';
import UserRegisterScreen from '../screens/auth/UserRegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Public Screens
import HomeScreen from '../screens/public/HomeScreen';

// User Screens
import UserDashboardScreen from '../screens/user/DashboardScreen';
import UserServicesScreen from '../screens/user/ServiceBookingScreen';
import UserServiceRequestScreen from '../screens/user/ServiceRequestsScreen';
import UserSettingsScreen from '../screens/user/ProfileScreen';
import HelperTrackingScreen from '../screens/user/HelperTrackingScreen';
import NotificationsScreen from '../screens/user/NotificationsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#8B5CF6' }}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#8B5CF6',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {!user ? (
          // Auth Stack - Only User Login/Register
          <>
            <Stack.Screen
              name="Welcome"
              component={WelcomeScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'Explore Golden Ages' }}
            />
            <Stack.Screen
              name="UserLogin"
              component={UserLoginScreen}
              options={{ title: 'Login' }}
            />
            <Stack.Screen
              name="UserRegister"
              component={UserRegisterScreen}
              options={{ title: 'Create Account' }}
            />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{ title: 'Forgot Password' }}
            />
          </>
        ) : (
          // User Dashboard Stack - Only User Screens
          <>
            <Stack.Screen
              name="Dashboard"
              component={UserDashboardScreen}
              options={{ title: 'My Dashboard' }}
            />
            <Stack.Screen
              name="ServiceBooking"
              component={UserServicesScreen}
              options={{ title: 'Book Services' }}
            />
            <Stack.Screen
              name="ServiceRequests"
              component={UserServiceRequestScreen}
              options={{ title: 'Service Request' }}
            />
            <Stack.Screen
              name="Profile"
              component={UserSettingsScreen}
              options={{ title: 'Settings' }}
            />
            <Stack.Screen
              name="HelperTracking"
              component={HelperTrackingScreen}
              options={{ title: 'Track Helper' }}
            />
            <Stack.Screen
              name="Notifications"
              component={NotificationsScreen}
              options={{ title: 'Notifications' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
