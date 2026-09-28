import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
    Modal,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';

const SERVICE_OPTIONS = [
    'Nursing',
    'Physiotherapy',
    'Caretaking',
    'Baby Sitting',
    'Elderly Care',
    'House Keeping',
    'Cook',
    'Maid',
];

export default function ProviderRegisterScreen({ navigation }: any) {
    const [formData, setFormData] = useState({
        company_name: '',
        email: '',
        contact_numbers: '',
        password: '',
        confirmPassword: '',
        address: '',
        services: [] as string[],
    });
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const { register } = useAuth();

    const handleRegister = async () => {
        if (!formData.company_name || !formData.email || !formData.password || !formData.services.length) {
            Alert.alert('Error', 'Please fill in all required fields including services');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            const contactNumbers = formData.contact_numbers
                .split(',')
                .map(num => num.trim())
                .filter(num => num);

            await register({
                company_name: formData.company_name,
                email: formData.email,
                contact_numbers: contactNumbers,
                password: formData.password,
                address: formData.address,
                services: formData.services,
            }, 'provider');

            Alert.alert(
                'Registration Successful',
                'Your account has been created and is pending admin approval. You will be notified once approved.',
                [{ text: 'OK', onPress: () => navigation.navigate('ProviderLogin') }]
            );
        } catch (error: any) {
            Alert.alert('Registration Failed', error.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleService = (service: string) => {
        setFormData((prev) => {
            const exists = prev.services.includes(service);
            if (exists) {
                return {
                    ...prev,
                    services: prev.services.filter(s => s !== service),
                };
            } else {
                return {
                    ...prev,
                    services: [...prev.services, service],
                };
            }
        });
    };

    const renderServiceItem = ({ item }: { item: string }) => {
        const isSelected = formData.services.includes(item);
        return (
            <TouchableOpacity
                style={[styles.serviceItem, isSelected && styles.serviceItemSelected]}
                onPress={() => toggleService(item)}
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
                    <Text style={styles.title}>Provider Registration</Text>
                    <Text style={styles.subtitle}>Join as a service provider</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Company Name *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter company name"
                            value={formData.company_name}
                            onChangeText={(text) => setFormData({ ...formData, company_name: text })}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="company@example.com"
                            value={formData.email}
                            onChangeText={(text) => setFormData({ ...formData, email: text })}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Contact Numbers</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter numbers separated by commas"
                            value={formData.contact_numbers}
                            onChangeText={(text) => setFormData({ ...formData, contact_numbers: text })}
                            keyboardType="phone-pad"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Address</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Enter company address"
                            value={formData.address}
                            onChangeText={(text) => setFormData({ ...formData, address: text })}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Services Offered *</Text>
                        <TouchableOpacity
                            style={styles.input}
                            onPress={() => setModalVisible(true)}
                        >
                            <Text style={formData.services.length ? styles.inputText : styles.placeholder}>
                                {formData.services.length > 0
                                    ? formData.services.join(', ')
                                    : 'Select services'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Create a password"
                            value={formData.password}
                            onChangeText={(text) => setFormData({ ...formData, password: text })}
                            secureTextEntry
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Confirm Password *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm your password"
                            value={formData.confirmPassword}
                            onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>Register</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>Already registered? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('ProviderLogin')}>
                            <Text style={styles.loginLink}>Sign In</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Select Services</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <Text style={styles.closeButton}>Done</Text>
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={SERVICE_OPTIONS}
                                renderItem={renderServiceItem}
                                keyExtractor={(item) => item}
                                contentContainerStyle={styles.listContent}
                            />
                        </View>
                    </View>
                </Modal>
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
        marginTop: 20,
        marginBottom: 30,
    },
    title: {
        fontSize: 32,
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
    button: {
        backgroundColor: '#059669',
        borderRadius: 8,
        padding: 16,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 20,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loginText: {
        color: '#6B7280',
        fontSize: 14,
    },
    loginLink: {
        color: '#059669',
        fontSize: 14,
        fontWeight: '600',
    },
    inputText: {
        color: '#000',
    },
    placeholder: {
        color: '#9CA3AF',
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
        paddingBottom: 40,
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
});
