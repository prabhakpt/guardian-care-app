import React, { useState } from 'react';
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
} from 'react-native';
import { apiClient } from '../../services/api';

export default function AddServicePersonScreen({ navigation }: any) {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        contact_number: '',
        aadhar_number: '',
        service_types: '',
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (
            !formData.first_name ||
            !formData.last_name ||
            !formData.address ||
            !formData.city ||
            !formData.state ||
            !formData.pincode ||
            !formData.contact_number ||
            !formData.aadhar_number
        ) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            const serviceTypes = formData.service_types
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s);

            await apiClient.post('/api/provider/service-persons', {
                ...formData,
                service_types: serviceTypes,
            });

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
                        <Text style={styles.label}>Service Types</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter service types (comma separated)"
                            value={formData.service_types}
                            onChangeText={(text) => setFormData({ ...formData, service_types: text })}
                        />
                        <Text style={styles.hint}>
                            Example: Nursing, Physiotherapy, Caretaking
                        </Text>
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
});
