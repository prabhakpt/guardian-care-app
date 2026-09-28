import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeScreen({ navigation }: any) {
    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#8B5CF6', '#6366F1', '#3B82F6']}
                style={styles.gradient}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <Text style={styles.logo}>🌟</Text>
                        <Text style={styles.title}>Golden Ages</Text>
                        <Text style={styles.subtitle}>Elderly Care Service Platform</Text>
                    </View>

                    <View style={styles.features}>
                        <FeatureCard
                            icon="👨‍⚕️"
                            title="Trusted Carers"
                            description="Professional and verified caregivers"
                        />
                        <FeatureCard
                            icon="📦"
                            title="Flexible Packages"
                            description="Choose plans that fit your needs"
                        />
                        <FeatureCard
                            icon="🚨"
                            title="Emergency Support"
                            description="24/7 emergency assistance"
                        />
                    </View>

                    <View style={styles.buttonContainer}>
                        <Text style={styles.sectionTitle}>I am a...</Text>

                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={() => navigation.navigate('UserLogin')}
                        >
                            <Text style={styles.primaryButtonText}>User / Family Member</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={() => navigation.navigate('ProviderLogin')}
                        >
                            <Text style={styles.secondaryButtonText}>Service Provider</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={() => navigation.navigate('AdminLogin')}
                        >
                            <Text style={styles.secondaryButtonText}>Administrator</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            By continuing, you agree to our Terms of Service and Privacy Policy
                        </Text>
                    </View>
                </ScrollView>
            </LinearGradient>
        </SafeAreaView>
    );
}

function FeatureCard({ icon, title, description }: any) {
    return (
        <View style={styles.featureCard}>
            <Text style={styles.featureIcon}>{icon}</Text>
            <Text style={styles.featureTitle}>{title}</Text>
            <Text style={styles.featureDescription}>{description}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 30,
    },
    logo: {
        fontSize: 80,
        marginBottom: 10,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#E0E7FF',
        textAlign: 'center',
    },
    features: {
        marginBottom: 30,
    },
    featureCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: 16,
        padding: 20,
        marginBottom: 15,
        alignItems: 'center',
        backdropFilter: 'blur(10px)',
    },
    featureIcon: {
        fontSize: 40,
        marginBottom: 10,
    },
    featureTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    featureDescription: {
        fontSize: 14,
        color: '#E0E7FF',
        textAlign: 'center',
    },
    buttonContainer: {
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
        textAlign: 'center',
    },
    primaryButton: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    primaryButtonText: {
        color: '#8B5CF6',
        fontSize: 18,
        fontWeight: 'bold',
    },
    secondaryButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    secondaryButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    footer: {
        marginTop: 30,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        color: '#E0E7FF',
        textAlign: 'center',
    },
});
