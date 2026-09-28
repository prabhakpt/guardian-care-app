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
} from 'react-native';
import { apiClient } from '../../services/api';

export default function ServicePersonsScreen({ navigation }: any) {
    const [servicePersons, setServicePersons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadServicePersons();
    }, []);

    const loadServicePersons = async () => {
        try {
            const response = await apiClient.get('/api/provider/service-persons');
            setServicePersons(response.data);
        } catch (error) {
            console.error('Error loading service persons:', error);
            Alert.alert('Error', 'Failed to load service persons');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadServicePersons();
    };

    const toggleActiveStatus = async (personId: string, currentStatus: boolean) => {
        try {
            await apiClient.patch(`/api/provider/service-persons/${personId}`, {
                is_active: !currentStatus,
            });
            loadServicePersons();
        } catch (error) {
            Alert.alert('Error', 'Failed to update status');
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#059669" />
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
                    <Text style={styles.title}>Service Persons</Text>
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={() => navigation.navigate('AddServicePerson')}
                    >
                        <Text style={styles.addButtonText}>+ Add New</Text>
                    </TouchableOpacity>
                </View>

                {servicePersons.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateIcon}>👥</Text>
                        <Text style={styles.emptyStateTitle}>No Service Persons</Text>
                        <Text style={styles.emptyStateText}>
                            Add service persons to start managing your team
                        </Text>
                    </View>
                ) : (
                    servicePersons.map((person: any) => (
                        <View key={person.id} style={styles.personCard}>
                            <View style={styles.personHeader}>
                                <View style={styles.personInfo}>
                                    <Text style={styles.personName}>
                                        {person.first_name} {person.last_name}
                                    </Text>
                                    <Text style={styles.personContact}>{person.contact_number}</Text>
                                </View>
                                <View
                                    style={[
                                        styles.statusBadge,
                                        person.is_active ? styles.statusActive : styles.statusInactive,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.statusText,
                                            person.is_active ? styles.statusActiveText : styles.statusInactiveText,
                                        ]}
                                    >
                                        {person.is_active ? '✅ Active' : '⏸️ Inactive'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.personDetails}>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>📍 Address:</Text>
                                    <Text style={styles.detailValue} numberOfLines={1}>
                                        {person.address}, {person.city}
                                    </Text>
                                </View>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>📮 Pincode:</Text>
                                    <Text style={styles.detailValue}>{person.pincode}</Text>
                                </View>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>🆔 Aadhar:</Text>
                                    <Text style={styles.detailValue}>{person.aadhar_number}</Text>
                                </View>
                                {person.service_types && person.service_types.length > 0 && (
                                    <View style={styles.servicesContainer}>
                                        <Text style={styles.servicesLabel}>Services:</Text>
                                        <View style={styles.servicesList}>
                                            {person.service_types.map((service: string, index: number) => (
                                                <View key={index} style={styles.serviceBadge}>
                                                    <Text style={styles.serviceText}>{service}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                )}
                            </View>

                            <TouchableOpacity
                                style={styles.toggleButton}
                                onPress={() => toggleActiveStatus(person.id, person.is_active)}
                            >
                                <Text style={styles.toggleButtonText}>
                                    {person.is_active ? 'Deactivate' : 'Activate'}
                                </Text>
                            </TouchableOpacity>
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    addButton: {
        backgroundColor: '#059669',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    addButtonText: {
        color: '#fff',
        fontWeight: '600',
    },
    personCard: {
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
    personHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    personInfo: {
        flex: 1,
    },
    personName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    personContact: {
        fontSize: 14,
        color: '#6B7280',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusActive: {
        backgroundColor: '#D1FAE5',
    },
    statusInactive: {
        backgroundColor: '#FEE2E2',
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    statusActiveText: {
        color: '#065F46',
    },
    statusInactiveText: {
        color: '#991B1B',
    },
    personDetails: {
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        marginBottom: 6,
    },
    detailLabel: {
        fontSize: 14,
        color: '#6B7280',
        width: 100,
    },
    detailValue: {
        flex: 1,
        fontSize: 14,
        color: '#1F2937',
        fontWeight: '500',
    },
    servicesContainer: {
        marginTop: 8,
    },
    servicesLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 6,
    },
    servicesList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    serviceBadge: {
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: 6,
        marginBottom: 6,
    },
    serviceText: {
        fontSize: 12,
        color: '#1E40AF',
        fontWeight: '500',
    },
    toggleButton: {
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
        padding: 12,
        alignItems: 'center',
    },
    toggleButtonText: {
        color: '#374151',
        fontSize: 14,
        fontWeight: '600',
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
