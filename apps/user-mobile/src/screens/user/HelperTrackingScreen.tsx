import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Linking,
    Image,
    Alert,
    Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { sseClient, fetchTrackingDetails } from '../../services/sseClient';

const { width, height } = Dimensions.get('window');

interface HelperLocation {
    latitude: number;
    longitude: number;
    heading?: number;
    timestamp?: string;
}

interface TrackingData {
    serviceRequest: {
        id: string;
        status: string;
        helper_started_at: string;
        service: {
            title: string;
            short_description: string;
        };
    };
    helper: {
        id: string;
        first_name: string;
        last_name: string;
        photo_url?: string;
        contact_number: string;
        rating: number;
    } | null;
    userLocation: {
        latitude: number | null;
        longitude: number | null;
        address: string | null;
    };
    helperLocation: HelperLocation | null;
    eta: {
        distanceKm: number;
        etaMinutes: number;
    } | null;
}

export default function HelperTrackingScreen({ route, navigation }: any) {
    const { serviceRequestId } = route.params;
    const mapRef = useRef<MapView>(null);

    const [trackingData, setTrackingData] = useState<TrackingData | null>(null);
    const [helperLocation, setHelperLocation] = useState<HelperLocation | null>(null);
    const [eta, setEta] = useState<{ distanceKm: number; etaMinutes: number } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');

    useEffect(() => {
        loadTrackingData();
        connectToSSE();

        return () => {
            sseClient.disconnect();
        };
    }, []);

    const loadTrackingData = async () => {
        try {
            const data = await fetchTrackingDetails(serviceRequestId);
            setTrackingData(data);

            if (data.helperLocation) {
                setHelperLocation(data.helperLocation);
            }
            if (data.eta) {
                setEta(data.eta);
            }
        } catch (error) {
            console.error('Failed to load tracking data:', error);
            Alert.alert('Error', 'Failed to load tracking information');
        } finally {
            setIsLoading(false);
        }
    };

    const connectToSSE = async () => {
        try {
            await sseClient.connect(serviceRequestId);
            setConnectionStatus('connected');

            sseClient.addListener('tracking-update', (message) => {
                if (message.type === 'location') {
                    const locationData = message.data;
                    setHelperLocation({
                        latitude: locationData.latitude,
                        longitude: locationData.longitude,
                        heading: locationData.heading,
                        timestamp: locationData.timestamp,
                    });

                    if (locationData.eta) {
                        setEta(locationData.eta);
                    }

                    animateToFitMarkers(locationData);
                } else if (message.type === 'status') {
                    if (message.data.status === 'in_progress') {
                        Alert.alert(
                            'Helper Arrived!',
                            'Your helper has arrived at your location.',
                            [{ text: 'OK', onPress: () => navigation.goBack() }],
                        );
                    } else if (message.data.error === 'connection_failed') {
                        setConnectionStatus('error');
                    }
                }
            });
        } catch (error) {
            console.error('SSE connection error:', error);
            setConnectionStatus('error');
        }
    };

    const animateToFitMarkers = (newHelperLocation: HelperLocation) => {
        if (mapRef.current && trackingData?.userLocation?.latitude && trackingData?.userLocation?.longitude) {
            mapRef.current.fitToCoordinates(
                [
                    { latitude: newHelperLocation.latitude, longitude: newHelperLocation.longitude },
                    { latitude: trackingData.userLocation.latitude, longitude: trackingData.userLocation.longitude },
                ],
                {
                    edgePadding: { top: 100, right: 50, bottom: 250, left: 50 },
                    animated: true,
                },
            );
        }
    };

    const handleCallHelper = () => {
        if (trackingData?.helper?.contact_number) {
            Linking.openURL(`tel:${trackingData.helper.contact_number}`);
        } else {
            Alert.alert('Unable to Call', 'Helper contact number is not available.');
        }
    };

    const formatETA = (minutes: number) => {
        if (minutes < 1) return 'Less than 1 min';
        if (minutes < 60) return `${Math.round(minutes)} min`;
        const hours = Math.floor(minutes / 60);
        const mins = Math.round(minutes % 60);
        return `${hours}h ${mins}m`;
    };

    const getInitialRegion = (): Region => {
        if (trackingData?.userLocation?.latitude && trackingData?.userLocation?.longitude) {
            return {
                latitude: trackingData.userLocation.latitude,
                longitude: trackingData.userLocation.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
            };
        }
        return {
            latitude: 20.5937,
            longitude: 78.9629,
            latitudeDelta: 10,
            longitudeDelta: 10,
        };
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#8B5CF6" />
                <Text style={styles.loadingText}>Loading tracking data...</Text>
            </View>
        );
    }

    if (!trackingData) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorTitle}>Unable to Load</Text>
                <Text style={styles.errorText}>Could not load tracking information.</Text>
                <TouchableOpacity style={styles.retryButton} onPress={loadTrackingData}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                initialRegion={getInitialRegion()}
                showsUserLocation={false}
                showsMyLocationButton={false}
                showsCompass={true}
            >
                {trackingData.userLocation?.latitude && trackingData.userLocation?.longitude && (
                    <Marker
                        coordinate={{
                            latitude: trackingData.userLocation.latitude,
                            longitude: trackingData.userLocation.longitude,
                        }}
                        title="Your Location"
                        description={trackingData.userLocation.address || undefined}
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.homeMarker}>
                            <Text style={styles.homeMarkerIcon}>home</Text>
                        </View>
                    </Marker>
                )}

                {helperLocation && (
                    <Marker
                        coordinate={{
                            latitude: helperLocation.latitude,
                            longitude: helperLocation.longitude,
                        }}
                        title={
                            trackingData.helper
                                ? `${trackingData.helper.first_name} ${trackingData.helper.last_name}`
                                : 'Helper'
                        }
                        rotation={helperLocation.heading || 0}
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.helperMarker}>
                            <Text style={styles.helperMarkerIcon}>directions_car</Text>
                        </View>
                    </Marker>
                )}
            </MapView>

            {connectionStatus === 'error' && (
                <View style={styles.connectionBanner}>
                    <Text style={styles.connectionBannerText}>Connection lost. Reconnecting...</Text>
                </View>
            )}

            {connectionStatus === 'connecting' && (
                <View style={styles.connectingBanner}>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.connectingBannerText}>Connecting to live tracking...</Text>
                </View>
            )}

            <View style={styles.bottomPanel}>
                {eta && (
                    <View style={styles.etaCard}>
                        <View style={styles.etaMain}>
                            <Text style={styles.etaLabel}>Arriving in</Text>
                            <Text style={styles.etaTime}>{formatETA(eta.etaMinutes)}</Text>
                        </View>
                        <View style={styles.etaDivider} />
                        <View style={styles.etaDistance}>
                            <Text style={styles.distanceLabel}>Distance</Text>
                            <Text style={styles.distanceValue}>{eta.distanceKm.toFixed(1)} km</Text>
                        </View>
                    </View>
                )}

                {trackingData.helper && (
                    <View style={styles.helperCard}>
                        <View style={styles.helperInfo}>
                            {trackingData.helper.photo_url ? (
                                <Image source={{ uri: trackingData.helper.photo_url }} style={styles.helperPhoto} />
                            ) : (
                                <View style={styles.helperPhotoPlaceholder}>
                                    <Text style={styles.helperInitial}>
                                        {trackingData.helper.first_name.charAt(0)}
                                    </Text>
                                </View>
                            )}
                            <View style={styles.helperDetails}>
                                <Text style={styles.helperName}>
                                    {trackingData.helper.first_name} {trackingData.helper.last_name}
                                </Text>
                                <View style={styles.ratingContainer}>
                                    <Text style={styles.ratingStar}>star</Text>
                                    <Text style={styles.ratingText}>{trackingData.helper.rating.toFixed(1)}</Text>
                                </View>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.callButton} onPress={handleCallHelper}>
                            <Text style={styles.callIcon}>call</Text>
                            <Text style={styles.callText}>Call</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <View style={styles.statusMessage}>
                    <Text style={styles.statusIcon}>directions_car</Text>
                    <Text style={styles.statusText}>
                        {trackingData.helper
                            ? `${trackingData.helper.first_name} is on the way to your location`
                            : 'Your helper is on the way'}
                    </Text>
                </View>

                <Text style={styles.serviceInfo}>
                    Service: {trackingData.serviceRequest.service.title}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#6B7280',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        padding: 20,
    },
    errorTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 8,
    },
    errorText: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 20,
        textAlign: 'center',
    },
    retryButton: {
        backgroundColor: '#8B5CF6',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    map: {
        width: width,
        height: height,
    },
    homeMarker: {
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 25,
        borderWidth: 3,
        borderColor: '#10B981',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    homeMarkerIcon: {
        fontSize: 20,
        color: '#10B981',
    },
    helperMarker: {
        backgroundColor: '#8B5CF6',
        padding: 12,
        borderRadius: 25,
        borderWidth: 3,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    helperMarkerIcon: {
        fontSize: 20,
        color: '#fff',
    },
    connectionBanner: {
        position: 'absolute',
        top: 10,
        left: 10,
        right: 10,
        backgroundColor: '#FEE2E2',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    connectionBannerText: {
        color: '#DC2626',
        fontSize: 14,
        fontWeight: '500',
    },
    connectingBanner: {
        position: 'absolute',
        top: 10,
        left: 10,
        right: 10,
        backgroundColor: '#3B82F6',
        padding: 12,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    connectingBannerText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 8,
    },
    bottomPanel: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        paddingBottom: 34,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 10,
    },
    etaCard: {
        flexDirection: 'row',
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        alignItems: 'center',
    },
    etaMain: {
        flex: 1,
    },
    etaLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 4,
    },
    etaTime: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    etaDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#D1D5DB',
        marginHorizontal: 16,
    },
    etaDistance: {
        alignItems: 'flex-end',
    },
    distanceLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 4,
    },
    distanceValue: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1F2937',
    },
    helperCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    helperInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    helperPhoto: {
        width: 56,
        height: 56,
        borderRadius: 28,
    },
    helperPhotoPlaceholder: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#8B5CF6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    helperInitial: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    helperDetails: {
        marginLeft: 12,
        flex: 1,
    },
    helperName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    ratingStar: {
        fontSize: 16,
        color: '#FBBF24',
    },
    ratingText: {
        fontSize: 14,
        color: '#6B7280',
        marginLeft: 4,
    },
    callButton: {
        backgroundColor: '#10B981',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 12,
    },
    callIcon: {
        fontSize: 20,
        color: '#fff',
        marginRight: 8,
    },
    callText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    statusMessage: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EDE9FE',
        padding: 14,
        borderRadius: 10,
        marginBottom: 8,
    },
    statusIcon: {
        fontSize: 18,
        color: '#7C3AED',
        marginRight: 8,
    },
    statusText: {
        fontSize: 15,
        color: '#5B21B6',
        fontWeight: '500',
    },
    serviceInfo: {
        textAlign: 'center',
        fontSize: 13,
        color: '#9CA3AF',
    },
});
