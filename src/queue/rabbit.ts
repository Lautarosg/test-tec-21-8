import amqp from 'amqplib';

let channel: amqp.Channel | null = null;

export const initQueue = async (uri = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672') => {
  const conn = await amqp.connect(uri);
  channel = await conn.createChannel();
  return channel;
};

export const publish = async (exchange: string, routingKey: string, msg: any) => {
  if (!channel) await initQueue();
  channel!.assertExchange(exchange, 'topic', { durable: true });
  channel!.publish(exchange, routingKey, Buffer.from(JSON.stringify(msg)));
};
