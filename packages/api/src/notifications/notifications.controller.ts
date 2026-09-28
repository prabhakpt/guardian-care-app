import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { NotificationsService } from './notifications.service';
import { RegisterDeviceDto } from './dto/register-device.dto';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('device-token')
  @UseGuards(AuthGuard('jwt'))
  async registerDeviceToken(
    @Request() req,
    @Body() body: RegisterDeviceDto,
  ) {
    const { userId, providerId, helperId } = this.extractUserIds(req.user);

    await this.notificationsService.registerDeviceToken(
      body.fcmToken,
      body.deviceType,
      body.appType,
      userId,
      providerId,
      helperId,
    );

    return { success: true, message: 'Device token registered' };
  }

  @Delete('device-token')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async unregisterDeviceToken(@Body() body: { fcmToken: string }) {
    await this.notificationsService.unregisterDeviceToken(body.fcmToken);
    return { success: true, message: 'Device token unregistered' };
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async getNotifications(
    @Request() req,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('unreadOnly') unreadOnly?: string,
  ) {
    const { recipientType, recipientId } = this.getRecipientInfo(req.user);

    const notifications = await this.notificationsService.getNotifications(
      recipientType,
      recipientId,
      {
        limit: limit ? parseInt(limit, 10) : 50,
        offset: offset ? parseInt(offset, 10) : 0,
        unreadOnly: unreadOnly === 'true',
      },
    );

    const unreadCount = await this.notificationsService.getUnreadCount(
      recipientType,
      recipientId,
    );

    return {
      success: true,
      notifications,
      unreadCount,
      pagination: {
        limit: limit ? parseInt(limit, 10) : 50,
        offset: offset ? parseInt(offset, 10) : 0,
        total: notifications.length,
      },
    };
  }

  @Get('unread-count')
  @UseGuards(AuthGuard('jwt'))
  async getUnreadCount(@Request() req) {
    const { recipientType, recipientId } = this.getRecipientInfo(req.user);

    const count = await this.notificationsService.getUnreadCount(
      recipientType,
      recipientId,
    );

    return { success: true, unreadCount: count };
  }

  @Post(':id/read')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async markAsRead(@Param('id') id: string) {
    await this.notificationsService.markAsRead(id);
    return { success: true, message: 'Notification marked as read' };
  }

  @Post('mark-all-read')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@Request() req) {
    const { recipientType, recipientId } = this.getRecipientInfo(req.user);

    await this.notificationsService.markAllAsRead(recipientType, recipientId);
    return { success: true, message: 'All notifications marked as read' };
  }

  // Internal endpoint for triggering notifications (used by other services)
  @Post('internal/notify-providers')
  async notifyProviders(@Body() body: { serviceRequestId: string }) {
    // This could be protected with an internal API key
    const notifications = await this.notificationsService.notifyProvidersOfNewRequest(
      body.serviceRequestId,
    );
    return {
      success: true,
      notifiedCount: notifications.length,
    };
  }

  @Post('internal/notify-status-change')
  async notifyStatusChange(
    @Body()
    body: {
      serviceRequestId: string;
      status: string;
      additionalData?: Record<string, any>;
    },
  ) {
    const notification = await this.notificationsService.notifyUserOfStatusChange(
      body.serviceRequestId,
      body.status,
      body.additionalData,
    );
    return {
      success: true,
      notification,
    };
  }

  @Post('internal/notify-helper-assignment')
  async notifyHelperAssignment(
    @Body() body: { serviceRequestId: string; helperId: string },
  ) {
    const notification = await this.notificationsService.notifyHelperOfAssignment(
      body.serviceRequestId,
      body.helperId,
    );
    return {
      success: true,
      notification,
    };
  }

  private extractUserIds(user: any) {
    return {
      userId: user.userId || user.sub,
      providerId: user.providerId,
      helperId: user.helperId,
    };
  }

  private getRecipientInfo(user: any): {
    recipientType: string;
    recipientId: string;
  } {
    if (user.providerId) {
      return { recipientType: 'provider', recipientId: user.providerId };
    }
    if (user.helperId) {
      return { recipientType: 'helper', recipientId: user.helperId };
    }
    return { recipientType: 'user', recipientId: user.userId || user.sub };
  }
}
