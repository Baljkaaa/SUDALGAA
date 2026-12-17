import { Redis } from '@upstash/redis';
const redis = Redis.fromEnv();

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const s = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!s || typeof s.id !== 'string' || typeof s.pid !== 'string' || JSON.stringify(s).length > 8000) {
      return res.status(400).json({ error: 'bad request' });
    }
    await redis.hset('sessions', { [s.id]: s });
    return res.status(200).json({ ok: true });
  }
  if (req.method === 'GET') {
    // Reading all participant data requires the researcher key
    if (!process.env.ADMIN_KEY || req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
      return res.status(401).json({ error: 'unauthorized' });
    }
    const all = (await redis.hgetall('sessions')) || {};
    return res.status(200).json(Object.values(all));
  }
  res.status(405).end();
}
