export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  is_read: boolean;
  read_at?: string;
  created_at: string;
  reference_type?: string;
  reference_id?: string;
}

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isConnected: boolean;
  isLoading: boolean;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

export interface NotificationProviderProps {
  children: React.ReactNode;
  apiUrl: string;
  userType: 'user' | 'provider' | 'helper';
  onNotificationPress?: (notification: Notification) => void;
}

export type NotificationType =
  | 'service_request'
  | 'status_update'
  | 'helper_assigned'
  | 'payment'
  | 'system';

export interface SocketNotificationPayload {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  createdAt: string;
}

export interface NewServiceRequestPayload {
  type: 'new_service_request';
  serviceRequestId: string;
  userName: string;
  serviceType: string;
  userLocation: string;
  createdAt: string;
}

export interface StatusUpdatePayload {
  serviceRequestId: string;
  status: string;
  title: string;
  body: string;
  helperId?: string;
  timestamp: string;
}

export interface LocationUpdatePayload {
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
  timestamp: string;
  eta?: number;
}
