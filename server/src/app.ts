import express from 'express';
import http from 'http';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';

import { env } from './config/env';
import { connectDB } from './config/db';
import { initSocketServer } from './socket/socketServer';
import { mongoSanitizer } from './middleware/sanitizer';
import { apiRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import { initScheduler } from './utils/scheduler';

// Import routes
import authRoutes from './routes/auth.routes';
import candidateRoutes from './routes/candidate.routes';
import jobRoutes from './routes/job.routes';
import interviewRoutes from './routes/interview.routes';
import questionRoutes from './routes/question.routes';
import templateRoutes from './routes/template.routes';
import evaluationRoutes from './routes/evaluation.routes';
import reportRoutes from './routes/report.routes';
import notificationRoutes from './routes/notification.routes';
import adminRoutes from './routes/admin.routes';
import webhookRoutes from './routes/webhook.routes';
import ttsRoutes from './routes/tts.routes';

const app = express();
const server = http.createServer(app);

// 1. Establish database connection
connectDB();

// 2. Set security controls (OWASP A05 - Security Misconfiguration)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        imgSrc: ["'self'", 'data:', 'https://your-cdn.com'],
        mediaSrc: ["'self'", 'data:', 'blob:', 'https://your-s3.com'],
        connectSrc: ["'self'", 'ws:', 'wss:', 'http://localhost:5000', 'ws://localhost:5000', 'https://*.hf.space', 'https://huggingface.co'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        frameAncestors: ["'none'"],
      },
    },
    hsts: { maxAge: 31536000, includeSubDomains: true },
    noSniff: true,
    xssFilter: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

app.disable('x-powered-by');

// 3. CORS configuration
app.use(
  cors({
    origin: [env.CLIENT_URL, 'http://localhost:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-interview-token'],
  })
);

// 4. Rate Limiting & Parsing (OWASP A04 - Insecure Design)
app.use('/api/', apiRateLimiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// 5. Query sanitization (OWASP A03 - Injection)
app.use(mongoSanitizer());

// 6. Static files routing (for resume uploads offline fallback)
const uploadsPath = path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsPath));

// 7. API Routes Mapping
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/candidates', candidateRoutes);
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/interviews', interviewRoutes);
app.use('/api/v1/questions', questionRoutes);
app.use('/api/v1/templates', templateRoutes);
app.use('/api/v1/evaluations', evaluationRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/webhooks', webhookRoutes);
app.use('/api/v1/tts', ttsRoutes);

// 8. Global Error Handler (OWASP A05 - Info leakage shield)
app.use(errorHandler);

// 9. Initialize real-time WebSocket communication
initSocketServer(server);

// 10. Start cron jobs scheduler
initScheduler();

// Start Server listening
const PORT = env.PORT;
server.listen(PORT, () => {
  console.log(`🚀 Recruit AI Backend Engine listening on port ${PORT} in ${env.NODE_ENV} mode.`);
});

export { app, server };
export default app;
