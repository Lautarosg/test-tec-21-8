import { t } from 'elysia';
import { Property } from '../models/property';
import { all, get, run } from '../db/duckdb';
import { publish } from '../queue/rabbit';

// Helper to map DB row to Property
const mapRow = (r: any): Property => ({
  id: r.id,
  tenant_id: r.tenant_id,
  address: r.address,
  sector: r.sector,
  type: r.type,
  price: r.price,
  coordinates: { lat: r.lat, lng: r.lng },
  deleted_at: r.deleted_at ? new Date(r.deleted_at) : null,
  created_at: new Date(r.created_at),
  updated_at: new Date(r.updated_at)
});

export const propertiesRoutes = (app: any) => {
  app.get('/v1/properties', async ({ query }) => {
    const rows = await all(`SELECT * FROM properties WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 100`);
    return rows.map(mapRow);
  });

  app.post('/v1/properties', async ({ body }) => {
    const required = ['tenant_id','address','sector','type','price'];
    for (const f of required) if (body[f] === undefined || body[f] === null) return { status: 400, message: `Missing field ${f}` };
    if (!body.coordinates || body.coordinates.lat == null || body.coordinates.lng == null) return { status: 400, message: 'Missing coordinates.lat/lng' };
    const now = new Date();
    const id = crypto.randomUUID();
    await run(`INSERT INTO properties (id, tenant_id, address, sector, type, price, lat, lng, deleted_at, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`, [
      id, body.tenant_id, body.address, body.sector, body.type, body.price, body.coordinates.lat, body.coordinates.lng, now.toISOString(), now.toISOString()
    ]);
  // publish event
  try { await publish('properties', 'properties.created', { id, tenant_id: body.tenant_id }); } catch (e) { console.warn('publish failed', e); }
    console.log('Inserted property:', { 
      ...body, 
      id, 
      lat: body.coordinates.lat, 
      lng: body.coordinates.lng, 
      deleted_at: null, 
      created_at: now, 
      updated_at: now 
    });
    return mapRow({ ...body, id, lat: body.coordinates.lat, lng: body.coordinates.lng, deleted_at: null, created_at: now, updated_at: now });
  });

  app.get('/v1/properties/:id', async ({ params }) => {
    const row = await get(`SELECT * FROM properties WHERE id = ? AND deleted_at IS NULL`, [params.id]);
    if (!row) return { status: 404, message: 'Not found' };
    return mapRow(row);
  });

  app.put('/v1/properties/:id', async ({ params, body }) => {
    const existing = await get(`SELECT * FROM properties WHERE id = ? AND deleted_at IS NULL`, [params.id]);
    if (!existing) return { status: 404, message: 'Not found' };
    const now = new Date();
    await run(`UPDATE properties SET address=?, sector=?, type=?, price=?, lat=?, lng=?, updated_at=? WHERE id=?`, [
      body.address ?? existing.address,
      body.sector ?? existing.sector,
      body.type ?? existing.type,
      body.price ?? existing.price,
      body.coordinates?.lat ?? existing.lat,
      body.coordinates?.lng ?? existing.lng,
      now.toISOString(),
      params.id
    ]);
    const updated = await get(`SELECT * FROM properties WHERE id = ?`, [params.id]);
    return mapRow(updated);
  });

  app.delete('/v1/properties/:id', async ({ params }) => {
    const existing = await get(`SELECT * FROM properties WHERE id = ? AND deleted_at IS NULL`, [params.id]);
    if (!existing) return { status: 404, message: 'Not found' };
    const now = new Date();
    await run(`UPDATE properties SET deleted_at = ? WHERE id = ?`, [now.toISOString(), params.id]);
    return { status: 'deleted' };
  });

  app.post('/v1/properties/:id/restore', async ({ params }) => {
    const existing = await get(`SELECT * FROM properties WHERE id = ? AND deleted_at IS NOT NULL`, [params.id]);
    if (!existing) return { status: 404, message: 'Not found or not deleted' };
    await run(`UPDATE properties SET deleted_at = NULL WHERE id = ?`, [params.id]);
    return { status: 'restored' };
  });
};
