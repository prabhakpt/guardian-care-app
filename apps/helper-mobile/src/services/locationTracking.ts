import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from './api';

const LOCATION_TASK_NAME = 'helper-background-location-task';
const ACTIVE_SERVICE_REQUEST_KEY = 'activeServiceRequestId';

interface LocationData {
    latitude: number;
    longitude: number;
    heading?: number | null;
    speed?: number | null;
    accuracy?: number | null;
}

TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }: any) => {
    if (error) {
        console.error('Background location task error:', error);
        return;
    }

    if (data) {
        const { locations } = data as { locations: Location.LocationObject[] };
        if (locations && locations.length > 0) {
            const location = locations[0];

            try {
                const serviceRequestId = await AsyncStorage.getItem(ACTIVE_SERVICE_REQUEST_KEY);

                await sendLocationToServer({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                    heading: location.coords.heading,
                    speed: location.coords.speed,
                    accuracy: location.coords.accuracy,
                    serviceRequestId: serviceRequestId || undefined,
                });
            } catch (err) {
                console.error('Failed to send background location:', err);
            }
        }
    }
});

async function sendLocationToServer(locationData: LocationData & { serviceRequestId?: string }) {
    try {
        await apiClient.post('/api/tracking/location', {
            latitude: locationData.latitude,
            longitude: locationData.longitude,
            heading: locationData.heading ?? undefined,
            speed: locationData.speed ?? undefined,
            accuracy: locationData.accuracy ?? undefined,
            serviceRequestId: locationData.serviceRequestId,
        });
    } catch (error) {
        console.error('Error sending location to server:', error);
        throw error;
    }
}

export async function requestLocationPermissions(): Promise<boolean> {
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus !== 'granted') {
        console.error('Foreground location permission denied');
        return false;
    }

    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    if (backgroundStatus !== 'granted') {
        console.warn('Background location permission denied - tracking will only work in foreground');
    }

    return true;
}

export async function startLocationTracking(serviceRequestId: string): Promise<void> {
    const hasPermission = await requestLocationPermissions();
    if (!hasPermission) {
        throw new Error('Location permissions not granted');
    }

    await AsyncStorage.setItem(ACTIVE_SERVICE_REQUEST_KEY, serviceRequestId);

    const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
    if (hasStarted) {
        console.log('Location tracking already started');
        return;
    }

    await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.High,
        timeInterval: 10000,
        distanceInterval: 10,
        foregroundService: {
            notificationTitle: 'Golden Ages - On the Way',
            notificationBody: 'Sharing your location with the user',
            notificationColor: '#F59E0B',
        },
        pausesUpdatesAutomatically: false,
        showsBackgroundLocationIndicator: true,
    });

    console.log('Location tracking started');
}

export async function stopLocationTracking(): Promise<void> {
    try {
        const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
        if (hasStarted) {
            await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
            console.log('Location tracking stopped');
        }
    } catch (error) {
        console.error('Error stopping location tracking:', error);
    }

    await AsyncStorage.removeItem(ACTIVE_SERVICE_REQUEST_KEY);
}

export async function isTrackingActive(): Promise<boolean> {
    try {
        return await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
    } catch (error) {
        return false;
    }
}

export async function getCurrentLocation(): Promise<LocationData> {
    const hasPermission = await requestLocationPermissions();
    if (!hasPermission) {
        throw new Error('Location permissions not granted');
    }

    const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
    });

    return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        heading: location.coords.heading,
        speed: location.coords.speed,
        accuracy: location.coords.accuracy,
    };
}

export async function sendCurrentLocation(serviceRequestId: string): Promise<void> {
    const location = await getCurrentLocation();
    await sendLocationToServer({
        ...location,
        serviceRequestId,
    });
}

export async function startJourney(serviceRequestId: string): Promise<any> {
    await startLocationTracking(serviceRequestId);

    const response = await apiClient.post(`/api/tracking/start-journey/${serviceRequestId}`);
    return response.data;
}

export async function markArrived(serviceRequestId: string): Promise<any> {
    await stopLocationTracking();

    const response = await apiClient.post(`/api/tracking/arrived/${serviceRequestId}`);
    return response.data;
}

export async function getAssignments(): Promise<any[]> {
    const response = await apiClient.get('/api/tracking/assignments');
    return response.data;
}
