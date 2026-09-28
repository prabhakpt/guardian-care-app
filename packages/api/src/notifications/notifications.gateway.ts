import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

interface AuthenticatedSocket extends Socket {
  data: {
    user?: {
      userId?: string;
      providerId?: string;
      helperId?: string;
      email?: string;
      role?: string;
    };
  };
}

export interface NotificationPayload {
  id: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  createdAt: Date;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);

  constructor(private readonly jwtService: JwtService) {}

  async afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');

    // Optional: Setup Redis adapter for horizontal scaling
    // Uncomment when deploying multiple instances
    /*
    try {
      const { createAdapter } = await import('@socket.io/redis-adapter');
      const { createClient } = await import('redis');

      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      const pubClient = createClient({ url: redisUrl });
      const subClient = pubClient.duplicate();

      await Promise.all([pubClient.connect(), subClient.connect()]);
      server.adapter(createAdapter(pubClient, subClient));

      this.logger.log('Redis adapter configured for Socket.io');
    } catch (error) {
      this.logger.warn('Redis adapter not configured:', error.message);
    }
    */
  }

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth.token ||
        client.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        this.logger.warn(`Client ${client.id} connection rejected: No token`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET,
      });

      // Store user info on socket
      client.data.user = {
        userId: payload.userId || payload.sub,
        providerId: payload.providerId,
        helperId: payload.helperId,
        email: payload.email,
        role: payload.role,
      };

      // Join room based on user type
      const roomId = this.getRoomId(client.data.user);
      client.join(roomId);

      // Also join a general room for their role
      if (payload.providerId) {
        client.join('providers');
      }
      if (payload.helperId) {
        client.join('helpers');
      }
      if (payload.userId && !payload.providerId && !payload.helperId) {
        client.join('users');
      }

      this.logger.log(
        `Client connected: ${client.id}, Room: ${roomId}, Role: ${payload.role || 'unknown'}`,
      );

      // Send connection acknowledgment
      client.emit('connected', {
        message: 'Connected to notifications',
        roomId,
      });
    } catch (error) {
      this.logger.warn(
        `Client ${client.id} connection rejected: ${error.message}`,
      );
      client.emit('error', { message: 'Authentication failed' });
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // Send notification to specific user/provider/helper
  sendNotification(
    recipientType: string,
    recipientId: string,
    notification: NotificationPayload,
  ) {
    const roomId = `${recipientType}:${recipientId}`;
    this.server.to(roomId).emit('notification', notification);
    this.logger.debug(`Notification sent to room: ${roomId}`);
  }

  // Broadcast to all providers (for new service requests)
  broadcastToProviders(notification: any) {
    this.server.to('providers').emit('new_service_request', notification);
    this.logger.debug('Broadcast sent to all providers');
  }

  // Broadcast status update to specific user
  sendStatusUpdate(userId: string, update: any) {
    const roomId = `user:${userId}`;
    this.server.to(roomId).emit('status_update', update);
    this.logger.debug(`Status update sent to user: ${userId}`);
  }

  // Send location update for tracking
  sendLocationUpdate(serviceRequestId: string, location: any) {
    const roomId = `tracking:${serviceRequestId}`;
    this.server.to(roomId).emit('location_update', location);
  }

  private getRoomId(user: AuthenticatedSocket['data']['user']): string {
    if (user?.providerId) return `provider:${user.providerId}`;
    if (user?.helperId) return `helper:${user.helperId}`;
    if (user?.userId) return `user:${user.userId}`;
    return 'unknown';
  }

  @SubscribeMessage('mark_read')
  async handleMarkRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { notificationId: string },
  ) {
    this.logger.debug(
      `Mark read request from ${client.id}: ${data.notificationId}`,
    );
    // The actual DB update is handled by the controller/service
    return { success: true, notificationId: data.notificationId };
  }

  @SubscribeMessage('join_tracking')
  async handleJoinTracking(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { serviceRequestId: string },
  ) {
    const roomId = `tracking:${data.serviceRequestId}`;
    client.join(roomId);
    this.logger.debug(`Client ${client.id} joined tracking room: ${roomId}`);
    return { success: true, room: roomId };
  }

  @SubscribeMessage('leave_tracking')
  async handleLeaveTracking(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { serviceRequestId: string },
  ) {
    const roomId = `tracking:${data.serviceRequestId}`;
    client.leave(roomId);
    this.logger.debug(`Client ${client.id} left tracking room: ${roomId}`);
    return { success: true, room: roomId };
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: AuthenticatedSocket) {
    return { event: 'pong', timestamp: Date.now() };
  }
}
