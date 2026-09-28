import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [
        PrismaModule,
        PassportModule,
        JwtModule.register({
            secret: process.env.JWT_SECRET!,
            signOptions: {
                expiresIn: process.env.JWT_EXPIRES_IN || '7d'
            },
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy],
    exports: [AuthService],
})
export class AuthModule {
    constructor() {
        if (!process.env.JWT_SECRET) {
            throw new Error(
                'CRITICAL SECURITY ERROR: JWT_SECRET environment variable is not set. ' +
                'Please set JWT_SECRET in your .env file before starting the application.'
            );
        }
    }
}
