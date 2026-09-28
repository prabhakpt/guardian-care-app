import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../services/api';
import { getAssignments } from '../../services/locationTracking';

export default function HelperDashboardScreen({ navigation }: any) {
    const { user } = useAuth();
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState({
        totalServices: 0,
        totalEarnings: 0,
        totalReviews: 0,
        averageRating: 5.0,
    });
    const [activeAssignments, setActiveAssignments] = useState(0);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            loadDashboardData();
        }, []),
    );

    const loadDashboardData = async () => {
        try {
            const [statsRes, assignmentsRes] = await Promise.all([
                apiClient.get('/api/helper/stats'),
                getAssignments().catch(() => []),
            ]);
            setStats(statsRes.data);
            setActiveAssignments(Array.isArray(assignmentsRes) ? assignmentsRes.length : 0);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadDashboardData();
    };

    const renderStars = (rating: number) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Text key={i} style={i <= Math.round(rating) ? styles.starFilled : styles.starEmpty}>
                    ★
                </Text>,
            );
        }
        return <View style={styles.starsRow}>{stars}</View>;
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={['#F59E0B', '#FBBF24']} style={styles.header}>
                <View style={styles.headerContent}>
                    <View>
                        <Text style={styles.greeting}>Hello, {user?.name || 'Caregiver'}!</Text>
                        <Text style={styles.subtitle}>Welcome to your dashboard</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.profileButton}
                        onPress={() => navigation.navigate('Profile')}
                    >
                        <Text style={styles.profileButtonText}>
                            {(user?.name || 'C').charAt(0).toUpperCase()}
                        </Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.ratingBadge}>
                    {renderStars(stats.averageRating)}
                    <Text style={styles.ratingText}>{stats.averageRating.toFixed(1)} Rating</Text>
                </View>
            </LinearGradient>

            <ScrollView
                style={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F59E0B']} />}
            >
                {activeAssignments > 0 && (
                    <TouchableOpacity
                        style={styles.activeAssignmentBanner}
                        onPress={() => navigation.navigate('AssignmentsList')}
                    >
                        <View style={styles.bannerContent}>
                            <Text style={styles.bannerIcon}>🚗</Text>
                            <View>
                                <Text style={styles.bannerTitle}>
                                    {activeAssignments} Active Assignment{activeAssignments > 1 ? 's' : ''}
                                </Text>
                                <Text style={styles.bannerSubtitle}>Tap to view and manage</Text>
                            </View>
                        </View>
                        <Text style={styles.bannerArrow}>→</Text>
                    </TouchableOpacity>
                )}

                <View style={styles.statsContainer}>
                    <TouchableOpacity
                        style={styles.statCard}
                        onPress={() => navigation.navigate('ServiceHistory')}
                    >
                        <Text style={styles.statIcon}>📋</Text>
                        <Text style={styles.statValue}>{stats.totalServices}</Text>
                        <Text style={styles.statTitle}>Services</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.statCard} onPress={() => navigation.navigate('Earnings')}>
                        <Text style={styles.statIcon}>💰</Text>
                        <Text style={styles.statValue}>₹{Math.round(stats.totalEarnings / 100).toLocaleString()}</Text>
                        <Text style={styles.statTitle}>Earnings</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.statCard} onPress={() => navigation.navigate('Reviews')}>
                        <Text style={styles.statIcon}>⭐</Text>
                        <Text style={styles.statValue}>{stats.totalReviews}</Text>
                        <Text style={styles.statTitle}>Reviews</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('AssignmentsList')}
                    >
                        <View style={[styles.actionIconBg, { backgroundColor: '#DBEAFE' }]}>
                            <Text style={styles.actionIcon}>📋</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>My Assignments</Text>
                            <Text style={styles.actionDescription}>View and manage your active assignments</Text>
                        </View>
                        <Text style={styles.actionArrow}>›</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('ServiceHistory')}
                    >
                        <View style={[styles.actionIconBg, { backgroundColor: '#D1FAE5' }]}>
                            <Text style={styles.actionIcon}>📜</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>Service History</Text>
                            <Text style={styles.actionDescription}>View your completed services</Text>
                        </View>
                        <Text style={styles.actionArrow}>›</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Earnings')}>
                        <View style={[styles.actionIconBg, { backgroundColor: '#FEF3C7' }]}>
                            <Text style={styles.actionIcon}>💰</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>Earnings</Text>
                            <Text style={styles.actionDescription}>Track your earnings and payments</Text>
                        </View>
                        <Text style={styles.actionArrow}>›</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Reviews')}>
                        <View style={[styles.actionIconBg, { backgroundColor: '#FEE2E2' }]}>
                            <Text style={styles.actionIcon}>⭐</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>My Reviews</Text>
                            <Text style={styles.actionDescription}>See feedback from users</Text>
                        </View>
                        <Text style={styles.actionArrow}>›</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Profile')}>
                        <View style={[styles.actionIconBg, { backgroundColor: '#E0E7FF' }]}>
                            <Text style={styles.actionIcon}>👤</Text>
                        </View>
                        <View style={styles.actionContent}>
                            <Text style={styles.actionTitle}>My Profile</Text>
                            <Text style={styles.actionDescription}>Update your profile and settings</Text>
                        </View>
                        <Text style={styles.actionArrow}>›</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.bottomPadding} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        padding: 20,
        paddingTop: 10,
        paddingBottom: 24,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    greeting: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 15,
        color: '#FEF3C7',
    },
    profileButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileButtonText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#F59E0B',
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    starsRow: {
        flexDirection: 'row',
        marginRight: 8,
    },
    starFilled: {
        fontSize: 14,
        color: '#fff',
    },
    starEmpty: {
        fontSize: 14,
        color: '#FCD34D',
    },
    ratingText: {
        fontSize: 13,
        color: '#fff',
        fontWeight: '500',
    },
    content: {
        flex: 1,
    },
    activeAssignmentBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#10B981',
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 12,
        padding: 16,
    },
    bannerContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bannerIcon: {
        fontSize: 28,
        marginRight: 12,
    },
    bannerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    bannerSubtitle: {
        fontSize: 13,
        color: '#D1FAE5',
        marginTop: 2,
    },
    bannerArrow: {
        fontSize: 24,
        color: '#fff',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        gap: 10,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statIcon: {
        fontSize: 28,
        marginBottom: 6,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#F59E0B',
        marginBottom: 2,
    },
    statTitle: {
        fontSize: 11,
        color: '#6B7280',
        textAlign: 'center',
    },
    section: {
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 12,
    },
    actionCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    actionIconBg: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    actionIcon: {
        fontSize: 24,
    },
    actionContent: {
        flex: 1,
    },
    actionTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 2,
    },
    actionDescription: {
        fontSize: 13,
        color: '#6B7280',
    },
    actionArrow: {
        fontSize: 24,
        color: '#D1D5DB',
        fontWeight: '300',
    },
    bottomPadding: {
        height: 30,
    },
});
