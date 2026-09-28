import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // Global API prefix
    app.setGlobalPrefix('api');

    // ─── CORS ─────────────────────────────────────────────────────────────────
    // In production, restrict to your actual domain(s).
    // Set CORS_ORIGINS env var as a comma-separated list, e.g.:
    //   CORS_ORIGINS=https://goldenages.com,https://www.goldenages.com
    const allowedOrigins = process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim())
        : ['http://localhost:3000', 'http://localhost:3001'];

    app.enableCors({
        origin: (origin, callback) => {
            // Allow requests with no origin (mobile apps, curl, Postman)
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error(`CORS: origin '${origin}' is not allowed`), false);
        },
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    });

    // ─── Port ─────────────────────────────────────────────────────────────────
    const port = process.env.PORT || 3001;
    await app.listen(port);
    console.log(`[Golden Ages API] Running on: http://localhost:${port}/api`);
    console.log(`[Golden Ages API] Environment: ${process.env.NODE_ENV || 'development'}`);
}
bootstrap();
