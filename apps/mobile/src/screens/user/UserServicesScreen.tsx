import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    ActivityIndicator,
    Alert,
    TextInput,
} from 'react-native';
import { apiClient } from '../../services/api';

export default function UserServicesScreen({ navigation }: any) {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedService, setSelectedService] = useState<any>(null);
    const [bookingType, setBookingType] = useState<'ondemand' | 'prebook' | null>(null);
    const [notes, setNotes] = useState('');
    const [requestDate, setRequestDate] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        loadServices();
    }, []);

    const loadServices = async () => {
        try {
            const response = await apiClient.get('/api/services');
            setServices(response.data);
        } catch (error) {
            console.error('Error loading services:', error);
            Alert.alert('Error', 'Failed to load services');
        } finally {
            setLoading(false);
        }
    };

    const handleServiceSelect = (service: any) => {
        setSelectedService(service);
        setBookingType(null);
        setNotes('');
        setRequestDate('');
    };

    const handleBookingTypeSelect = (type: 'ondemand' | 'prebook') => {
        setBookingType(type);
        if (type === 'ondemand') {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            setRequestDate(tomorrow.toISOString().split('T')[0]);
        }
    };

    const handleSubmitRequest = async () => {
        if (!selectedService || !bookingType) {
            Alert.alert('Error', 'Please select a service and booking type');
            return;
        }

        if (bookingType === 'prebook' && !requestDate) {
            Alert.alert('Error', 'Please select a date for pre-booking');
            return;
        }

        setSubmitting(true);
        try {
            await apiClient.post('/api/user/service-requests', {
                service_id: selectedService.id,
                date_requested: requestDate,
                notes,
                booking_type: bookingType,
            });

            Alert.alert(
                'Success',
                'Service request submitted successfully',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            setSelectedService(null);
                            setBookingType(null);
                            setNotes('');
                            setRequestDate('');
                            navigation.navigate('UserServiceRequest');
                        },
                    },
                ]
            );
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to submit request');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8B5CF6" />
            </View>
        );
    }

    if (selectedService) {
        return (
            <SafeAreaView style={styles.container}>
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => setSelectedService(null)}
                    >
                        <Text style={styles.backButtonText}>← Back to Services</Text>
                    </TouchableOpacity>

                    <View style={styles.serviceDetailCard}>
                        <Text style={styles.serviceDetailTitle}>{selectedService.title}</Text>
                        <Text style={styles.serviceDetailDescription}>
                            {selectedService.long_description || selectedService.short_description}
                        </Text>
                        {selectedService.category && (
                            <View style={styles.categoryBadge}>
                                <Text style={styles.categoryText}>{selectedService.category}</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.bookingTypeContainer}>
                        <Text style={styles.sectionTitle}>Select Booking Type</Text>

                        <TouchableOpacity
                            style={[
                                styles.bookingTypeCard,
                                bookingType === 'ondemand' && styles.bookingTypeCardSelected,
                            ]}
                            onPress={() => handleBookingTypeSelect('ondemand')}
                        >
                            <Text style={styles.bookingTypeIcon}>⚡</Text>
                            <View style={styles.bookingTypeContent}>
                                <Text style={styles.bookingTypeTitle}>On-Demand Service</Text>
                                <Text style={styles.bookingTypeDescription}>
                                    Same-day booking (within 24 hours)
                                </Text>
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.bookingTypeCard,
                                bookingType === 'prebook' && styles.bookingTypeCardSelected,
                            ]}
                            onPress={() => handleBookingTypeSelect('prebook')}
                        >
                            <Text style={styles.bookingTypeIcon}>📅</Text>
                            <View style={styles.bookingTypeContent}>
                                <Text style={styles.bookingTypeTitle}>Pre-booking Service</Text>
                                <Text style={styles.bookingTypeDescription}>
                                    Schedule for a future date (after 24 hours)
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    {bookingType === 'prebook' && (
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Select Date</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="YYYY-MM-DD"
                                value={requestDate}
                                onChangeText={setRequestDate}
                            />
                            <Text style={styles.hint}>Enter date in YYYY-MM-DD format</Text>
                        </View>
                    )}

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Additional Notes (Optional)</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Any special requirements or notes..."
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                            numberOfLines={4}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                        onPress={handleSubmitRequest}
                        disabled={submitting}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitButtonText}>Submit Request</Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>Available Services</Text>
                    <Text style={styles.subtitle}>Select a service to book</Text>
                </View>

                {services.map((service: any) => (
                    <TouchableOpacity
                        key={service.id}
                        style={styles.serviceCard}
                        onPress={() => handleServiceSelect(service)}
                    >
                        <View style={styles.serviceContent}>
                            <Text style={styles.serviceTitle}>{service.title}</Text>
                            <Text style={styles.serviceDescription} numberOfLines={2}>
                                {service.short_description}
                            </Text>
                            {service.category && (
                                <View style={styles.serviceCategoryBadge}>
                                    <Text style={styles.serviceCategoryText}>{service.category}</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.serviceArrow}>→</Text>
                    </TouchableOpacity>
                ))}

                {services.length === 0 && (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateText}>No services available</Text>
                    </View>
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
        flexDirection: 'row',
        alignItems: 'center',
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
    serviceContent: {
        flex: 1,
    },
    serviceTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 6,
    },
    serviceDescription: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 8,
    },
    serviceCategoryBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#EDE9FE',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    serviceCategoryText: {
        fontSize: 12,
        color: '#7C3AED',
        fontWeight: '600',
    },
    serviceArrow: {
        fontSize: 20,
        color: '#9CA3AF',
    },
    backButton: {
        marginBottom: 20,
    },
    backButtonText: {
        color: '#8B5CF6',
        fontSize: 16,
        fontWeight: '600',
    },
    serviceDetailCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    serviceDetailTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 12,
    },
    serviceDetailDescription: {
        fontSize: 16,
        color: '#6B7280',
        lineHeight: 24,
        marginBottom: 12,
    },
    categoryBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#EDE9FE',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 16,
    },
    categoryText: {
        fontSize: 14,
        color: '#7C3AED',
        fontWeight: '600',
    },
    bookingTypeContainer: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 12,
    },
    bookingTypeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 2,
        borderColor: '#E5E7EB',
    },
    bookingTypeCardSelected: {
        borderColor: '#8B5CF6',
        backgroundColor: '#F5F3FF',
    },
    bookingTypeIcon: {
        fontSize: 32,
        marginRight: 16,
    },
    bookingTypeContent: {
        flex: 1,
    },
    bookingTypeTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    bookingTypeDescription: {
        fontSize: 14,
        color: '#6B7280',
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 14,
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    hint: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 4,
    },
    submitButton: {
        backgroundColor: '#8B5CF6',
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        marginTop: 10,
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyStateText: {
        fontSize: 16,
        color: '#9CA3AF',
    },
});
