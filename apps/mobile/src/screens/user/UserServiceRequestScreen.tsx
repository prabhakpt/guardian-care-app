import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { apiClient } from '../../services/api';

export default function UserServiceRequestScreen() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        try {
            const response = await apiClient.get('/api/user/service-requests');
            setRequests(response.data);
        } catch (error) {
            console.error('Error loading requests:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadRequests();
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'approved':
            case 'completed':
                return '#10B981';
            case 'rejected':
                return '#EF4444';
            case 'requested':
            case 'pending':
                return '#F59E0B';
            default:
                return '#6B7280';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status.toLowerCase()) {
            case 'approved':
            case 'completed':
                return '✅';
            case 'rejected':
                return '❌';
            case 'requested':
            case 'pending':
                return '⏳';
            default:
                return '📋';
        }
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
                    <Text style={styles.title}>My Service Requests</Text>
                    <Text style={styles.subtitle}>Track your service bookings</Text>
                </View>

                {requests.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateIcon}>📋</Text>
                        <Text style={styles.emptyStateTitle}>No Service Requests</Text>
                        <Text style={styles.emptyStateText}>
                            You haven't made any service requests yet
                        </Text>
                    </View>
                ) : (
                    requests.map((request: any) => (
                        <View key={request.id} style={styles.requestCard}>
                            <View style={styles.requestHeader}>
                                <Text style={styles.requestService}>{request.service?.title}</Text>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        { backgroundColor: getStatusColor(request.status) + '20' },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.statusText,
                                            { color: getStatusColor(request.status) },
                                        ]}
                                    >
                                        {getStatusIcon(request.status)} {request.status}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.requestDetails}>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Requested Date:</Text>
                                    <Text style={styles.detailValue}>
                                        {new Date(request.date_requested).toLocaleDateString()}
                                    </Text>
                                </View>

                                {request.start_date && (
                                    <View style={styles.detailRow}>
                                        <Text style={styles.detailLabel}>Scheduled Date:</Text>
                                        <Text style={styles.detailValue}>
                                            {new Date(request.start_date).toLocaleDateString()}
                                        </Text>
                                    </View>
                                )}

                                {request.assigned_helper && (
                                    <View style={styles.detailRow}>
                                        <Text style={styles.detailLabel}>Assigned Helper:</Text>
                                        <Text style={styles.detailValue}>
                                            {request.assigned_helper.first_name}{' '}
                                            {request.assigned_helper.last_name}
                                        </Text>
                                    </View>
                                )}

                                {request.notes && (
                                    <View style={styles.notesContainer}>
                                        <Text style={styles.notesLabel}>Notes:</Text>
                                        <Text style={styles.notesText}>{request.notes}</Text>
                                    </View>
                                )}
                            </View>

                            <View style={styles.requestFooter}>
                                <Text style={styles.requestDate}>
                                    Created: {new Date(request.created_at).toLocaleDateString()}
                                </Text>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </SafeAreaView>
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
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#6B7280',
    },
    requestCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    requestHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    requestService: {
        flex: 1,
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginRight: 10,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    requestDetails: {
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    detailLabel: {
        fontSize: 14,
        color: '#6B7280',
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
    notesContainer: {
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    notesLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 4,
    },
    notesText: {
        fontSize: 14,
        color: '#6B7280',
        lineHeight: 20,
    },
    requestFooter: {
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    requestDate: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyStateIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyStateTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 8,
    },
    emptyStateText: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
    },
});
