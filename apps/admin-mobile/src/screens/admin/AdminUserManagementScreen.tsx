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
    Alert,
    TextInput,
    Modal,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { apiClient } from '../../services/api';

export default function AdminUserManagementScreen({ route }: any) {
    const [users, setUsers] = useState([]);
    const [filter, setFilter] = useState<'all' | 'pending' | 'active'>(route.params?.filter || 'pending');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Rejection Modal State
    const [rejectModalVisible, setRejectModalVisible] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

    useEffect(() => {
        loadUsers();
    }, [filter]);

    const loadUsers = async () => {
        try {
            const response = await apiClient.get(`/api/admin/users?status=${filter}`);
            setUsers(response.data);
        } catch (error) {
            console.error('Error loading users:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadUsers();
    };

    const handleApproveUser = async (userId: string) => {
        try {
            await apiClient.post(`/api/admin/users/${userId}/accept`);
            Alert.alert('Success', 'User approved successfully');
            loadUsers();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to approve user');
        }
    };

    const handleRejectUser = (userId: string) => {
        setSelectedUserId(userId);
        setRejectionReason('');
        setRejectModalVisible(true);
    };

    const submitRejection = async () => {
        if (!selectedUserId) return;
        if (!rejectionReason.trim()) {
            Alert.alert('Error', 'Please provide a reason for rejection');
            return;
        }

        try {
            await apiClient.post(`/api/admin/users/${selectedUserId}/reject`, { reason: rejectionReason });
            Alert.alert('Success', 'User rejected');
            setRejectModalVisible(false);
            loadUsers();
        } catch (error: any) {
            Alert.alert('Error', 'Failed to reject user');
        }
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
            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'pending' && styles.filterButtonActive]}
                    onPress={() => setFilter('pending')}
                >
                    <Text
                        style={[
                            styles.filterButtonText,
                            filter === 'pending' && styles.filterButtonTextActive,
                        ]}
                    >
                        Pending
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'active' && styles.filterButtonActive]}
                    onPress={() => setFilter('active')}
                >
                    <Text
                        style={[
                            styles.filterButtonText,
                            filter === 'active' && styles.filterButtonTextActive,
                        ]}
                    >
                        Active
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
                    onPress={() => setFilter('all')}
                >
                    <Text
                        style={[
                            styles.filterButtonText,
                            filter === 'all' && styles.filterButtonTextActive,
                        ]}
                    >
                        All
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {users.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateIcon}>👥</Text>
                        <Text style={styles.emptyStateTitle}>No Users Found</Text>
                        <Text style={styles.emptyStateText}>
                            No users match the selected filter
                        </Text>
                    </View>
                ) : (
                    users.map((user: any) => (
                        <View key={user.id} style={styles.userCard}>
                            <View style={styles.userHeader}>
                                <View style={styles.userInfo}>
                                    <Text style={styles.userName}>{user.name || 'No Name'}</Text>
                                    <Text style={styles.userEmail}>{user.email}</Text>
                                    {user.phone && (
                                        <Text style={styles.userPhone}>📞 {user.phone}</Text>
                                    )}
                                </View>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        user.accepted_at
                                            ? styles.statusApproved
                                            : user.rejected_reason
                                                ? styles.statusRejected
                                                : styles.statusPending,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.statusText,
                                            user.accepted_at
                                                ? styles.statusApprovedText
                                                : user.rejected_reason
                                                    ? styles.statusRejectedText
                                                    : styles.statusPendingText,
                                        ]}
                                    >
                                        {user.accepted_at
                                            ? '✅ Approved'
                                            : user.rejected_reason
                                                ? '❌ Rejected'
                                                : '⏳ Pending'}
                                    </Text>
                                </View>
                            </View>

                            {user.address && (
                                <View style={styles.userDetail}>
                                    <Text style={styles.detailLabel}>Address:</Text>
                                    <Text style={styles.detailValue}>{user.address}</Text>
                                </View>
                            )}

                            {user.rejected_reason && (
                                <View style={styles.rejectionReason}>
                                    <Text style={styles.rejectionLabel}>Rejection Reason:</Text>
                                    <Text style={styles.rejectionText}>{user.rejected_reason}</Text>
                                </View>
                            )}

                            {!user.accepted_at && !user.rejected_reason && (
                                <View style={styles.actionButtons}>
                                    <TouchableOpacity
                                        style={styles.approveButton}
                                        onPress={() => handleApproveUser(user.id)}
                                    >
                                        <Text style={styles.approveButtonText}>✅ Approve</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.rejectButton}
                                        onPress={() => handleRejectUser(user.id)}
                                    >
                                        <Text style={styles.rejectButtonText}>❌ Reject</Text>
                                    </TouchableOpacity>
                                </View>
                            )}

                            <View style={styles.userFooter}>
                                <Text style={styles.userDate}>
                                    Registered: {new Date(user.created_at).toLocaleDateString()}
                                </Text>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            {/* Rejection Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={rejectModalVisible}
                onRequestClose={() => setRejectModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Reject User</Text>
                        <Text style={styles.modalSubtitle}>
                            Please provide a reason for rejecting this user.
                        </Text>

                        <TextInput
                            style={styles.modalInput}
                            placeholder="Reason for rejection..."
                            value={rejectionReason}
                            onChangeText={setRejectionReason}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                            autoFocus
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalCancelButton]}
                                onPress={() => setRejectModalVisible(false)}
                            >
                                <Text style={styles.modalCancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalConfirmButton]}
                                onPress={submitRejection}
                            >
                                <Text style={styles.modalConfirmButtonText}>Reject User</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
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
    filterContainer: {
        flexDirection: 'row',
        padding: 20,
        paddingBottom: 10,
    },
    filterButton: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 16,
        marginHorizontal: 4,
        borderRadius: 8,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        alignItems: 'center',
    },
    filterButtonActive: {
        backgroundColor: '#DC2626',
        borderColor: '#DC2626',
    },
    filterButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    filterButtonTextActive: {
        color: '#fff',
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
        paddingTop: 10,
    },
    userCard: {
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
    userHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 2,
    },
    userPhone: {
        fontSize: 14,
        color: '#6B7280',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusPending: {
        backgroundColor: '#FEF3C7',
    },
    statusApproved: {
        backgroundColor: '#D1FAE5',
    },
    statusRejected: {
        backgroundColor: '#FEE2E2',
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    statusPendingText: {
        color: '#92400E',
    },
    statusApprovedText: {
        color: '#065F46',
    },
    statusRejectedText: {
        color: '#991B1B',
    },
    userDetail: {
        marginBottom: 8,
    },
    detailLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 2,
    },
    detailValue: {
        fontSize: 14,
        color: '#374151',
    },
    rejectionReason: {
        backgroundColor: '#FEE2E2',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
    },
    rejectionLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#991B1B',
        marginBottom: 4,
    },
    rejectionText: {
        fontSize: 14,
        color: '#7F1D1D',
    },
    actionButtons: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    approveButton: {
        flex: 1,
        backgroundColor: '#10B981',
        paddingVertical: 12,
        borderRadius: 8,
        marginRight: 8,
        alignItems: 'center',
    },
    approveButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    rejectButton: {
        flex: 1,
        backgroundColor: '#EF4444',
        paddingVertical: 12,
        borderRadius: 8,
        marginLeft: 8,
        alignItems: 'center',
    },
    rejectButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    userFooter: {
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    userDate: {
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
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 16,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        minHeight: 100,
        marginBottom: 20,
        backgroundColor: '#F9FAFB',
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    modalButton: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginLeft: 12,
    },
    modalCancelButton: {
        backgroundColor: '#F3F4F6',
    },
    modalConfirmButton: {
        backgroundColor: '#EF4444',
    },
    modalCancelButtonText: {
        color: '#4B5563',
        fontWeight: '600',
    },
    modalConfirmButtonText: {
        color: '#fff',
        fontWeight: '600',
    },
});
