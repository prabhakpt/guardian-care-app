import { IsString, IsIn, IsOptional } from 'class-validator';

export class RegisterDeviceDto {
  @IsString()
  fcmToken: string;

  @IsString()
  @IsIn(['ios', 'android', 'web'])
  deviceType: string;

  @IsString()
  @IsIn(['user', 'provider', 'helper', 'admin'])
  appType: string;

  @IsOptional()
  @IsString()
  deviceName?: string;
}
