import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, PrismaHealthIndicator } from '@nestjs/terminus';
import { PrismaService } from '../prisma/prisma.service';
import { SkipThrottle } from '@nestjs/throttler';

@SkipThrottle() // Health checks should never be rate limited
@Controller('health')
export class HealthController {
    constructor(
        private health: HealthCheckService,
        private prisma: PrismaHealthIndicator,
        private prismaService: PrismaService,
    ) {}

    @Get()
    @HealthCheck()
    check() {
        return this.health.check([
            () => this.prisma.pingCheck('database', this.prismaService),
        ]);
    }
}
