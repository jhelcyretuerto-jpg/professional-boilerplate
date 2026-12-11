import 'reflect-metadata';
import express from 'express';
import compression from 'compression';
import { config } from './config/env';
import { AppDataSource } from './config/data-source';
import { logger } from './utils/logger';
import {
    helmetMiddleware,
    corsMiddleware,
    apiLimiter
} from './middleware/security';
import { requestLoggingMiddleware } from './middleware/requestLogger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Import routes
import { authRoutes } from './routes/authRoutes';
import { healthRoutes } from './routes/healthRoutes';
import taskRoutes from './routes/taskRoutes';
import { userRoutes } from './routes/userRoutes';

const app = express();

// Render sits behind a proxy (needed for rate limiting and HTTPS detection)
app.set('trust proxy', 1);

// Security and performance middleware
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Request logging
app.use(requestLoggingMiddleware);

// Routes
// ⚠️ These mount paths match your logs (/health and /api/auth/register)
app.use('/health', healthRoutes);
app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api', taskRoutes);

// Must come AFTER all routes
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
async function startServer(): Promise<void> {
    try {
        await AppDataSource.initialize();
        logger.info('✅ Database connected successfully');

        // ⚠️ If your old file checked the email connection here
        // (the "Email service connection" line), paste that part back in.

        // ⚠️ Use the port name your env.ts exports (config.port)
        app.listen(config.port, () => {
            logger.info(`🚀 Server running on port ${config.port}`);
            logger.info(`📝 Environment: ${config.isProd ? 'production' : 'development'}`);
            logger.info(`🩺 Healthcheck: http://localhost:${config.port}/health`);
        });
    } catch (error) {
        logger.error('❌ Failed to start server', { error });
        process.exit(1);
    }
}

startServer();

export default app;