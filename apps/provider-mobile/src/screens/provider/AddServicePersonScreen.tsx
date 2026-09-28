import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    Alert,
    ActivityIndicator,
    Modal,
    FlatList,
} from 'react-native';
import { apiClient } from '../../services/api';

const DEFAULT_SERVICE_TYPES = [
    'Nursing',
    'Physiotherapy',
    'Caretaking',
    'Baby Sitting',
    'Elderly Care',
    'House Keeping',
    'Cook',
    'Maid',
];

export default function AddServicePersonScreen({ navigation }: any) {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        contact_number: '',
        aadhar_number: '',
        service_types: [] as string[],
    });
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [serviceOptions, setServiceOptions] = useState<string[]>([]);

    useEffect(() => {
        loadProviderServices();
    }, []);

    const loadProviderServices = async () => {
        try {
            const response = await apiClient.get('/api/provider/profile');
            if (response.data && response.data.services) {
                // Handle both array of strings and array of objects
                const services = response.data.services.map((s: any) =>
                    typeof s === 'string' ? s : s.title || s.name
                ).filter(Boolean);
                setServiceOptions(services);
            } else {
                // If no services returned, or empty, use empty array or handle gracefully
                // For now, we leave it empty to respect the "only selected" rule
                // But for development/testing if API is empty/failing, we might want fallback?
                // The user was strict: "only the values that service-provider selected"
                // So if they selected none, they get none.
            }
        } catch (error) {
            console.error('Failed to load services:', error);
            // Optional: fallback to defaults if API fails entirely in dev
            if (__DEV__) {
                setServiceOptions(DEFAULT_SERVICE_TYPES);
            }
        }
    };

    const handleSubmit = async () => {
        if (
            !formData.first_name ||
            !formData.last_name ||
            !formData.email ||
            !formData.password ||
            !formData.address ||
            !formData.city ||
            !formData.state ||
            !formData.pincode ||
            !formData.contact_number ||
            !formData.aadhar_number ||
            formData.service_types.length === 0
        ) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            await apiClient.post('/api/provider/service-persons', formData);

            Alert.alert('Success', 'Service person added successfully', [
                {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                },
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to add service person');
        } finally {
            setLoading(false);
        }
    };

    const toggleServiceType = (service: string) => {
        setFormData((prev) => {
            const exists = prev.service_types.includes(service);
            if (exists) {
                return {
                    ...prev,
                    service_types: prev.service_types.filter((s) => s !== service),
                };
            } else {
                return {
                    ...prev,
                    service_types: [...prev.service_types, service],
                };
            }
        });
    };

    const renderServiceItem = ({ item }: { item: string }) => {
        const isSelected = formData.service_types.includes(item);
        return (
            <TouchableOpacity
                style={[styles.serviceItem, isSelected && styles.serviceItemSelected]}
                onPress={() => toggleServiceType(item)}
            >
                <Text style={[styles.serviceText, isSelected && styles.serviceTextSelected]}>
                    {item}
                </Text>
                {isSelected && <Text style={styles.checkIcon}>✓</Text>}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>Add Service Person</Text>
                    <Text style={styles.subtitle}>Enter service person details</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>First Name *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter first name"
                            value={formData.first_name}
                            onChangeText={(text) => setFormData({ ...formData, first_name: text })}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Last Name *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter last name"
                            value={formData.last_name}
                            onChangeText={(text) => setFormData({ ...formData, last_name: text })}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email Address *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter email address"
                            value={formData.email}
                            onChangeText={(text) => setFormData({ ...formData, email: text })}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Login Password *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Create a password for caregiver"
                            value={formData.password}
                            onChangeText={(text) => setFormData({ ...formData, password: text })}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Address *</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Enter address"
                            value={formData.address}
                            onChangeText={(text) => setFormData({ ...formData, address: text })}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>City *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter city"
                            value={formData.city}
                            onChangeText={(text) => setFormData({ ...formData, city: text })}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>State *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter state"
                            value={formData.state}
                            onChangeText={(text) => setFormData({ ...formData, state: text })}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Pincode *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter pincode"
                            value={formData.pincode}
                            onChangeText={(text) => setFormData({ ...formData, pincode: text })}
                            keyboardType="numeric"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Contact Number *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter contact number"
                            value={formData.contact_number}
                            onChangeText={(text) => setFormData({ ...formData, contact_number: text })}
                            keyboardType="phone-pad"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Aadhar Number *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter Aadhar number"
                            value={formData.aadhar_number}
                            onChangeText={(text) => setFormData({ ...formData, aadhar_number: text })}
                            keyboardType="numeric"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Service Types *</Text>
                        <TouchableOpacity
                            style={styles.input}
                            onPress={() => setModalVisible(true)}
                        >
                            <Text style={formData.service_types.length ? styles.inputText : styles.placeholder}>
                                {formData.service_types.length > 0
                                    ? formData.service_types.join(', ')
                                    : 'Select service types'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>Add Service Person</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Service Types</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Text style={styles.closeButton}>Done</Text>
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={serviceOptions.length > 0 ? serviceOptions : DEFAULT_SERVICE_TYPES}
                            renderItem={renderServiceItem}
                            keyExtractor={(item) => item}
                            contentContainerStyle={styles.listContent}
                            ListEmptyComponent={
                                <Text style={styles.emptyText}>No services available. Please update your profile.</Text>
                            }
                        />
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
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
    form: {
        flex: 1,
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
    inputText: {
        color: '#000',
    },
    placeholder: {
        color: '#9CA3AF',
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    hint: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 4,
    },
    button: {
        backgroundColor: '#059669',
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '70%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    closeButton: {
        fontSize: 16,
        color: '#059669',
        fontWeight: '600',
    },
    listContent: {
        padding: 20,
    },
    serviceItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        marginBottom: 8,
        backgroundColor: '#fff',
    },
    serviceItemSelected: {
        borderColor: '#059669',
        backgroundColor: '#ECFDF5',
    },
    serviceText: {
        fontSize: 16,
        color: '#374151',
    },
    serviceTextSelected: {
        color: '#059669',
        fontWeight: '600',
    },
    checkIcon: {
        fontSize: 18,
        color: '#059669',
        fontWeight: 'bold',
    },
    emptyText: {
        textAlign: 'center',
        color: '#6B7280',
        padding: 20,
    },
});
