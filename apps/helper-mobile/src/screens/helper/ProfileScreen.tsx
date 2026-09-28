import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
    Switch,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../services/api';

interface HelperProfile {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    service_types: string[];
    rating: number;
    is_active: boolean;
    photo_url: string | null;
}

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const [profile, setProfile] = useState<HelperProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [contactNumber, setContactNumber] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [pincode, setPincode] = useState('');
    const [isAvailable, setIsAvailable] = useState(true);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const response = await apiClient.get('/api/helper/profile');
            const data = response.data;
            setProfile(data);
            setFirstName(data.first_name || '');
            setLastName(data.last_name || '');
            setContactNumber(data.contact_number || '');
            setAddress(data.address || '');
            setCity(data.city || '');
            setState(data.state || '');
            setPincode(data.pincode || '');
            setIsAvailable(data.is_active);
        } catch (error) {
            console.error('Failed to load profile:', error);
            Alert.alert('Error', 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!firstName.trim() || !lastName.trim()) {
            Alert.alert('Error', 'First name and last name are required');
            return;
        }

        setSaving(true);
        try {
            await apiClient.put('/api/helper/profile', {
                first_name: firstName,
                last_name: lastName,
                contact_number: contactNumber,
                address,
                city,
                state,
                pincode,
                is_active: isAvailable,
            });
            Alert.alert('Success', 'Profile updated successfully');
            setIsEditing(false);
            loadProfile();
        } catch (error) {
            console.error('Failed to update profile:', error);
            Alert.alert('Error', 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        if (profile) {
            setFirstName(profile.first_name || '');
            setLastName(profile.last_name || '');
            setContactNumber(profile.contact_number || '');
            setAddress(profile.address || '');
            setCity(profile.city || '');
            setState(profile.state || '');
            setPincode(profile.pincode || '');
            setIsAvailable(profile.is_active);
        }
        setIsEditing(false);
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout },
        ]);
    };

    const renderStars = (rating: number) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Text key={i} style={[styles.star, i <= Math.round(rating) ? styles.starFilled : styles.starEmpty]}>
                    ★
                </Text>,
            );
        }
        return <View style={styles.starsRow}>{stars}</View>;
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#F59E0B" />
                <Text style={styles.loadingText}>Loading profile...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.headerCard}>
                <View style={styles.avatarContainer}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {firstName.charAt(0)}
                            {lastName.charAt(0)}
                        </Text>
                    </View>
                    <View
                        style={[styles.statusIndicator, isAvailable ? styles.statusOnline : styles.statusOffline]}
                    />
                </View>
                <Text style={styles.name}>
                    {firstName} {lastName}
                </Text>
                <Text style={styles.email}>{profile?.email}</Text>
                <View style={styles.ratingContainer}>
                    {renderStars(profile?.rating || 5)}
                    <Text style={styles.ratingText}>{(profile?.rating || 5).toFixed(1)}</Text>
                </View>
            </View>

            <View style={styles.availabilityCard}>
                <View style={styles.availabilityRow}>
                    <View>
                        <Text style={styles.availabilityTitle}>Availability Status</Text>
                        <Text style={styles.availabilitySubtitle}>
                            {isAvailable ? 'You are available for assignments' : 'You are not taking assignments'}
                        </Text>
                    </View>
                    <Switch
                        value={isAvailable}
                        onValueChange={setIsAvailable}
                        trackColor={{ false: '#D1D5DB', true: '#BBF7D0' }}
                        thumbColor={isAvailable ? '#22C55E' : '#9CA3AF'}
                        disabled={!isEditing}
                    />
                </View>
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Personal Information</Text>
                    {!isEditing && (
                        <TouchableOpacity onPress={() => setIsEditing(true)}>
                            <Text style={styles.editButton}>Edit</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.formCard}>
                    <View style={styles.formRow}>
                        <View style={styles.formField}>
                            <Text style={styles.fieldLabel}>First Name</Text>
                            <TextInput
                                style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
                                value={firstName}
                                onChangeText={setFirstName}
                                editable={isEditing}
                                placeholder="First name"
                            />
                        </View>
                        <View style={styles.formField}>
                            <Text style={styles.fieldLabel}>Last Name</Text>
                            <TextInput
                                style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
                                value={lastName}
                                onChangeText={setLastName}
                                editable={isEditing}
                                placeholder="Last name"
                            />
                        </View>
                    </View>

                    <View style={styles.formFieldFull}>
                        <Text style={styles.fieldLabel}>Contact Number</Text>
                        <TextInput
                            style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
                            value={contactNumber}
                            onChangeText={setContactNumber}
                            editable={isEditing}
                            placeholder="Phone number"
                            keyboardType="phone-pad"
                        />
                    </View>

                    <View style={styles.formFieldFull}>
                        <Text style={styles.fieldLabel}>Address</Text>
                        <TextInput
                            style={[styles.fieldInput, styles.multilineInput, !isEditing && styles.fieldInputDisabled]}
                            value={address}
                            onChangeText={setAddress}
                            editable={isEditing}
                            placeholder="Street address"
                            multiline
                            numberOfLines={2}
                        />
                    </View>

                    <View style={styles.formRow}>
                        <View style={styles.formField}>
                            <Text style={styles.fieldLabel}>City</Text>
                            <TextInput
                                style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
                                value={city}
                                onChangeText={setCity}
                                editable={isEditing}
                                placeholder="City"
                            />
                        </View>
                        <View style={styles.formField}>
                            <Text style={styles.fieldLabel}>State</Text>
                            <TextInput
                                style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
                                value={state}
                                onChangeText={setState}
                                editable={isEditing}
                                placeholder="State"
                            />
                        </View>
                    </View>

                    <View style={styles.formFieldFull}>
                        <Text style={styles.fieldLabel}>Pincode</Text>
                        <TextInput
                            style={[styles.fieldInput, !isEditing && styles.fieldInputDisabled]}
                            value={pincode}
                            onChangeText={setPincode}
                            editable={isEditing}
                            placeholder="Pincode"
                            keyboardType="number-pad"
                        />
                    </View>
                </View>

                {isEditing && (
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.actionButton, styles.cancelButton]}
                            onPress={handleCancel}
                            disabled={saving}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionButton, styles.saveButton]}
                            onPress={handleSave}
                            disabled={saving}
                        >
                            {saving ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {profile?.service_types && profile.service_types.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Service Types</Text>
                    <View style={styles.serviceTypesCard}>
                        <View style={styles.serviceTypesContainer}>
                            {profile.service_types.map((type, index) => (
                                <View key={index} style={styles.serviceTypeBadge}>
                                    <Text style={styles.serviceTypeText}>{type}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>
            )}

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>

            <View style={styles.bottomPadding} />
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
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6B7280',
    },
    headerCard: {
        backgroundColor: '#F59E0B',
        paddingTop: 30,
        paddingBottom: 30,
        alignItems: 'center',
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 12,
    },
    avatar: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#F59E0B',
        fontSize: 32,
        fontWeight: 'bold',
    },
    statusIndicator: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 3,
        borderColor: '#F59E0B',
    },
    statusOnline: {
        backgroundColor: '#22C55E',
    },
    statusOffline: {
        backgroundColor: '#9CA3AF',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: '#FEF3C7',
        marginBottom: 12,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    starsRow: {
        flexDirection: 'row',
    },
    star: {
        fontSize: 18,
        marginRight: 2,
    },
    starFilled: {
        color: '#fff',
    },
    starEmpty: {
        color: '#FCD34D',
    },
    ratingText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginLeft: 8,
    },
    availabilityCard: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginTop: -20,
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    availabilityRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    availabilityTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    availabilitySubtitle: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },
    section: {
        marginTop: 20,
        paddingHorizontal: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    editButton: {
        fontSize: 14,
        fontWeight: '600',
        color: '#F59E0B',
    },
    formCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    formRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    formField: {
        flex: 1,
    },
    formFieldFull: {
        marginBottom: 16,
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '500',
        color: '#6B7280',
        marginBottom: 6,
    },
    fieldInput: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
        color: '#1F2937',
    },
    fieldInputDisabled: {
        backgroundColor: '#F3F4F6',
        color: '#4B5563',
    },
    multilineInput: {
        minHeight: 60,
        textAlignVertical: 'top',
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#4B5563',
    },
    saveButton: {
        backgroundColor: '#F59E0B',
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    serviceTypesCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    serviceTypesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    serviceTypeBadge: {
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    serviceTypeText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#D97706',
    },
    logoutButton: {
        marginHorizontal: 16,
        marginTop: 30,
        backgroundColor: '#FEE2E2',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    logoutButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#DC2626',
    },
    bottomPadding: {
        height: 40,
    },
});
