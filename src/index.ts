import express from 'express';
import routes from './routes';
import { paymentEventConsumer } from './events/PaymentEventConsumer';

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'doc-service' });
});

// API routes
app.use('/api', routes);

// Error handling
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
});

async function start(): Promise<void> {
  try {
    // Connect to RabbitMQ and start consuming
    await paymentEventConsumer.connect();
    await paymentEventConsumer.startConsuming();

    app.listen(PORT, () => {
      console.log(`Doc Service running on port ${PORT}`);
    });

    process.on('SIGTERM', async () => {
      console.log('Shutting down...');
      await paymentEventConsumer.disconnect();
      process.exit(0);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
