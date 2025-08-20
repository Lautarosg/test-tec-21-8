import { Elysia } from 'elysia';
import { propertiesRoutes } from './src/routes/properties.ts';
import { init as initDb } from './src/db/duckdb';
import { swagger } from '@elysiajs/swagger';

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
app.listen(3000, () => {
  console.log('API running on http://localhost:3000');
});

