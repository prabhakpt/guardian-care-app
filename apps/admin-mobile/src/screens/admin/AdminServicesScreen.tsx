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

export default function AdminServicesScreen() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadServices();
    }, []);

    const loadServices = async () => {
        try {
            const response = await apiClient.get('/api/admin/services');
            setServices(response.data);
        } catch (error) {
            console.error('Error loading services:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadServices();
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
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                <View style={styles.header}>
                    <Text style={styles.title}>Services Management</Text>
                    <Text style={styles.subtitle}>View all available services</Text>
                </View>

                {services.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateIcon}>📋</Text>
                        <Text style={styles.emptyStateTitle}>No Services</Text>
                        <Text style={styles.emptyStateText}>
                            No services have been created yet
                        </Text>
                    </View>
                ) : (
                    services.map((service: any) => (
                        <View key={service.id} style={styles.serviceCard}>
                            <View style={styles.serviceHeader}>
                                <Text style={styles.serviceTitle}>{service.title}</Text>
                                {service.category && (
                                    <View style={styles.categoryBadge}>
                                        <Text style={styles.categoryText}>{service.category}</Text>
                                    </View>
                                )}
                            </View>

                            {service.short_description && (
                                <Text style={styles.serviceDescription}>
                                    {service.short_description}
                                </Text>
                            )}

                            {service.long_description && (
                                <Text style={styles.serviceLongDescription} numberOfLines={3}>
                                    {service.long_description}
                                </Text>
                            )}

                            <View style={styles.serviceFooter}>
                                {service.duration_minutes && (
                                    <View style={styles.durationBadge}>
                                        <Text style={styles.durationText}>
                                            ⏱️ {service.duration_minutes} min
                                        </Text>
                                    </View>
                                )}
                                <Text style={styles.serviceDate}>
                                    Created: {new Date(service.created_at).toLocaleDateString()}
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
    serviceCard: {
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
    serviceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    serviceTitle: {
        flex: 1,
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginRight: 10,
    },
    categoryBadge: {
        backgroundColor: '#EDE9FE',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    categoryText: {
        fontSize: 12,
        color: '#7C3AED',
        fontWeight: '600',
    },
    serviceDescription: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 8,
    },
    serviceLongDescription: {
        fontSize: 14,
        color: '#9CA3AF',
        lineHeight: 20,
        marginBottom: 12,
    },
    serviceFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    durationBadge: {
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    durationText: {
        fontSize: 12,
        color: '#1E40AF',
        fontWeight: '500',
    },
    serviceDate: {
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
