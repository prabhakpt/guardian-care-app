import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../../services/api';

interface Review {
    id: string;
    rating: number;
    comment: string | null;
    created_at: string;
    user: {
        id: string;
        name: string;
        avatar_url: string | null;
    };
    service_request: {
        id: string;
        service: {
            title: string;
        };
    };
}

interface Stats {
    averageRating: number;
    totalReviews: number;
}

export default function ReviewsScreen() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, []),
    );

    const loadData = async () => {
        try {
            const [reviewsRes, statsRes] = await Promise.all([
                apiClient.get('/api/helper/reviews'),
                apiClient.get('/api/helper/stats'),
            ]);
            setReviews(reviewsRes.data);
            setStats({
                averageRating: statsRes.data.averageRating,
                totalReviews: statsRes.data.totalReviews,
            });
        } catch (error) {
            console.error('Failed to load reviews:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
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
        return <View style={styles.starsContainer}>{stars}</View>;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const renderReview = ({ item }: { item: Review }) => (
        <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
                <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{item.user.name?.charAt(0) || 'U'}</Text>
                    </View>
                    <View style={styles.userDetails}>
                        <Text style={styles.userName}>{item.user.name}</Text>
                        <Text style={styles.serviceTitle}>{item.service_request?.service?.title || 'Service'}</Text>
                    </View>
                </View>
                <Text style={styles.reviewDate}>{formatDate(item.created_at)}</Text>
            </View>

            <View style={styles.ratingRow}>
                {renderStars(item.rating)}
                <Text style={styles.ratingNumber}>{item.rating}.0</Text>
            </View>

            {item.comment && <Text style={styles.commentText}>{item.comment}</Text>}
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#F59E0B" />
                <Text style={styles.loadingText}>Loading reviews...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {stats && (
                <View style={styles.statsCard}>
                    <View style={styles.statsMain}>
                        <Text style={styles.averageRating}>{stats.averageRating.toFixed(1)}</Text>
                        {renderStars(Math.round(stats.averageRating))}
                    </View>
                    <View style={styles.statsDivider} />
                    <View style={styles.statsSecondary}>
                        <Text style={styles.totalReviews}>{stats.totalReviews}</Text>
                        <Text style={styles.totalReviewsLabel}>Total Reviews</Text>
                    </View>
                </View>
            )}

            <FlatList
                data={reviews}
                renderItem={renderReview}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F59E0B']} />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>⭐</Text>
                        <Text style={styles.emptyTitle}>No Reviews Yet</Text>
                        <Text style={styles.emptyText}>
                            Complete services to receive reviews from users.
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
    statsCard: {
        backgroundColor: '#fff',
        margin: 16,
        borderRadius: 12,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statsMain: {
        flex: 1,
        alignItems: 'center',
    },
    averageRating: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#F59E0B',
    },
    statsDivider: {
        width: 1,
        height: 60,
        backgroundColor: '#E5E7EB',
        marginHorizontal: 20,
    },
    statsSecondary: {
        flex: 1,
        alignItems: 'center',
    },
    totalReviews: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    totalReviewsLabel: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    reviewCard: {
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
    reviewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F59E0B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    userDetails: {
        marginLeft: 12,
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    serviceTitle: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },
    reviewDate: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    starsContainer: {
        flexDirection: 'row',
    },
    star: {
        fontSize: 18,
        marginRight: 2,
    },
    starFilled: {
        color: '#F59E0B',
    },
    starEmpty: {
        color: '#E5E7EB',
    },
    ratingNumber: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
        marginLeft: 8,
    },
    commentText: {
        fontSize: 14,
        color: '#4B5563',
        lineHeight: 20,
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
