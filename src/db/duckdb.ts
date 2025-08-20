import Database from 'duckdb';

const db = new Database.Database(process.env.DUCKDB_FILE || 'data/catalog.db');

export const run = (sql: string, params: any[] = []) => new Promise<void>((resolve, reject) => {
  db.run(sql, params, (err) => {
    if (err) reject(err); else resolve();
  });
});

export const all = <T=any>(sql: string, params: any[] = []) => new Promise<T[]>((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) reject(err); else resolve(rows as T[]);
  });
});

export const get = <T=any>(sql: string, params: any[] = []) => new Promise<T | undefined>((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) reject(err); else resolve(row as T | undefined);
  });
});

export const init = async () => {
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
};

export default db;
