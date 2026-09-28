import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway, NotificationPayload } from './notifications.gateway';
import { PushNotificationService } from './push-notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';

interface GetNotificationsOptions {
  limit?: number;
  offset?: number;
  unreadOnly?: boolean;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: NotificationsGateway,
    private readonly pushService: PushNotificationService,
  ) {}

  async create(dto: CreateNotificationDto) {
    // 1. Persist notification to database
    const notification = await this.prisma.notification.create({
      data: {
        recipient_type: dto.recipientType,
        recipient_id: dto.recipientId,
        type: dto.type,
        title: dto.title,
        body: dto.body,
        data: dto.data,
        reference_type: dto.referenceType,
        reference_id: dto.referenceId,
      },
    });

    // 2. Send via WebSocket (for online users)
    const wsPayload: NotificationPayload = {
      id: notification.id,
      type: dto.type,
      title: dto.title,
      body: dto.body,
      data: dto.data,
      createdAt: notification.created_at,
    };

    this.gateway.sendNotification(dto.recipientType, dto.recipientId, wsPayload);

    // 3. Send push notification (for offline users / background)
    await this.sendPushNotification(dto);

    this.logger.log(
      `Notification created: ${notification.id} for ${dto.recipientType}:${dto.recipientId}`,
    );

    return notification;
  }

  async notifyProvidersOfNewRequest(serviceRequestId: string) {
    const serviceRequest = await this.prisma.serviceRequest.findUnique({
      where: { id: serviceRequestId },
      include: { user: true, service: true },
    });

    if (!serviceRequest) {
      this.logger.warn(`Service request not found: ${serviceRequestId}`);
      return [];
    }

    // Get all active providers
    const providers = await this.prisma.serviceProvider.findMany({
      where: { is_active: true },
    });

    if (providers.length === 0) {
      this.logger.warn('No active providers found to notify');
      return [];
    }

    // Create notifications for all providers
    const notifications = await Promise.all(
      providers.map((provider) =>
        this.create({
          recipientType: 'provider',
          recipientId: provider.id,
          type: 'service_request',
          title: 'New Service Request',
          body: `${serviceRequest.user?.name || 'A user'} needs ${serviceRequest.service?.title || 'service'}`,
          data: {
            serviceRequestId,
            serviceType: serviceRequest.service?.title,
            userLocation: serviceRequest.user?.address,
            userName: serviceRequest.user?.name,
          },
          referenceType: 'service_request',
          referenceId: serviceRequestId,
        }),
      ),
    );

    // Broadcast to all connected providers via WebSocket
    this.gateway.broadcastToProviders({
      type: 'new_service_request',
      serviceRequestId,
      userName: serviceRequest.user?.name,
      serviceType: serviceRequest.service?.title,
      userLocation: serviceRequest.user?.address,
      createdAt: new Date(),
    });

    this.logger.log(
      `Notified ${providers.length} providers about service request ${serviceRequestId}`,
    );

    return notifications;
  }

  async notifyUserOfStatusChange(
    serviceRequestId: string,
    status: string,
    additionalData?: Record<string, any>,
  ) {
    const serviceRequest = await this.prisma.serviceRequest.findUnique({
      where: { id: serviceRequestId },
      include: {
        user: true,
        service: true,
        assigned_helper: true,
      },
    });

    if (!serviceRequest) {
      this.logger.warn(`Service request not found: ${serviceRequestId}`);
      return null;
    }

    const statusMessages: Record<string, { title: string; body: string }> = {
      provider_accepted: {
        title: 'Request Accepted',
        body: 'A service provider has accepted your request.',
      },
      assigned: {
        title: 'Helper Assigned',
        body: serviceRequest.assigned_helper
          ? `${serviceRequest.assigned_helper.first_name} has been assigned to help you.`
          : 'A helper has been assigned to your request.',
      },
      helper_on_way: {
        title: 'Helper On The Way',
        body: serviceRequest.assigned_helper
          ? `${serviceRequest.assigned_helper.first_name} is on the way to your location.`
          : 'Your helper is on the way.',
      },
      in_progress: {
        title: 'Service In Progress',
        body: 'Your helper has arrived and the service is in progress.',
      },
      completed: {
        title: 'Service Completed',
        body: 'Your service has been completed. Please rate your experience.',
      },
      cancelled: {
        title: 'Request Cancelled',
        body: 'Your service request has been cancelled.',
      },
    };

    const message = statusMessages[status];
    if (!message) {
      this.logger.warn(`Unknown status for notification: ${status}`);
      return null;
    }

    const notification = await this.create({
      recipientType: 'user',
      recipientId: serviceRequest.user_id,
      type: 'status_update',
      title: message.title,
      body: message.body,
      data: {
        serviceRequestId,
        status,
        helperId: serviceRequest.assigned_helper_id,
        helperName: serviceRequest.assigned_helper
          ? `${serviceRequest.assigned_helper.first_name} ${serviceRequest.assigned_helper.last_name}`
          : null,
        ...additionalData,
      },
      referenceType: 'service_request',
      referenceId: serviceRequestId,
    });

    // Also send status update via dedicated WebSocket event
    this.gateway.sendStatusUpdate(serviceRequest.user_id, {
      serviceRequestId,
      status,
      title: message.title,
      body: message.body,
      helperId: serviceRequest.assigned_helper_id,
      timestamp: new Date(),
    });

    return notification;
  }

  async notifyHelperOfAssignment(serviceRequestId: string, helperId: string) {
    const serviceRequest = await this.prisma.serviceRequest.findUnique({
      where: { id: serviceRequestId },
      include: { user: true, service: true },
    });

    if (!serviceRequest) {
      return null;
    }

    return this.create({
      recipientType: 'helper',
      recipientId: helperId,
      type: 'helper_assigned',
      title: 'New Assignment',
      body: `You have been assigned to help ${serviceRequest.user?.name || 'a user'} with ${serviceRequest.service?.title || 'a service'}.`,
      data: {
        serviceRequestId,
        userName: serviceRequest.user?.name,
        userAddress: serviceRequest.user?.address,
        serviceType: serviceRequest.service?.title,
        userLatitude: serviceRequest.user?.latitude,
        userLongitude: serviceRequest.user?.longitude,
      },
      referenceType: 'service_request',
      referenceId: serviceRequestId,
    });
  }

  private async sendPushNotification(dto: CreateNotificationDto) {
    // Build where clause based on recipient type
    const whereClause: any = { is_active: true };

    if (dto.recipientType === 'user') {
      whereClause.user_id = dto.recipientId;
    } else if (dto.recipientType === 'provider') {
      whereClause.provider_id = dto.recipientId;
    } else if (dto.recipientType === 'helper') {
      whereClause.helper_id = dto.recipientId;
    }

    // Get device tokens
    const deviceTokens = await this.prisma.deviceToken.findMany({
      where: whereClause,
    });

    if (deviceTokens.length === 0) {
      this.logger.debug(
        `No device tokens found for ${dto.recipientType}:${dto.recipientId}`,
      );
      return;
    }

    const tokens = deviceTokens.map((d) => d.fcm_token);

    const result = await this.pushService.sendMulticast(tokens, {
      title: dto.title,
      body: dto.body,
      data: dto.data,
    });

    // Clean up invalid tokens
    if (result.failedTokens.length > 0) {
      await this.prisma.deviceToken.updateMany({
        where: {
          fcm_token: { in: result.failedTokens },
        },
        data: { is_active: false },
      });
      this.logger.debug(
        `Deactivated ${result.failedTokens.length} invalid device tokens`,
      );
    }
  }

  async getNotifications(
    recipientType: string,
    recipientId: string,
    options?: GetNotificationsOptions,
  ) {
    const where: any = {
      recipient_type: recipientType,
      recipient_id: recipientId,
    };

    if (options?.unreadOnly) {
      where.is_read = false;
    }

    return this.prisma.notification.findMany({
      where,
      orderBy: { created_at: 'desc' },
      take: options?.limit || 50,
      skip: options?.offset || 0,
    });
  }

  async markAsRead(notificationId: string) {
    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { is_read: true, read_at: new Date() },
    });
  }

  async markAllAsRead(recipientType: string, recipientId: string) {
    return this.prisma.notification.updateMany({
      where: {
        recipient_type: recipientType,
        recipient_id: recipientId,
        is_read: false,
      },
      data: { is_read: true, read_at: new Date() },
    });
  }

  async getUnreadCount(recipientType: string, recipientId: string) {
    return this.prisma.notification.count({
      where: {
        recipient_type: recipientType,
        recipient_id: recipientId,
        is_read: false,
      },
    });
  }

  async registerDeviceToken(
    fcmToken: string,
    deviceType: string,
    appType: string,
    userId?: string,
    providerId?: string,
    helperId?: string,
  ) {
    return this.prisma.deviceToken.upsert({
      where: { fcm_token: fcmToken },
      update: {
        device_type: deviceType,
        app_type: appType,
        is_active: true,
        updated_at: new Date(),
        user_id: userId,
        provider_id: providerId,
        helper_id: helperId,
      },
      create: {
        fcm_token: fcmToken,
        device_type: deviceType,
        app_type: appType,
        user_id: userId,
        provider_id: providerId,
        helper_id: helperId,
      },
    });
  }

  async unregisterDeviceToken(fcmToken: string) {
    return this.prisma.deviceToken.updateMany({
      where: { fcm_token: fcmToken },
      data: { is_active: false },
    });
  }
}
