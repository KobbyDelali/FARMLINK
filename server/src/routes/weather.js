import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { pool } from '../db.js';

const router = Router();
const cache = new Map(); // key -> {ts,data}
const TTL = 10 * 60 * 1000;

router.get('/', auth(['farmer','admin']), async (req, res) => {
  const key = process.env.OPENWEATHER_API_KEY;
  const [u] = await pool.execute('SELECT location,town,region,latitude,longitude FROM users WHERE id=?', [req.user.id]);
  const me = u[0] || {};
  const q = me.latitude && me.longitude
    ? { lat: me.latitude, lon: me.longitude }
    : { q: [me.town, me.location, me.region, 'Ghana'].filter(Boolean).join(',') || 'Accra,Ghana' };

  if (!key) {
    return res.json({
      demo: true,
      message: 'OpenWeatherMap API key not configured. Showing demonstration data.',
      current: { temp: 29, condition: 'Partly Cloudy', humidity: 72, wind: 3.4, icon: '02d' },
      forecast: Array.from({ length: 5 }).map((_, i) => ({
        date: new Date(Date.now() + (i + 1) * 86400000).toISOString().slice(0, 10),
        temp: 27 + i, condition: i % 2 ? 'Light Rain' : 'Sunny',
        icon: i % 2 ? '10d' : '01d', rain: i % 2 ? 60 : 10
      }))
    });
  }

  const ck = JSON.stringify(q);
  const hit = cache.get(ck);
  if (hit && Date.now() - hit.ts < TTL) return res.json(hit.data);

  try {
    const base = 'https://api.openweathermap.org/data/2.5';
    const curUrl = `${base}/weather?${new URLSearchParams({ ...q, appid: key, units: 'metric' })}`;
    const fcUrl  = `${base}/forecast?${new URLSearchParams({ ...q, appid: key, units: 'metric' })}`;
    const [cur, fc] = await Promise.all([fetch(curUrl).then(r => r.json()), fetch(fcUrl).then(r => r.json())]);
    if (cur.cod && cur.cod !== 200) throw new Error(cur.message || 'Weather error');

    const data = {
      demo: false,
      current: {
        temp: cur.main?.temp, condition: cur.weather?.[0]?.description,
        humidity: cur.main?.humidity, wind: cur.wind?.speed,
        icon: cur.weather?.[0]?.icon
      },
      forecast: (fc.list || []).filter((_, i) => i % 8 === 0).slice(0, 5).map(f => ({
        date: f.dt_txt.slice(0, 10),
        temp: f.main.temp,
        condition: f.weather?.[0]?.description,
        icon: f.weather?.[0]?.icon,
        rain: (f.pop || 0) * 100
      }))
    };
    cache.set(ck, { ts: Date.now(), data });
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: 'Weather service unavailable', detail: e.message });
  }
});

export default router;