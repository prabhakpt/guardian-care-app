import { IsString, IsIn, IsOptional, IsObject } from 'class-validator';

export class CreateNotificationDto {
  @IsString()
  @IsIn(['user', 'provider', 'helper'])
  recipientType: 'user' | 'provider' | 'helper';

  @IsString()
  recipientId: string;

  @IsString()
  @IsIn(['service_request', 'status_update', 'helper_assigned', 'payment', 'system'])
  type: string;

  @IsString()
  title: string;

  @IsString()
  body: string;

  @IsOptional()
  @IsObject()
  data?: Record<string, any>;

  @IsOptional()
  @IsString()
  referenceType?: string;

  @IsOptional()
  @IsString()
  referenceId?: string;
}
