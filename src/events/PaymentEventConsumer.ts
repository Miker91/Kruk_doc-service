import amqp from 'amqplib';
import { documentService } from '../services/DocumentService';

interface PaymentEvent {
  type: string;
  timestamp: string;
  payload: {
    id: string;
    caseId: string;
    debtorId: string;
    amount: number;
    status: string;
  };
  metadata: {
    correlationId: string;
    source: string;
  };
}

export class PaymentEventConsumer {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private connection: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private channel: any = null;
  private readonly queueName = 'doc-service.payments';
  private readonly exchangeName = 'payment.events';
  private readonly rabbitmqUrl: string;

  constructor(rabbitmqUrl?: string) {
    this.rabbitmqUrl = rabbitmqUrl || process.env.RABBITMQ_URL || 'amqp://localhost:5672';
  }

  async connect(): Promise<void> {
    try {
      this.connection = await amqp.connect(this.rabbitmqUrl);
      this.channel = await this.connection.createChannel();

      // Ensure exchange exists
      await this.channel.assertExchange(this.exchangeName, 'topic', { durable: true });

      // Create queue
      await this.channel.assertQueue(this.queueName, { durable: true });

      // Bind to payment events
      await this.channel.bindQueue(this.queueName, this.exchangeName, 'payment.created');
      await this.channel.bindQueue(this.queueName, this.exchangeName, 'payment.completed');
      // Also bind to refund events (not documented but supported)
      await this.channel.bindQueue(this.queueName, this.exchangeName, 'payment.refund.requested');
      await this.channel.bindQueue(this.queueName, this.exchangeName, 'payment.refund.processed');

      console.log('Connected to RabbitMQ and bound to payment events');
    } catch (error) {
      console.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  async startConsuming(): Promise<void> {
    if (!this.channel) {
      throw new Error('Channel not initialized. Call connect() first.');
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.channel.consume(this.queueName, async (msg: any) => {
      if (!msg) return;

      try {
        const event: PaymentEvent = JSON.parse(msg.content.toString());
        console.log(`Received event: ${event.type} for payment ${event.payload.id}`);

        await this.handleEvent(event);

        this.channel?.ack(msg);
      } catch (error) {
        console.error('Error processing message:', error);
        // Reject and requeue on error
        this.channel?.nack(msg, false, true);
      }
    });

    console.log('Started consuming payment events');
  }

  private async handleEvent(event: PaymentEvent): Promise<void> {
    switch (event.type) {
      case 'payment.created':
        console.log(`Generating confirmation for payment ${event.payload.id}`);
        await documentService.createPaymentConfirmation(
          event.payload.id,
          event.payload.caseId,
          event.payload.debtorId
        );
        break;

      case 'payment.completed':
        console.log(`Payment ${event.payload.id} completed - updating documents`);
        // Could generate completion receipt here
        break;

      case 'payment.refund.requested':
        console.log(`Generating refund request document for ${event.payload.id}`);
        await documentService.createRefundRequestDocument(
          event.payload.id,
          event.payload.caseId,
          event.payload.debtorId
        );
        break;

      case 'payment.refund.processed':
        console.log(`Generating refund confirmation for ${event.payload.id}`);
        await documentService.createRefundConfirmation(
          event.payload.id,
          event.payload.caseId,
          event.payload.debtorId
        );
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (this.channel) await this.channel.close();
      if (this.connection) await this.connection.close();
      console.log('Disconnected from RabbitMQ');
    } catch (error) {
      console.error('Error disconnecting:', error);
    }
  }
}

export const paymentEventConsumer = new PaymentEventConsumer();
