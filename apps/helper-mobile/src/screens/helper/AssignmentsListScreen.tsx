import React, { useState, useEffect, useCallback } from 'react';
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
import { getAssignments } from '../../services/locationTracking';

interface Assignment {
    id: string;
    status: string;
    start_date: string;
    end_date: string;
    notes: string | null;
    user: {
        id: string;
        name: string;
        phone: string;
        address: string;
    };
    service: {
        id: string;
        title: string;
        short_description: string;
    };
}

export default function AssignmentsListScreen({ navigation }: any) {
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadAssignments();
        }, []),
    );

    const loadAssignments = async () => {
        try {
            const data = await getAssignments();
            setAssignments(data);
        } catch (error) {
            console.error('Failed to load assignments:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadAssignments();
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'assigned':
                return '#F59E0B';
            case 'helper_on_way':
                return '#3B82F6';
            case 'in_progress':
                return '#10B981';
            default:
                return '#6B7280';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'assigned':
                return 'Assigned';
            case 'helper_on_way':
                return 'On the Way';
            case 'in_progress':
                return 'In Progress';
            default:
                return status;
        }
    };

    const renderAssignment = ({ item }: { item: Assignment }) => (
        <TouchableOpacity
            style={styles.assignmentCard}
            onPress={() => navigation.navigate('ActiveAssignment', { serviceRequestId: item.id })}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.serviceName}>{item.service.title}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {getStatusLabel(item.status)}
                    </Text>
                </View>
            </View>

            <View style={styles.userInfo}>
                <View style={styles.userAvatar}>
                    <Text style={styles.userInitial}>{item.user.name?.charAt(0) || 'U'}</Text>
                </View>
                <View style={styles.userDetails}>
                    <Text style={styles.userName}>{item.user.name}</Text>
                    <Text style={styles.userAddress} numberOfLines={1}>
                        {item.user.address}
                    </Text>
                </View>
            </View>

            <View style={styles.dateSection}>
                <View style={styles.dateItem}>
                    <Text style={styles.dateLabel}>Start</Text>
                    <Text style={styles.dateValue}>{formatDate(item.start_date)}</Text>
                </View>
                <View style={styles.dateItem}>
                    <Text style={styles.dateLabel}>End</Text>
                    <Text style={styles.dateValue}>{formatDate(item.end_date)}</Text>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <Text style={styles.viewDetailsText}>
                    {item.status === 'assigned'
                        ? 'Tap to start journey'
                        : item.status === 'helper_on_way'
                          ? 'Tap to view tracking'
                          : 'View details'}
                </Text>
                <Text style={styles.arrowIcon}>chevron_right</Text>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#F59E0B" />
                <Text style={styles.loadingText}>Loading assignments...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={assignments}
                renderItem={renderAssignment}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F59E0B']} />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>assignment</Text>
                        <Text style={styles.emptyTitle}>No Active Assignments</Text>
                        <Text style={styles.emptyText}>
                            You don't have any active service assignments at the moment.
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
    listContent: {
        padding: 16,
    },
    assignmentCard: {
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
        fontSize: 12,
        fontWeight: '600',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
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
    userAddress: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },
    dateSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    dateItem: {},
    dateLabel: {
        fontSize: 11,
        color: '#9CA3AF',
        marginBottom: 2,
    },
    dateValue: {
        fontSize: 14,
        color: '#1F2937',
        fontWeight: '500',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    viewDetailsText: {
        fontSize: 14,
        color: '#F59E0B',
        fontWeight: '600',
    },
    arrowIcon: {
        fontSize: 16,
        color: '#F59E0B',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyIcon: {
        fontSize: 48,
        color: '#D1D5DB',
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
    },
});
