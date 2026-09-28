import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';

// Auth Screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import UserLoginScreen from '../screens/auth/UserLoginScreen';
import UserRegisterScreen from '../screens/auth/UserRegisterScreen';
import AdminLoginScreen from '../screens/auth/AdminLoginScreen';
import ProviderLoginScreen from '../screens/auth/ProviderLoginScreen';
import ProviderRegisterScreen from '../screens/auth/ProviderRegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// User Screens
import UserDashboardScreen from '../screens/user/UserDashboardScreen';
import UserServicesScreen from '../screens/user/UserServicesScreen';
import UserServiceRequestScreen from '../screens/user/UserServiceRequestScreen';
import UserSettingsScreen from '../screens/user/UserSettingsScreen';

// Provider Screens
import ProviderDashboardScreen from '../screens/provider/ProviderDashboardScreen';
import ServicePersonsScreen from '../screens/provider/ServicePersonsScreen';
import AddServicePersonScreen from '../screens/provider/AddServicePersonScreen';

// Admin Screens
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminUserManagementScreen from '../screens/admin/AdminUserManagementScreen';
import AdminServicesScreen from '../screens/admin/AdminServicesScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { user, loading } = useAuth();

    if (loading) {
        return null; // Or a loading screen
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
                    // Auth Stack
                    <>
                        <Stack.Screen
                            name="Welcome"
                            component={WelcomeScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="UserLogin"
                            component={UserLoginScreen}
                            options={{ title: 'User Login' }}
                        />
                        <Stack.Screen
                            name="UserRegister"
                            component={UserRegisterScreen}
                            options={{ title: 'User Registration' }}
                        />
                        <Stack.Screen
                            name="AdminLogin"
                            component={AdminLoginScreen}
                            options={{ title: 'Admin Login' }}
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
                ) : user.role === 'admin' ? (
                    // Admin Stack
                    <>
                        <Stack.Screen
                            name="AdminDashboard"
                            component={AdminDashboardScreen}
                            options={{ title: 'Admin Dashboard' }}
                        />
                        <Stack.Screen
                            name="AdminUserManagement"
                            component={AdminUserManagementScreen}
                            options={{ title: 'User Management' }}
                        />
                        <Stack.Screen
                            name="AdminServices"
                            component={AdminServicesScreen}
                            options={{ title: 'Services Management' }}
                        />
                    </>
                ) : user.role === 'provider' ? (
                    // Provider Stack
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
                ) : (
                    // User Stack
                    <>
                        <Stack.Screen
                            name="UserDashboard"
                            component={UserDashboardScreen}
                            options={{ title: 'My Dashboard' }}
                        />
                        <Stack.Screen
                            name="UserServices"
                            component={UserServicesScreen}
                            options={{ title: 'Book Services' }}
                        />
                        <Stack.Screen
                            name="UserServiceRequest"
                            component={UserServiceRequestScreen}
                            options={{ title: 'Service Request' }}
                        />
                        <Stack.Screen
                            name="UserSettings"
                            component={UserSettingsScreen}
                            options={{ title: 'Settings' }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
