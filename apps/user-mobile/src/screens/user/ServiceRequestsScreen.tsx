import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    FlatList,
    RefreshControl,
    Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { apiClient } from '../../services/api';

type Props = NativeStackScreenProps<any, 'ServiceRequests'>;

interface ServiceRequest {
    id: string;
    serviceName: string;
    status: string;
    date: string;
    time: string;
    provider: string | null;
    helperName: string | null;
    notes: string | null;
}

export default function ServiceRequestsScreen({ navigation }: Props) {
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadRequests();
        }, []),
    );

    const loadRequests = async () => {
        try {
            const response = await apiClient.get('/api/service-requests');
            const data = response.data;

            if (data.success && Array.isArray(data.data)) {
                const formattedRequests: ServiceRequest[] = data.data.map((req: any) => ({
                    id: req.id,
                    serviceName: req.service?.title || 'Unknown Service',
                    status: req.status,
                    date: new Date(req.start_date || req.date_requested).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                    }),
                    time: new Date(req.start_date || req.date_requested).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                    }),
                    provider: req.provider?.company_name || null,
                    helperName: req.assigned_helper
                        ? `${req.assigned_helper.first_name} ${req.assigned_helper.last_name}`
                        : null,
                    notes: req.notes,
                }));
                setRequests(formattedRequests);
            } else {
                setRequests([]);
            }
        } catch (error: any) {
            console.error('Error loading requests:', error);
            if (error.response?.status !== 401) {
                Alert.alert('Error', 'Failed to load service requests');
            }
            setRequests([]);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadRequests();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'requested':
                return '#F59E0B';
            case 'provider_accepted':
                return '#3B82F6';
            case 'assigned':
                return '#8B5CF6';
            case 'helper_on_way':
                return '#10B981';
            case 'in_progress':
                return '#06B6D4';
            case 'completed':
                return '#22C55E';
            case 'cancelled':
                return '#EF4444';
            default:
                return '#6B7280';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'requested':
                return 'Pending';
            case 'provider_accepted':
                return 'Accepted';
            case 'assigned':
                return 'Helper Assigned';
            case 'helper_on_way':
                return 'Helper On Way';
            case 'in_progress':
                return 'In Progress';
            case 'completed':
                return 'Completed';
            case 'cancelled':
                return 'Cancelled';
            default:
                return status;
        }
    };

    const handleTrackHelper = (requestId: string) => {
        navigation.navigate('HelperTracking', { serviceRequestId: requestId });
    };

    const renderRequestCard = ({ item }: { item: ServiceRequest }) => (
        <View style={styles.requestCard}>
            <View style={styles.cardHeader}>
                <Text style={styles.serviceName}>{item.serviceName}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {getStatusLabel(item.status)}
                    </Text>
                </View>
            </View>

            <View style={styles.cardDetails}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Date & Time:</Text>
                    <Text style={styles.detailValue}>
                        {item.date} at {item.time}
                    </Text>
                </View>
                {item.provider && (
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Provider:</Text>
                        <Text style={styles.detailValue}>{item.provider}</Text>
                    </View>
                )}
                {item.helperName && (
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Helper:</Text>
                        <Text style={styles.detailValue}>{item.helperName}</Text>
                    </View>
                )}
                {item.notes && (
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Notes:</Text>
                        <Text style={styles.detailValue} numberOfLines={2}>
                            {item.notes}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.cardActions}>
                {item.status === 'helper_on_way' && (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.trackButton]}
                        onPress={() => handleTrackHelper(item.id)}
                    >
                        <Text style={styles.trackButtonText}>Track Helper</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>View Details</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8B5CF6" />
                <Text style={styles.loadingText}>Loading requests...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#8B5CF6']} />}
            >
                <View style={styles.content}>
                    <Text style={styles.title}>Service Requests</Text>
                    <Text style={styles.subtitle}>Manage your bookings</Text>

                    {requests.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyIcon}>clipboard</Text>
                            <Text style={styles.emptyTitle}>No Service Requests</Text>
                            <Text style={styles.emptyText}>You haven't booked any services yet</Text>
                            <TouchableOpacity
                                style={styles.emptyButton}
                                onPress={() => navigation.navigate('ServiceBooking')}
                            >
                                <Text style={styles.emptyButtonText}>Book Now</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <FlatList
                            data={requests}
                            renderItem={renderRequestCard}
                            keyExtractor={(item) => item.id}
                            scrollEnabled={false}
                            style={styles.requestsList}
                        />
                    )}
                </View>
            </ScrollView>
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
        backgroundColor: '#F3F4F6',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6B7280',
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 20,
    },
    requestsList: {
        marginBottom: 20,
    },
    requestCard: {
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
        alignItems: 'center',
        marginBottom: 12,
    },
    serviceName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        flex: 1,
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
    cardDetails: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#E5E7EB',
        paddingVertical: 12,
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    detailLabel: {
        fontSize: 13,
        color: '#6B7280',
    },
    detailValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1F2937',
        flex: 1,
        textAlign: 'right',
        marginLeft: 8,
    },
    cardActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#8B5CF6',
        alignItems: 'center',
    },
    actionButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    trackButton: {
        backgroundColor: '#10B981',
    },
    trackButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyIcon: {
        fontSize: 48,
        color: '#D1D5DB',
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: '#9CA3AF',
        marginBottom: 24,
        textAlign: 'center',
    },
    emptyButton: {
        backgroundColor: '#8B5CF6',
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 10,
    },
    emptyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
