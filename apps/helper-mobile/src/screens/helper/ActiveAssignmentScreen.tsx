import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Linking,
    ScrollView,
    RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    startJourney,
    markArrived,
    isTrackingActive,
    stopLocationTracking,
} from '../../services/locationTracking';
import { apiClient } from '../../services/api';

interface ServiceRequest {
    id: string;
    status: string;
    start_date: string;
    end_date: string;
    notes: string | null;
    helper_started_at: string | null;
    user: {
        id: string;
        name: string;
        phone: string;
        address: string;
        latitude: number | null;
        longitude: number | null;
    };
    service: {
        id: string;
        title: string;
        short_description: string;
    };
}

export default function ActiveAssignmentScreen({ route, navigation }: any) {
    const { serviceRequestId } = route.params;
    const [assignment, setAssignment] = useState<ServiceRequest | null>(null);
    const [loading, setLoading] = useState(true);
    const [isOnWay, setIsOnWay] = useState(false);
    const [isTracking, setIsTracking] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadAssignment();
        checkTrackingStatus();
    }, []);

    const loadAssignment = async () => {
        try {
            const response = await apiClient.get(`/api/tracking/request/${serviceRequestId}`);
            const data = response.data;

            setAssignment({
                id: serviceRequestId,
                status: data.serviceRequest.status,
                start_date: data.serviceRequest.start_date,
                end_date: data.serviceRequest.end_date,
                notes: data.serviceRequest.notes,
                helper_started_at: data.serviceRequest.helper_started_at,
                user: data.userLocation
                    ? {
                          id: '',
                          name: data.serviceRequest.user?.name || 'User',
                          phone: data.serviceRequest.user?.phone || '',
                          address: data.userLocation.address || '',
                          latitude: data.userLocation.latitude,
                          longitude: data.userLocation.longitude,
                      }
                    : {
                          id: '',
                          name: 'User',
                          phone: '',
                          address: '',
                          latitude: null,
                          longitude: null,
                      },
                service: data.serviceRequest.service,
            });

            setIsOnWay(data.serviceRequest.status === 'helper_on_way');
        } catch (error) {
            console.error('Failed to load assignment:', error);
            Alert.alert('Error', 'Failed to load assignment details');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const checkTrackingStatus = async () => {
        const tracking = await isTrackingActive();
        setIsTracking(tracking);
    };

    const handleStartJourney = async () => {
        setActionLoading(true);
        try {
            await startJourney(serviceRequestId);
            setIsOnWay(true);
            setIsTracking(true);
            Alert.alert(
                'Journey Started',
                'The user has been notified that you are on your way. Your location is now being shared.',
            );
            loadAssignment();
        } catch (error: any) {
            console.error('Failed to start journey:', error);
            Alert.alert('Error', error.message || 'Failed to start journey. Please try again.');
        } finally {
            setActionLoading(false);
        }
    };

    const handleArrived = async () => {
        Alert.alert(
            'Confirm Arrival',
            'Are you sure you have arrived at the user\'s location?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Yes, I\'ve Arrived',
                    onPress: async () => {
                        setActionLoading(true);
                        try {
                            await markArrived(serviceRequestId);
                            setIsOnWay(false);
                            setIsTracking(false);
                            Alert.alert('Arrived', 'You have marked your arrival. The service can now begin.');
                            navigation.goBack();
                        } catch (error: any) {
                            console.error('Failed to mark arrival:', error);
                            Alert.alert('Error', error.message || 'Failed to mark arrival. Please try again.');
                        } finally {
                            setActionLoading(false);
                        }
                    },
                },
            ],
        );
    };

    const handleCancelJourney = async () => {
        Alert.alert(
            'Cancel Journey',
            'Are you sure you want to cancel this journey? Location tracking will stop.',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: async () => {
                        setActionLoading(true);
                        try {
                            await stopLocationTracking();
                            setIsTracking(false);
                            setIsOnWay(false);
                            Alert.alert('Journey Cancelled', 'Location tracking has been stopped.');
                            navigation.goBack();
                        } catch (error) {
                            console.error('Failed to cancel journey:', error);
                        } finally {
                            setActionLoading(false);
                        }
                    },
                },
            ],
        );
    };

    const handleCallUser = () => {
        if (assignment?.user.phone) {
            Linking.openURL(`tel:${assignment.user.phone}`);
        } else {
            Alert.alert('No Phone Number', 'User phone number is not available.');
        }
    };

    const handleOpenMaps = () => {
        if (assignment?.user.latitude && assignment?.user.longitude) {
            const url = `https://www.google.com/maps/dir/?api=1&destination=${assignment.user.latitude},${assignment.user.longitude}`;
            Linking.openURL(url);
        } else if (assignment?.user.address) {
            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(assignment.user.address)}`;
            Linking.openURL(url);
        } else {
            Alert.alert('No Address', 'User address is not available.');
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadAssignment();
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#F59E0B" />
                <Text style={styles.loadingText}>Loading assignment...</Text>
            </View>
        );
    }

    if (!assignment) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Assignment not found</Text>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#F59E0B']} />}
        >
            {isTracking && (
                <View style={styles.trackingBanner}>
                    <Text style={styles.trackingBannerText}>Location sharing is active</Text>
                </View>
            )}

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Service Details</Text>
                <View style={styles.serviceInfo}>
                    <Text style={styles.serviceName}>{assignment.service.title}</Text>
                    <Text style={styles.serviceDescription}>{assignment.service.short_description}</Text>
                </View>
                <View style={styles.dateRow}>
                    <View style={styles.dateItem}>
                        <Text style={styles.dateLabel}>Start</Text>
                        <Text style={styles.dateValue}>{formatDate(assignment.start_date)}</Text>
                    </View>
                    <View style={styles.dateItem}>
                        <Text style={styles.dateLabel}>End</Text>
                        <Text style={styles.dateValue}>{formatDate(assignment.end_date)}</Text>
                    </View>
                </View>
                {assignment.notes && (
                    <View style={styles.notesSection}>
                        <Text style={styles.notesLabel}>Notes:</Text>
                        <Text style={styles.notesText}>{assignment.notes}</Text>
                    </View>
                )}
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>User Information</Text>
                <View style={styles.userInfo}>
                    <View style={styles.userAvatar}>
                        <Text style={styles.userInitial}>{assignment.user.name?.charAt(0) || 'U'}</Text>
                    </View>
                    <View style={styles.userDetails}>
                        <Text style={styles.userName}>{assignment.user.name}</Text>
                        {assignment.user.phone && (
                            <Text style={styles.userPhone}>{assignment.user.phone}</Text>
                        )}
                    </View>
                </View>

                {assignment.user.address && (
                    <View style={styles.addressSection}>
                        <Text style={styles.addressLabel}>Address:</Text>
                        <Text style={styles.addressText}>{assignment.user.address}</Text>
                    </View>
                )}

                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleCallUser}>
                        <Text style={styles.actionButtonIcon}>phone</Text>
                        <Text style={styles.actionButtonText}>Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={handleOpenMaps}>
                        <Text style={styles.actionButtonIcon}>map</Text>
                        <Text style={styles.actionButtonText}>Directions</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.mainActionContainer}>
                {!isOnWay ? (
                    <TouchableOpacity
                        style={[styles.mainButton, actionLoading && styles.mainButtonDisabled]}
                        onPress={handleStartJourney}
                        disabled={actionLoading}
                    >
                        <LinearGradient
                            colors={['#10B981', '#059669']}
                            style={styles.mainButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            {actionLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Text style={styles.mainButtonIcon}>navigation</Text>
                                    <Text style={styles.mainButtonText}>Start Journey</Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                ) : (
                    <>
                        <TouchableOpacity
                            style={[styles.mainButton, actionLoading && styles.mainButtonDisabled]}
                            onPress={handleArrived}
                            disabled={actionLoading}
                        >
                            <LinearGradient
                                colors={['#3B82F6', '#2563EB']}
                                style={styles.mainButtonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                {actionLoading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <>
                                        <Text style={styles.mainButtonIcon}>check</Text>
                                        <Text style={styles.mainButtonText}>I Have Arrived</Text>
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={handleCancelJourney}
                            disabled={actionLoading}
                        >
                            <Text style={styles.cancelButtonText}>Cancel Journey</Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>

            <View style={styles.statusCard}>
                <Text style={styles.statusLabel}>Current Status</Text>
                <View
                    style={[
                        styles.statusBadge,
                        assignment.status === 'helper_on_way' && styles.statusOnWay,
                        assignment.status === 'assigned' && styles.statusAssigned,
                        assignment.status === 'in_progress' && styles.statusInProgress,
                    ]}
                >
                    <Text style={styles.statusText}>
                        {assignment.status === 'helper_on_way'
                            ? 'On the Way'
                            : assignment.status === 'assigned'
                              ? 'Assigned'
                              : assignment.status === 'in_progress'
                                ? 'In Progress'
                                : assignment.status}
                    </Text>
                </View>
            </View>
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
        backgroundColor: '#F3F4F6',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6B7280',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        padding: 20,
    },
    errorText: {
        fontSize: 18,
        color: '#EF4444',
        marginBottom: 20,
    },
    backButton: {
        backgroundColor: '#F59E0B',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    trackingBanner: {
        backgroundColor: '#10B981',
        padding: 12,
        alignItems: 'center',
    },
    trackingBannerText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    card: {
        backgroundColor: '#fff',
        margin: 16,
        marginBottom: 0,
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 12,
    },
    serviceInfo: {
        marginBottom: 16,
    },
    serviceName: {
        fontSize: 20,
        fontWeight: '600',
        color: '#F59E0B',
        marginBottom: 4,
    },
    serviceDescription: {
        fontSize: 14,
        color: '#6B7280',
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dateItem: {
        flex: 1,
    },
    dateLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 4,
    },
    dateValue: {
        fontSize: 14,
        color: '#1F2937',
        fontWeight: '500',
    },
    notesSection: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    notesLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 4,
    },
    notesText: {
        fontSize: 14,
        color: '#4B5563',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    userAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F59E0B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userInitial: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    userDetails: {
        marginLeft: 12,
    },
    userName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
    },
    userPhone: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 2,
    },
    addressSection: {
        marginBottom: 16,
    },
    addressLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 4,
    },
    addressText: {
        fontSize: 14,
        color: '#4B5563',
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    actionButtonIcon: {
        fontSize: 16,
        marginRight: 8,
        color: '#F59E0B',
    },
    actionButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
    mainActionContainer: {
        margin: 16,
    },
    mainButton: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    mainButtonDisabled: {
        opacity: 0.7,
    },
    mainButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
    },
    mainButtonIcon: {
        fontSize: 20,
        color: '#fff',
        marginRight: 8,
    },
    mainButtonText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    cancelButton: {
        marginTop: 12,
        alignItems: 'center',
        paddingVertical: 12,
    },
    cancelButtonText: {
        fontSize: 14,
        color: '#EF4444',
        fontWeight: '600',
    },
    statusCard: {
        backgroundColor: '#fff',
        margin: 16,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statusLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 8,
    },
    statusBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#E5E7EB',
    },
    statusAssigned: {
        backgroundColor: '#FEF3C7',
    },
    statusOnWay: {
        backgroundColor: '#DBEAFE',
    },
    statusInProgress: {
        backgroundColor: '#D1FAE5',
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
});
