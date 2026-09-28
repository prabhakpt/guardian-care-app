import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../services/api';

interface ServiceHistory {
    id: string;
    status: string;
    start_date: string;
    end_date: string;
    helper_started_at: string | null;
    helper_arrived_at: string | null;
    notes: string | null;
    user: {
        id: string;
        name: string;
        address: string;
    };
    service: {
        id: string;
        title: string;
        short_description: string;
    };
    review: {
        id: string;
        rating: number;
        comment: string;
    } | null;
}

type FilterType = 'all' | 'completed' | 'cancelled';

export default function ServiceHistoryScreen() {
    const [services, setServices] = useState<ServiceHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<FilterType>('all');

    useFocusEffect(
        useCallback(() => {
            loadHistory();
        }, [filter]),
    );

    const loadHistory = async () => {
        try {
            const response = await apiClient.get('/api/helper/history', {
                params: { status: filter !== 'all' ? filter : undefined },
            });
            setServices(response.data);
        } catch (error) {
            console.error('Failed to load history:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadHistory();
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return '#22C55E';
            case 'cancelled':
                return '#EF4444';
            case 'in_progress':
                return '#3B82F6';
            default:
                return '#6B7280';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'completed':
                return 'Completed';
            case 'cancelled':
                return 'Cancelled';
            case 'in_progress':
                return 'In Progress';
            default:
                return status;
        }
    };

    const renderStars = (rating: number) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Text key={i} style={[styles.star, i <= rating ? styles.starFilled : styles.starEmpty]}>
                    ★
                </Text>,
            );
        }
        return <View style={styles.starsRow}>{stars}</View>;
    };

    const renderServiceCard = ({ item }: { item: ServiceHistory }) => (
        <View style={styles.serviceCard}>
            <View style={styles.cardHeader}>
                <View style={styles.serviceInfo}>
                    <Text style={styles.serviceName}>{item.service.title}</Text>
                    <Text style={styles.serviceDesc}>{item.service.short_description}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {getStatusLabel(item.status)}
                    </Text>
                </View>
            </View>

            <View style={styles.userSection}>
                <View style={styles.userAvatar}>
                    <Text style={styles.userInitial}>{item.user.name?.charAt(0) || 'U'}</Text>
                </View>
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{item.user.name}</Text>
                    <Text style={styles.userAddress} numberOfLines={1}>
                        {item.user.address}
                    </Text>
                </View>
            </View>

            <View style={styles.detailsSection}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Date:</Text>
                    <Text style={styles.detailValue}>{formatDate(item.start_date)}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Time:</Text>
                    <Text style={styles.detailValue}>
                        {formatTime(item.start_date)} - {formatTime(item.end_date)}
                    </Text>
                </View>
                {item.helper_arrived_at && (
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Arrived:</Text>
                        <Text style={styles.detailValue}>
                            {formatTime(item.helper_arrived_at)}
                        </Text>
                    </View>
                )}
            </View>

            {item.review && (
                <View style={styles.reviewSection}>
                    <View style={styles.reviewHeader}>
                        <Text style={styles.reviewLabel}>User Review</Text>
                        {renderStars(item.review.rating)}
                    </View>
                    {item.review.comment && (
                        <Text style={styles.reviewComment} numberOfLines={2}>
                            "{item.review.comment}"
                        </Text>
                    )}
                </View>
            )}

            {item.status === 'completed' && !item.review && (
                <View style={styles.noReviewBadge}>
                    <Text style={styles.noReviewText}>No review received</Text>
                </View>
            )}
        </View>
    );

    const FilterButton = ({ type, label }: { type: FilterType; label: string }) => (
        <TouchableOpacity
            style={[styles.filterButton, filter === type && styles.filterButtonActive]}
            onPress={() => setFilter(type)}
        >
            <Text style={[styles.filterButtonText, filter === type && styles.filterButtonTextActive]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#F59E0B" />
                <Text style={styles.loadingText}>Loading history...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.filterContainer}>
                <FilterButton type="all" label="All" />
                <FilterButton type="completed" label="Completed" />
                <FilterButton type="cancelled" label="Cancelled" />
            </View>

            <FlatList
                data={services}
                renderItem={renderServiceCard}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F59E0B']} />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📋</Text>
                        <Text style={styles.emptyTitle}>No Service History</Text>
                        <Text style={styles.emptyText}>
                            {filter === 'all'
                                ? 'Your completed and cancelled services will appear here.'
                                : `No ${filter} services found.`}
                        </Text>
                    </View>
                }
            />
        </View>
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
    filterContainer: {
        flexDirection: 'row',
        padding: 16,
        gap: 8,
    },
    filterButton: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        backgroundColor: '#fff',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    filterButtonActive: {
        backgroundColor: '#F59E0B',
        borderColor: '#F59E0B',
    },
    filterButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    filterButtonTextActive: {
        color: '#fff',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    serviceCard: {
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
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    serviceInfo: {
        flex: 1,
        marginRight: 12,
    },
    serviceName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 2,
    },
    serviceDesc: {
        fontSize: 13,
        color: '#6B7280',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '600',
    },
    userSection: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        marginBottom: 12,
    },
    userAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F59E0B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userInitial: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    userInfo: {
        marginLeft: 12,
        flex: 1,
    },
    userName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1F2937',
    },
    userAddress: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 1,
    },
    detailsSection: {
        gap: 6,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    detailLabel: {
        fontSize: 13,
        color: '#6B7280',
    },
    detailValue: {
        fontSize: 13,
        fontWeight: '500',
        color: '#1F2937',
    },
    reviewSection: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    reviewLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6B7280',
    },
    starsRow: {
        flexDirection: 'row',
    },
    star: {
        fontSize: 14,
        marginRight: 2,
    },
    starFilled: {
        color: '#F59E0B',
    },
    starEmpty: {
        color: '#E5E7EB',
    },
    reviewComment: {
        fontSize: 13,
        color: '#4B5563',
        fontStyle: 'italic',
    },
    noReviewBadge: {
        marginTop: 12,
        paddingVertical: 8,
        backgroundColor: '#F3F4F6',
        borderRadius: 6,
        alignItems: 'center',
    },
    noReviewText: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#4B5563',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: '#9CA3AF',
        textAlign: 'center',
        paddingHorizontal: 40,
    },
});
