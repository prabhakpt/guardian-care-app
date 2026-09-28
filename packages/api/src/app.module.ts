import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { ProviderModule } from './provider/provider.module';
import { HelperModule } from './helper/helper.module';
import { TrackingModule } from './tracking/tracking.module';
import { NotificationsModule } from './notifications/notifications.module';
import { HealthModule } from './health/health.module';

@Module({
    imports: [
        // ─── Config ────────────────────────────────────────────────────────────
        // Makes process.env available throughout the app via ConfigService
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '../../../.env',
        }),

        // ─── Rate Limiting ─────────────────────────────────────────────────────
        // Global: 100 requests per 60 seconds per IP.
        // Sensitive routes (auth) override this with @Throttle() per controller.
        ThrottlerModule.forRoot([
            {
                name: 'default',
                ttl: 60_000, // 60 seconds
                limit: 100,
            },
            {
                name: 'auth',
                ttl: 60_000 * 15, // 15 minutes
                limit: 10,        // Max 10 login attempts per 15 min
            },
        ]),

        // ─── Feature Modules ───────────────────────────────────────────────────
        PrismaModule,
        AuthModule,
        AdminModule,
        ProviderModule,
        HelperModule,
        TrackingModule,
        NotificationsModule,
        HealthModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        // Apply ThrottlerGuard globally to all routes
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
    ],
})
export class AppModule {}
