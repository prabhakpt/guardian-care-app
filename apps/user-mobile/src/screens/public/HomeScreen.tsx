import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<any, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
    const packages = [
        {
            id: 1,
            name: 'Basic Care Package',
            description: 'Essential daily care and assistance for seniors',
            price: '₹15,000/month',
            features: ['Daily health monitoring', 'Meal assistance', 'Medication reminders', 'Companionship'],
        },
        {
            id: 2,
            name: 'Premium Care Package',
            description: 'Comprehensive care with medical support',
            price: '₹25,000/month',
            features: ['24/7 care support', 'Medical assistance', 'Physical therapy', 'Nutrition planning', 'Emergency response'],
        },
        {
            id: 3,
            name: 'Luxury Care Package',
            description: 'Full-service premium care for seniors',
            price: '₹40,000/month',
            features: ['Dedicated caregiver', 'Medical team on-call', 'Specialized therapy', 'Recreational activities', 'Transportation services'],
        },
    ];

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Welcome to Golden Ages</Text>
                <Text style={styles.headerSubtitle}>
                    Premium care services for your loved ones
                </Text>
            </View>

            <View style={styles.aboutSection}>
                <Text style={styles.sectionTitle}>About Golden Ages</Text>
                <Text style={styles.aboutText}>
                    Golden Ages is dedicated to providing exceptional care services for seniors.
                    We offer comprehensive packages designed to ensure comfort, health, and happiness
                    for your loved ones. Our experienced caregivers are committed to delivering
                    personalized care with compassion and professionalism.
                </Text>
            </View>

            <View style={styles.packagesSection}>
                <Text style={styles.sectionTitle}>Our Care Packages</Text>

                {packages.map((pkg) => (
                    <View key={pkg.id} style={styles.packageCard}>
                        <Text style={styles.packageName}>{pkg.name}</Text>
                        <Text style={styles.packagePrice}>{pkg.price}</Text>
                        <Text style={styles.packageDescription}>{pkg.description}</Text>

                        <View style={styles.featuresContainer}>
                            <Text style={styles.featuresTitle}>Features:</Text>
                            {pkg.features.map((feature, index) => (
                                <Text key={index} style={styles.featureItem}>
                                    • {feature}
                                </Text>
                            ))}
                        </View>
                    </View>
                ))}
            </View>

            <View style={styles.ctaSection}>
                <Text style={styles.ctaTitle}>Ready to Get Started?</Text>
                <Text style={styles.ctaText}>
                    Register now to book our services and provide the best care for your loved ones.
                </Text>

                <TouchableOpacity
                    style={styles.registerButton}
                    onPress={() => navigation.navigate('UserRegister')}
                >
                    <Text style={styles.registerButtonText}>Register Now</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.loginButton}
                    onPress={() => navigation.navigate('UserLogin')}
                >
                    <Text style={styles.loginButtonText}>Already have an account? Login</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    For inquiries, contact us at: +91 867687686
                </Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        backgroundColor: '#8B5CF6',
        padding: 30,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#fff',
        textAlign: 'center',
        opacity: 0.9,
    },
    aboutSection: {
        backgroundColor: '#fff',
        padding: 20,
        marginTop: 20,
        marginHorizontal: 15,
        borderRadius: 12,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    aboutText: {
        fontSize: 15,
        color: '#666',
        lineHeight: 22,
    },
    packagesSection: {
        padding: 15,
        marginTop: 10,
    },
    packageCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        marginBottom: 15,
        borderLeftWidth: 4,
        borderLeftColor: '#8B5CF6',
    },
    packageName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    packagePrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#8B5CF6',
        marginBottom: 8,
    },
    packageDescription: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
    },
    featuresContainer: {
        marginTop: 8,
    },
    featuresTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 6,
    },
    featureItem: {
        fontSize: 13,
        color: '#666',
        marginBottom: 4,
        paddingLeft: 8,
    },
    ctaSection: {
        backgroundColor: '#fff',
        padding: 25,
        margin: 15,
        borderRadius: 12,
        alignItems: 'center',
    },
    ctaTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    ctaText: {
        fontSize: 15,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 22,
    },
    registerButton: {
        backgroundColor: '#8B5CF6',
        paddingVertical: 14,
        paddingHorizontal: 40,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
        marginBottom: 12,
    },
    registerButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    loginButton: {
        paddingVertical: 10,
    },
    loginButtonText: {
        color: '#8B5CF6',
        fontSize: 14,
        fontWeight: '600',
    },
    footer: {
        padding: 20,
        alignItems: 'center',
        marginBottom: 20,
    },
    footerText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
});
