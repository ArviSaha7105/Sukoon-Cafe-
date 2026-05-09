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

async function handler(request, { params }) {
  const path = (params?.path || []).join('/');
  const method = request.method;

  try {
    if (path === '' || path === undefined) {
      return NextResponse.json({ ok: true, app: 'The Artisanal Hearth', version: '1.0' });
    }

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

    if (path === 'reservations' && method === 'GET') {
      const database = await getDb();
      const list = await database.collection('reservations').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(50).toArray();
      return NextResponse.json({ ok: true, reservations: list });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (err) {
    console.error('API error', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
