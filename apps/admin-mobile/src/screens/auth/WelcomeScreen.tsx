import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeScreen({ navigation }: any) {
    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#DC2626', '#EF4444', '#F87171']}
                style={styles.gradient}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <Text style={styles.logo}>🔐</Text>
                        <Text style={styles.title}>Golden Ages</Text>
                        <Text style={styles.subtitle}>Elderly Care Service Platform</Text>
                        <Text style={styles.adminBadge}>Admin Portal</Text>
                    </View>

                    <View style={styles.features}>
                        <FeatureCard
                            icon="👥"
                            title="User Management"
                            description="Manage users, providers, and helpers"
                        />
                        <FeatureCard
                            icon="📊"
                            title="Analytics Dashboard"
                            description="Monitor platform performance"
                        />
                        <FeatureCard
                            icon="⚙️"
                            title="System Control"
                            description="Configure and manage services"
                        />
                    </View>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={() => navigation.navigate('AdminLogin')}
                        >
                            <Text style={styles.primaryButtonText}>Admin Login</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            Authorized personnel only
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
        color: '#FEE2E2',
        textAlign: 'center',
        marginBottom: 10,
    },
    adminBadge: {
        fontSize: 14,
        color: '#fff',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        fontWeight: '600',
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
        color: '#FEE2E2',
        textAlign: 'center',
    },
    buttonContainer: {
        marginTop: 20,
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
        color: '#DC2626',
        fontSize: 18,
        fontWeight: 'bold',
    },
    footer: {
        marginTop: 30,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        color: '#FEE2E2',
        textAlign: 'center',
    },
});
