import { NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';

let client;
let db;

async function getDb() {
  if (db) return db;
  client = new MongoClient(process.env.MONGO_URL);
  await client.connect();
  db = client.db(process.env.DB_NAME || 'artisanal_hearth');
  return db;
}

function shortRef() {
  return 'AH-' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function isAdmin(request) {
  const key = request.headers.get('x-admin-key');
  return key && process.env.ADMIN_KEY && key === process.env.ADMIN_KEY;
}

async function handler(request, { params }) {
  const segments = params?.path || [];
  const path = segments.join('/');
  const method = request.method;

  try {
    if (path === '' || path === undefined) {
      return NextResponse.json({ ok: true, app: 'Sukoon Cafe', version: '1.0' });
    }

    // Admin auth check (issues a session token if password matches)
    if (path === 'admin/login' && method === 'POST') {
      const { password } = await request.json();
      if (password && password === process.env.ADMIN_KEY) {
        return NextResponse.json({ ok: true, key: process.env.ADMIN_KEY });
      }
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    // POST /api/reservations  (public — used by the booking form)
    if (path === 'reservations' && method === 'POST') {
      const body = await request.json();
      const { name, email, phone, guests, date, time, requests } = body || {};
      if (!name || !email || !phone || !guests || !date || !time) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }
      const database = await getDb();
      const ref = shortRef();
      const doc = {
        id: uuidv4(),
        ref,
        name, email, phone,
        guests: Number(guests),
        date, time,
        requests: requests || '',
        createdAt: new Date().toISOString(),
        status: 'confirmed',
      };
      await database.collection('reservations').insertOne(doc);
      const { _id, ...safe } = doc;
      return NextResponse.json({ ok: true, ref, reservation: safe });
    }

    // GET /api/reservations  (admin only)
    if (path === 'reservations' && method === 'GET') {
      if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      const database = await getDb();
      const list = await database.collection('reservations')
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
      const today = new Date().toISOString().split('T')[0];
      const stats = {
        total: list.length,
        today: list.filter((r) => r.date === today).length,
        upcoming: list.filter((r) => r.date >= today && r.status !== 'cancelled').length,
        guests: list.filter((r) => r.status !== 'cancelled').reduce((a, r) => a + (r.guests || 0), 0),
      };
      return NextResponse.json({ ok: true, reservations: list, stats });
    }

    // PATCH /api/reservations/:id  (admin only) — supports status only OR full edit
    if (segments[0] === 'reservations' && segments.length === 2 && method === 'PATCH') {
      if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      const id = segments[1];
      const body = await request.json();
      const allowedFields = ['name', 'email', 'phone', 'guests', 'date', 'time', 'requests', 'status'];
      const update = {};
      for (const f of allowedFields) {
        if (body[f] !== undefined) update[f] = f === 'guests' ? Number(body[f]) : body[f];
      }
      if (update.status && !['confirmed', 'cancelled', 'seated', 'completed'].includes(update.status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      if (Object.keys(update).length === 0) {
        return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
      }
      update.updatedAt = new Date().toISOString();
      const database = await getDb();
      const result = await database.collection('reservations').updateOne({ id }, { $set: update });
      if (result.matchedCount === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ ok: true });
    }

    // DELETE /api/reservations/:id  (admin only)
    if (segments[0] === 'reservations' && segments.length === 2 && method === 'DELETE') {
      if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      const id = segments[1];
      const database = await getDb();
      const result = await database.collection('reservations').deleteOne({ id });
      if (result.deletedCount === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (err) {
    console.error('API error', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const PUT = handler;
export const DELETE = handler;
