import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

// Auth Screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import ProviderLoginScreen from '../screens/auth/ProviderLoginScreen';
import ProviderRegisterScreen from '../screens/auth/ProviderRegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Provider Screens
import ProviderDashboardScreen from '../screens/provider/ProviderDashboardScreen';
import ServicePersonsScreen from '../screens/provider/ServicePersonsScreen';
import AddServicePersonScreen from '../screens/provider/AddServicePersonScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#059669' }}>
                <ActivityIndicator size="large" color="#ffffff" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: {
                        backgroundColor: '#059669',
                    },
                    headerTintColor: '#fff',
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                }}
            >
                {!user ? (
                    // Auth Stack - Only Provider Login/Register
                    <>
                        <Stack.Screen
                            name="Welcome"
                            component={WelcomeScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="ProviderLogin"
                            component={ProviderLoginScreen}
                            options={{ title: 'Provider Login' }}
                        />
                        <Stack.Screen
                            name="ProviderRegister"
                            component={ProviderRegisterScreen}
                            options={{ title: 'Provider Registration' }}
                        />
                        <Stack.Screen
                            name="ForgotPassword"
                            component={ForgotPasswordScreen}
                            options={{ title: 'Forgot Password' }}
                        />
                    </>
                ) : (
                    // Provider Dashboard Stack - Only Provider Screens
                    <>
                        <Stack.Screen
                            name="ProviderDashboard"
                            component={ProviderDashboardScreen}
                            options={{ title: 'Provider Dashboard' }}
                        />
                        <Stack.Screen
                            name="ServicePersons"
                            component={ServicePersonsScreen}
                            options={{ title: 'Service Persons' }}
                        />
                        <Stack.Screen
                            name="AddServicePerson"
                            component={AddServicePersonScreen}
                            options={{ title: 'Add Service Person' }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
