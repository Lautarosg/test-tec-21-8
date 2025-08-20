import { Elysia } from 'elysia';
import { propertiesRoutes } from './src/routes/properties.ts';
import { init as initDb } from './src/db/duckdb';
import { swagger } from '@elysiajs/swagger';
import { initQueue } from './src/queue/rabbit';

const app = new Elysia()
  .use(swagger({
    documentation: {
      info: {
        title: 'Backend Challenge API',
        version: '0.1.0'
      }
    },
    path: '/docs'
  }));

app.get('/', () => 'Backend Challenge – Senior Level API');

propertiesRoutes(app);

// Initialize DB then start server.
await initDb();
// Initialize RabbitMQ (best-effort)
try { await initQueue(); console.log('[rabbit] connected'); } catch (e) { console.warn('[rabbit] init failed', e); }
app.listen(3000, () => {
  console.log('API running on http://localhost:3000');
});

