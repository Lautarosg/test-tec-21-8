import Database from 'duckdb';
import { mkdirSync } from 'fs';
import { dirname } from 'path';

const dbFile = process.env.DUCKDB_FILE || 'data/catalog.db';
// Ensure directory exists
mkdirSync(dirname(dbFile), { recursive: true });

// Create database and a single shared connection
const database = new Database.Database(dbFile);
const connection = database.connect();

export const run = (sql: string, params: any[] = []) => new Promise<void>((resolve, reject) => {
  const cb = (err: any) => { if (err) reject(err); else resolve(); };
  if (!params || params.length === 0) (connection as any).run(sql, cb);
  else (connection as any).run(sql, ...params, cb);
});
export const all = <T=any>(sql: string, params: any[] = []) => new Promise<T[]>((resolve, reject) => {
  const cb = (err: any, rows: any[]) => { if (err) reject(err); else resolve(rows as T[]); };
  if (!params || params.length === 0) (connection as any).all(sql, cb);
  else (connection as any).all(sql, ...params, cb);
});
export const get = async <T=any>(sql: string, params: any[] = []) => {
  const rows = await all<T>(sql, params);
  return rows[0];
};

export const init = async () => {
  // Simple connectivity probe
  await all('SELECT 1 as ok', []);
  await run(`CREATE TABLE IF NOT EXISTS properties (
    id VARCHAR PRIMARY KEY,
    tenant_id VARCHAR NOT NULL,
    address VARCHAR NOT NULL,
    sector VARCHAR NOT NULL,
    type VARCHAR NOT NULL,
    price DOUBLE NOT NULL,
    lat DOUBLE NOT NULL,
    lng DOUBLE NOT NULL,
    deleted_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
  );`);
  await run(`CREATE INDEX IF NOT EXISTS idx_properties_tenant ON properties(tenant_id);`);
  await run(`CREATE INDEX IF NOT EXISTS idx_properties_sector ON properties(sector);`);
  console.log('[duckdb] initialized at', dbFile);
};

export default connection;
