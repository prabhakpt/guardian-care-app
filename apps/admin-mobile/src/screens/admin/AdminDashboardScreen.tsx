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

export default function AdminDashboardScreen({ navigation }: any) {
    const { logout } = useAuth();
    const [stats, setStats] = useState({
        totalUsers: 0,
        pendingUsers: 0,
        activeUsers: 0,
        totalProviders: 0,
        totalServices: 0,
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const response = await apiClient.get('/api/admin/dashboard');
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
                <ActivityIndicator size="large" color="#DC2626" />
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
                        <Text style={styles.greeting}>Admin Dashboard</Text>
                        <Text style={styles.subtitle}>Golden Ages Management</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.statsGrid}>
                    <StatCard
                        title="Total Users"
                        value={stats.totalUsers}
                        color="#3B82F6"
                        icon="👥"
                        onPress={() => navigation.navigate('AdminUserManagement', { filter: 'all' })}
                    />
                    <StatCard
                        title="Pending"
                        value={stats.pendingUsers}
                        color="#F59E0B"
                        icon="⏳"
                        onPress={() => navigation.navigate('AdminUserManagement', { filter: 'pending' })}
                    />
                    <StatCard
                        title="Active Users"
                        value={stats.activeUsers}
                        color="#10B981"
                        icon="✅"
                        onPress={() => navigation.navigate('AdminUserManagement', { filter: 'active' })}
                    />
                    <StatCard
                        title="Providers"
                        value={stats.totalProviders}
                        color="#8B5CF6"
                        icon="🏢"
                        onPress={() => navigation.navigate('AdminUserManagement', { filter: 'all' })} // Temporarily routing to users, or could be an alert
                    />
                    <StatCard
                        title="Services"
                        value={stats.totalServices}
                        color="#EC4899"
                        icon="📋"
                        onPress={() => navigation.navigate('AdminServices')}
                    />
                </View>

                <View style={styles.actionsContainer}>
                    <Text style={styles.sectionTitle}>Management</Text>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('AdminUserManagement')}
                    >
                        <View style={styles.actionIcon}>
                            <Text style={styles.actionIconText}>👥</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>User Management</Text>
                            <Text style={styles.actionDescription}>
                                Approve, reject, and manage users
                            </Text>
                        </View>
                        <View style={styles.pendingBadge}>
                            <Text style={styles.pendingText}>{stats.pendingUsers}</Text>
                        </View>
                        <Text style={styles.actionArrow}>→</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('AdminServices')}
                    >
                        <View style={styles.actionIcon}>
                            <Text style={styles.actionIconText}>📋</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>Services Management</Text>
                            <Text style={styles.actionDescription}>
                                Manage available services
                            </Text>
                        </View>
                        <Text style={styles.actionArrow}>→</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.alertContainer}>
                    <Text style={styles.alertTitle}>⚠️ Admin Notice</Text>
                    <Text style={styles.alertText}>
                        You have {stats.pendingUsers} pending user approval{stats.pendingUsers !== 1 ? 's' : ''}.
                        Please review and take action.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function StatCard({ title, value, color, icon, onPress }: any) {
    return (
        <TouchableOpacity
            style={[styles.statCard, { borderLeftColor: color }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <Text style={styles.statIcon}>{icon}</Text>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
        </TouchableOpacity>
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
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    subtitle: {
        fontSize: 16,
        color: '#6B7280',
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
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    statCard: {
        width: '48%',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 15,
        marginBottom: 12,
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
        backgroundColor: '#FEE2E2',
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
    pendingBadge: {
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: 10,
    },
    pendingText: {
        color: '#92400E',
        fontSize: 14,
        fontWeight: 'bold',
    },
    actionArrow: {
        fontSize: 20,
        color: '#9CA3AF',
    },
    alertContainer: {
        backgroundColor: '#FEF3C7',
        borderRadius: 12,
        padding: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#F59E0B',
    },
    alertTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#92400E',
        marginBottom: 8,
    },
    alertText: {
        fontSize: 14,
        color: '#78350F',
        lineHeight: 20,
    },
});
