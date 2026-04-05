import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { errorHandler } from './middleware/error-handler.js';

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());

// JSON parsing for non-webhook routes (webhooks need raw body for signature verification)
app.use((req, res, next) => {
  if (req.path.startsWith('/api/v1/webhooks/')) {
    next();
  } else {
    express.json()(req, res, next);
  }
});

// Health check
app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Route placeholders (uncomment as implemented)
// app.use('/api/v1/auth', authRouter);
// app.use('/api/v1/scripts', scriptsRouter);
// app.use('/api/v1/me', meRouter);
// app.use('/api/v1/checkout', checkoutRouter);
// app.use('/api/v1/admin', adminRouter);
// app.use('/api/v1/webhooks', webhooksRouter);

// Error handler (must be last)
app.use(errorHandler);

export { app };
