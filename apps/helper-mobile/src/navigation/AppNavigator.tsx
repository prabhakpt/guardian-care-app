import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

// Auth Screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import HelperLoginScreen from '../screens/auth/HelperLoginScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Helper Screens
import HelperDashboardScreen from '../screens/helper/HelperDashboardScreen';
import AssignmentsListScreen from '../screens/helper/AssignmentsListScreen';
import ActiveAssignmentScreen from '../screens/helper/ActiveAssignmentScreen';
import ReviewsScreen from '../screens/helper/ReviewsScreen';
import ProfileScreen from '../screens/helper/ProfileScreen';
import ServiceHistoryScreen from '../screens/helper/ServiceHistoryScreen';
import EarningsScreen from '../screens/helper/EarningsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F59E0B' }}>
                <ActivityIndicator size="large" color="#ffffff" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: {
                        backgroundColor: '#F59E0B',
                    },
                    headerTintColor: '#fff',
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                }}
            >
                {!user ? (
                    <>
                        <Stack.Screen
                            name="Welcome"
                            component={WelcomeScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="HelperLogin"
                            component={HelperLoginScreen}
                            options={{ title: 'Caregiver Login' }}
                        />
                        <Stack.Screen
                            name="ForgotPassword"
                            component={ForgotPasswordScreen}
                            options={{ title: 'Forgot Password' }}
                        />
                    </>
                ) : (
                    <>
                        <Stack.Screen
                            name="HelperDashboard"
                            component={HelperDashboardScreen}
                            options={{ title: 'Dashboard', headerShown: false }}
                        />
                        <Stack.Screen
                            name="AssignmentsList"
                            component={AssignmentsListScreen}
                            options={{ title: 'My Assignments' }}
                        />
                        <Stack.Screen
                            name="ActiveAssignment"
                            component={ActiveAssignmentScreen}
                            options={{ title: 'Assignment Details' }}
                        />
                        <Stack.Screen
                            name="Reviews"
                            component={ReviewsScreen}
                            options={{ title: 'My Reviews' }}
                        />
                        <Stack.Screen
                            name="Profile"
                            component={ProfileScreen}
                            options={{ title: 'My Profile' }}
                        />
                        <Stack.Screen
                            name="ServiceHistory"
                            component={ServiceHistoryScreen}
                            options={{ title: 'Service History' }}
                        />
                        <Stack.Screen
                            name="Earnings"
                            component={EarningsScreen}
                            options={{ title: 'My Earnings' }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
