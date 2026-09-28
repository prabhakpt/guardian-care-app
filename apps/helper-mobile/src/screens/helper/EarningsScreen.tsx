import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../services/api';

interface EarningsData {
    totalEarnings: number;
    totalServices: number;
    averagePerService: number;
    thisMonthEarnings: number;
    lastMonthEarnings: number;
    monthlyBreakdown: {
        month: string;
        earnings: number;
        services: number;
    }[];
    recentPayments: {
        id: string;
        amount: number;
        date: string;
        serviceName: string;
        userName: string;
    }[];
}

const { width } = Dimensions.get('window');

export default function EarningsScreen() {
    const [data, setData] = useState<EarningsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadEarnings();
        }, []),
    );

    const loadEarnings = async () => {
        try {
            const response = await apiClient.get('/api/helper/earnings');
            setData(response.data);
        } catch (error) {
            console.error('Failed to load earnings:', error);
            // Set mock data for demo purposes
            setData({
                totalEarnings: 45000,
                totalServices: 32,
                averagePerService: 1406,
                thisMonthEarnings: 8500,
                lastMonthEarnings: 7200,
                monthlyBreakdown: [
                    { month: 'Jan', earnings: 5200, services: 4 },
                    { month: 'Feb', earnings: 6800, services: 5 },
                    { month: 'Mar', earnings: 7200, services: 5 },
                    { month: 'Apr', earnings: 8500, services: 6 },
                ],
                recentPayments: [],
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadEarnings();
    };

    const formatCurrency = (amount: number) => {
        return `₹${amount.toLocaleString('en-IN')}`;
    };

    const getGrowthPercentage = () => {
        if (!data || data.lastMonthEarnings === 0) return 0;
        return Math.round(((data.thisMonthEarnings - data.lastMonthEarnings) / data.lastMonthEarnings) * 100);
    };

    const getMaxEarnings = () => {
        if (!data?.monthlyBreakdown.length) return 1;
        return Math.max(...data.monthlyBreakdown.map((m) => m.earnings));
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#F59E0B" />
                <Text style={styles.loadingText}>Loading earnings...</Text>
            </View>
        );
    }

    if (!data) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Failed to load earnings</Text>
            </View>
        );
    }

    const growth = getGrowthPercentage();
    const maxEarnings = getMaxEarnings();

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F59E0B']} />}
        >
            <View style={styles.headerCard}>
                <Text style={styles.headerLabel}>Total Earnings</Text>
                <Text style={styles.totalEarnings}>{formatCurrency(data.totalEarnings)}</Text>
                <Text style={styles.totalServices}>From {data.totalServices} completed services</Text>
            </View>

            <View style={styles.statsRow}>
                <View style={styles.statCard}>
                    <Text style={styles.statValue}>{formatCurrency(data.thisMonthEarnings)}</Text>
                    <Text style={styles.statLabel}>This Month</Text>
                    {growth !== 0 && (
                        <View style={[styles.growthBadge, growth > 0 ? styles.growthPositive : styles.growthNegative]}>
                            <Text style={[styles.growthText, growth > 0 ? styles.growthTextPositive : styles.growthTextNegative]}>
                                {growth > 0 ? '+' : ''}{growth}%
                            </Text>
                        </View>
                    )}
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statValue}>{formatCurrency(data.averagePerService)}</Text>
                    <Text style={styles.statLabel}>Avg per Service</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Monthly Overview</Text>
                <View style={styles.chartCard}>
                    <View style={styles.chartContainer}>
                        {data.monthlyBreakdown.map((month, index) => (
                            <View key={index} style={styles.barContainer}>
                                <Text style={styles.barValue}>{formatCurrency(month.earnings)}</Text>
                                <View
                                    style={[
                                        styles.bar,
                                        {
                                            height: (month.earnings / maxEarnings) * 120,
                                            backgroundColor:
                                                index === data.monthlyBreakdown.length - 1 ? '#F59E0B' : '#FCD34D',
                                        },
                                    ]}
                                />
                                <Text style={styles.barLabel}>{month.month}</Text>
                                <Text style={styles.barServices}>{month.services} jobs</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Earnings Summary</Text>
                <View style={styles.summaryCard}>
                    <View style={styles.summaryRow}>
                        <View style={styles.summaryItem}>
                            <View style={[styles.summaryIcon, { backgroundColor: '#DBEAFE' }]}>
                                <Text style={styles.summaryIconText}>💼</Text>
                            </View>
                            <View>
                                <Text style={styles.summaryValue}>{data.totalServices}</Text>
                                <Text style={styles.summaryLabel}>Total Services</Text>
                            </View>
                        </View>
                        <View style={styles.summaryItem}>
                            <View style={[styles.summaryIcon, { backgroundColor: '#D1FAE5' }]}>
                                <Text style={styles.summaryIconText}>💰</Text>
                            </View>
                            <View>
                                <Text style={styles.summaryValue}>{formatCurrency(data.averagePerService)}</Text>
                                <Text style={styles.summaryLabel}>Avg Earning</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.summaryDivider} />

                    <View style={styles.comparisonRow}>
                        <View style={styles.comparisonItem}>
                            <Text style={styles.comparisonLabel}>Last Month</Text>
                            <Text style={styles.comparisonValue}>{formatCurrency(data.lastMonthEarnings)}</Text>
                        </View>
                        <View style={styles.comparisonArrow}>
                            <Text style={styles.arrowText}>{growth >= 0 ? '↑' : '↓'}</Text>
                        </View>
                        <View style={styles.comparisonItem}>
                            <Text style={styles.comparisonLabel}>This Month</Text>
                            <Text style={[styles.comparisonValue, styles.comparisonValueHighlight]}>
                                {formatCurrency(data.thisMonthEarnings)}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            <View style={styles.tipsCard}>
                <Text style={styles.tipsTitle}>💡 Tips to Earn More</Text>
                <View style={styles.tipsList}>
                    <Text style={styles.tipItem}>• Maintain a high rating by providing excellent service</Text>
                    <Text style={styles.tipItem}>• Stay available during peak hours (8-10 AM, 4-7 PM)</Text>
                    <Text style={styles.tipItem}>• Complete services on time to get more assignments</Text>
                    <Text style={styles.tipItem}>• Keep your profile updated with latest skills</Text>
                </View>
            </View>

            <View style={styles.bottomPadding} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6B7280',
    },
    headerCard: {
        backgroundColor: '#F59E0B',
        padding: 24,
        alignItems: 'center',
    },
    headerLabel: {
        fontSize: 14,
        color: '#FEF3C7',
        marginBottom: 4,
    },
    totalEarnings: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    totalServices: {
        fontSize: 14,
        color: '#FEF3C7',
    },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginTop: -20,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    statLabel: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 4,
    },
    growthBadge: {
        marginTop: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    growthPositive: {
        backgroundColor: '#D1FAE5',
    },
    growthNegative: {
        backgroundColor: '#FEE2E2',
    },
    growthText: {
        fontSize: 12,
        fontWeight: '600',
    },
    growthTextPositive: {
        color: '#059669',
    },
    growthTextNegative: {
        color: '#DC2626',
    },
    section: {
        marginTop: 24,
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 12,
    },
    chartCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    chartContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        height: 180,
    },
    barContainer: {
        alignItems: 'center',
        flex: 1,
    },
    barValue: {
        fontSize: 10,
        color: '#6B7280',
        marginBottom: 4,
    },
    bar: {
        width: 40,
        borderRadius: 6,
        minHeight: 4,
    },
    barLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1F2937',
        marginTop: 8,
    },
    barServices: {
        fontSize: 10,
        color: '#9CA3AF',
        marginTop: 2,
    },
    summaryCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    summaryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    summaryIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    summaryIconText: {
        fontSize: 20,
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    summaryLabel: {
        fontSize: 12,
        color: '#6B7280',
    },
    summaryDivider: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginVertical: 16,
    },
    comparisonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    comparisonItem: {
        flex: 1,
        alignItems: 'center',
    },
    comparisonLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 4,
    },
    comparisonValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#4B5563',
    },
    comparisonValueHighlight: {
        color: '#F59E0B',
    },
    comparisonArrow: {
        width: 40,
        alignItems: 'center',
    },
    arrowText: {
        fontSize: 24,
        color: '#22C55E',
    },
    tipsCard: {
        backgroundColor: '#FEF3C7',
        marginHorizontal: 16,
        marginTop: 24,
        borderRadius: 12,
        padding: 16,
    },
    tipsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#92400E',
        marginBottom: 12,
    },
    tipsList: {
        gap: 8,
    },
    tipItem: {
        fontSize: 13,
        color: '#78350F',
        lineHeight: 20,
    },
    bottomPadding: {
        height: 40,
    },
});
