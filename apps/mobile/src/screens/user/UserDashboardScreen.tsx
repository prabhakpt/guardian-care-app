import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../services/api';

export default function UserDashboardScreen({ navigation }: any) {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({
        activeRequests: 0,
        completedRequests: 0,
        pendingRequests: 0,
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const response = await apiClient.get('/api/user/dashboard');
            setStats(response.data.stats || stats);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadDashboardData();
    };

    const handleLogout = async () => {
        await logout();
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8B5CF6" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Welcome back,</Text>
                        <Text style={styles.userName}>{user?.name || 'User'}</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.statsContainer}>
                    <StatCard
                        title="Active Requests"
                        value={stats.activeRequests}
                        color="#3B82F6"
                        icon="🔄"
                    />
                    <StatCard
                        title="Completed"
                        value={stats.completedRequests}
                        color="#10B981"
                        icon="✅"
                    />
                    <StatCard
                        title="Pending"
                        value={stats.pendingRequests}
                        color="#F59E0B"
                        icon="⏳"
                    />
                </View>

                <View style={styles.actionsContainer}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('UserServices')}
                    >
                        <View style={styles.actionIcon}>
                            <Text style={styles.actionIconText}>📋</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>Book a Service</Text>
                            <Text style={styles.actionDescription}>
                                Request on-demand or pre-book services
                            </Text>
                        </View>
                        <Text style={styles.actionArrow}>→</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('UserServiceRequest')}
                    >
                        <View style={styles.actionIcon}>
                            <Text style={styles.actionIconText}>📝</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>My Service Requests</Text>
                            <Text style={styles.actionDescription}>
                                View and track your service requests
                            </Text>
                        </View>
                        <Text style={styles.actionArrow}>→</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('UserSettings')}
                    >
                        <View style={styles.actionIcon}>
                            <Text style={styles.actionIconText}>⚙️</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>Settings</Text>
                            <Text style={styles.actionDescription}>
                                Manage your account and preferences
                            </Text>
                        </View>
                        <Text style={styles.actionArrow}>→</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.emergencyContainer}>
                    <Text style={styles.emergencyTitle}>Need Emergency Help?</Text>
                    <TouchableOpacity style={styles.emergencyButton}>
                        <Text style={styles.emergencyButtonText}>🚨 Emergency Support</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function StatCard({ title, value, color, icon }: any) {
    return (
        <View style={[styles.statCard, { borderLeftColor: color }]}>
            <Text style={styles.statIcon}>{icon}</Text>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    greeting: {
        fontSize: 16,
        color: '#6B7280',
    },
    userName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    logoutButton: {
        backgroundColor: '#EF4444',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    logoutText: {
        color: '#fff',
        fontWeight: '600',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        marginHorizontal: 5,
        borderLeftWidth: 4,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statIcon: {
        fontSize: 24,
        marginBottom: 8,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 4,
    },
    statTitle: {
        fontSize: 12,
        color: '#6B7280',
        textAlign: 'center',
    },
    actionsContainer: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 15,
    },
    actionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    actionIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    actionIconText: {
        fontSize: 24,
    },
    actionContent: {
        flex: 1,
    },
    actionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    actionDescription: {
        fontSize: 14,
        color: '#6B7280',
    },
    actionArrow: {
        fontSize: 20,
        color: '#9CA3AF',
    },
    emergencyContainer: {
        backgroundColor: '#FEE2E2',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
    },
    emergencyTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#991B1B',
        marginBottom: 12,
    },
    emergencyButton: {
        backgroundColor: '#DC2626',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    emergencyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
