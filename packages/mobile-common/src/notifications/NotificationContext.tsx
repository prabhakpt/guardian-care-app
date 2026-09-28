import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import { Platform, AppState, AppStateStatus } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { io, Socket } from 'socket.io-client';
import {
  Notification,
  NotificationContextType,
  NotificationProviderProps,
  SocketNotificationPayload,
} from './types';

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    priority: Notifications.AndroidNotificationPriority.HIGH,
  }),
});

export function NotificationProvider({
  children,
  apiUrl,
  userType,
  onNotificationPress,
}: NotificationProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();
  const appState = useRef(AppState.currentState);

  // Register for push notifications
  const registerForPushNotifications = useCallback(async () => {
    if (!Device.isDevice) {
      console.log('Push notifications require a physical device');
      return null;
    }

    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Push notification permission not granted');
        return null;
      }

      // Get the Expo push token
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: process.env.EXPO_PROJECT_ID,
      });

      const token = tokenData.data;

      // Setup Android notification channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(
          'golden_ages_notifications',
          {
            name: 'Golden Ages',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#4F46E5',
            sound: 'default',
          }
        );
      }

      return token;
    } catch (error) {
      console.error('Error registering for push notifications:', error);
      return null;
    }
  }, []);

  // Register device token with backend
  const registerDeviceToken = useCallback(
    async (fcmToken: string) => {
      try {
        const authToken = await SecureStore.getItemAsync('token');
        if (!authToken) return;

        const response = await fetch(`${apiUrl}/api/notifications/device-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            fcmToken,
            deviceType: Platform.OS,
            appType: userType,
          }),
        });

        if (!response.ok) {
          console.error('Failed to register device token');
        }
      } catch (error) {
        console.error('Error registering device token:', error);
      }
    },
    [apiUrl, userType]
  );

  // Connect to WebSocket
  const connectSocket = useCallback(async () => {
    const token = await SecureStore.getItemAsync('token');
    if (!token) {
      console.log('No auth token, skipping socket connection');
      return;
    }

    // Extract base URL without /api
    const socketUrl = apiUrl.replace('/api', '').replace(':3000', ':3001');

    const newSocket = io(`${socketUrl}/notifications`, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Socket connected');
    });

    newSocket.on('disconnect', (reason) => {
      setIsConnected(false);
      console.log('Socket disconnected:', reason);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
    });

    newSocket.on('connected', (data) => {
      console.log('Socket authenticated:', data);
    });

    newSocket.on('notification', (payload: SocketNotificationPayload) => {
      const newNotification: Notification = {
        id: payload.id,
        type: payload.type,
        title: payload.title,
        body: payload.body,
        data: payload.data,
        is_read: false,
        created_at: payload.createdAt,
      };

      setNotifications((prev) => [newNotification, ...prev]);
      setUnreadCount((prev) => prev + 1);

      // Show local notification if app is in foreground
      Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data,
          sound: true,
        },
        trigger: null,
      });
    });

    newSocket.on('new_service_request', (data) => {
      if (userType === 'provider') {
        Notifications.scheduleNotificationAsync({
          content: {
            title: 'New Service Request',
            body: `${data.userName} needs ${data.serviceType}`,
            data: { type: 'service_request', ...data },
            sound: true,
          },
          trigger: null,
        });
      }
    });

    newSocket.on('status_update', (data) => {
      if (userType === 'user') {
        Notifications.scheduleNotificationAsync({
          content: {
            title: data.title,
            body: data.body,
            data: { type: 'status_update', ...data },
            sound: true,
          },
          trigger: null,
        });
      }
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [apiUrl, userType]);

  // Fetch notifications from API
  const refreshNotifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const token = await SecureStore.getItemAsync('token');
      if (!token) return;

      const response = await fetch(`${apiUrl}/api/notifications?limit=50`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
        }
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  // Mark notification as read
  const markAsRead = useCallback(
    async (id: string) => {
      try {
        const token = await SecureStore.getItemAsync('token');
        if (!token) return;

        // Optimistic update
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));

        // Also notify socket
        socket?.emit('mark_read', { notificationId: id });

        await fetch(`${apiUrl}/api/notifications/${id}/read`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (error) {
        console.error('Error marking notification as read:', error);
        // Revert on error
        refreshNotifications();
      }
    },
    [apiUrl, socket, refreshNotifications]
  );

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) return;

      // Optimistic update
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);

      await fetch(`${apiUrl}/api/notifications/mark-all-read`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      refreshNotifications();
    }
  }, [apiUrl, refreshNotifications]);

  // Handle notification tap
  const handleNotificationResponse = useCallback(
    (response: Notifications.NotificationResponse) => {
      const data = response.notification.request.content.data;
      if (onNotificationPress && data) {
        onNotificationPress(data as unknown as Notification);
      }
    },
    [onNotificationPress]
  );

  // Initialize
  useEffect(() => {
    const init = async () => {
      // Register for push notifications
      const pushToken = await registerForPushNotifications();
      if (pushToken) {
        await registerDeviceToken(pushToken);
      }

      // Connect to socket
      await connectSocket();

      // Fetch initial notifications
      await refreshNotifications();
    };

    init();

    // Setup notification listeners
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log('Notification received:', notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener(
        handleNotificationResponse
      );

    // Handle app state changes
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          // App came to foreground - refresh and reconnect
          refreshNotifications();
          if (!socket?.connected) {
            connectSocket();
          }
        }
        appState.current = nextAppState;
      }
    );

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
      subscription.remove();
      socket?.disconnect();
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        isConnected,
        isLoading,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      'useNotifications must be used within a NotificationProvider'
    );
  }
  return context;
}

export { NotificationContext };
