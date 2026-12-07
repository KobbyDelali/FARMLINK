import { pool } from '../db.js';

// Fetch weather (reuses the demo-safe path when no API key).
async function fetchForecast(user) {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key) {
    // deterministic demo forecast used only to demonstrate alert logic
    return {
      demo: true,
      days: Array.from({ length: 3 }).map((_, i) => ({
        date: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
        rain: i === 1 ? 80 : 10,
        temp: 30 + i
      }))
    };
  }
  const q = user.latitude && user.longitude
    ? `lat=${user.latitude}&lon=${user.longitude}`
    : `q=${encodeURIComponent([user.town, user.location, 'Ghana'].filter(Boolean).join(',') || 'Accra,Ghana')}`;
  const r = await fetch(`https://api.openweathermap.org/data/2.5/forecast?${q}&units=metric&appid=${key}`);
  const j = await r.json();
  const days = (j.list || []).filter((_, i) => i % 8 === 0).slice(0, 3).map(f => ({
    date: f.dt_txt.slice(0, 10),
    rain: (f.pop || 0) * 100,
    temp: f.main.temp
  }));
  return { demo: false, days };
}

async function upsertAlert({ farmer_id, alert_type, crop_name, weather_condition, forecast_date, priority, recommended_action, dedupe_key }) {
  try {
    await pool.execute(
      `INSERT INTO weather_alerts
        (farmer_id,alert_type,crop_name,weather_condition,forecast_date,priority,recommended_action,dedupe_key)
       VALUES (?,?,?,?,?,?,?,?)`,
      [farmer_id, alert_type, crop_name, weather_condition, forecast_date, priority, recommended_action, dedupe_key]
    );
    return true;
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return false;
    throw e;
  }
}

export async function runAlertEngine(farmerId) {
  const [users] = await pool.execute(
    'SELECT * FROM users WHERE id=? AND role="farmer"', [farmerId]
  );
  if (!users.length) return { created: 0 };
  const farmer = users[0];
  const fc = await fetchForecast(farmer);
  const [products] = await pool.execute('SELECT * FROM products WHERE farmer_id=?', [farmerId]);
  let created = 0;

  for (const p of products) {
    // Rule 1: Rain within 48h + ready harvest
    const wet = fc.days.find(d => d.rain >= 50);
    if (wet && ['available_now', 'preorder'].includes(p.status)) {
      if (await upsertAlert({
        farmer_id: farmerId, alert_type: 'rain',
        crop_name: p.name,
        weather_condition: `Rain expected (${Math.round(wet.rain)}%)`,
        forecast_date: wet.date, priority: 'high',
        recommended_action: 'Rain is forecast within 48 hours. Review ready-to-harvest produce and arrange harvest or buyer collection.',
        dedupe_key: `rain-${farmerId}-${p.id}-${wet.date}`
      })) created++;
    }
    // Rule 2: Heat risk
    const hot = fc.days.find(d => d.temp >= 34);
    if (hot && ['available_now'].includes(p.status)) {
      if (await upsertAlert({
        farmer_id: farmerId, alert_type: 'heat',
        crop_name: p.name,
        weather_condition: `High temperature (${Math.round(hot.temp)}°C)`,
        forecast_date: hot.date, priority: 'medium',
        recommended_action: 'High temperatures forecast. Consider suitable storage or arrange timely sale/delivery.',
        dedupe_key: `heat-${farmerId}-${p.id}-${hot.date}`
      })) created++;
    }
    // Rule 3: Approaching harvest
    if (p.expected_harvest_date) {
      const days = Math.ceil((new Date(p.expected_harvest_date) - new Date()) / 86400000);
      if (days >= 0 && days <= 3) {
        if (await upsertAlert({
          farmer_id: farmerId, alert_type: 'harvest_soon',
          crop_name: p.name, weather_condition: 'Harvest approaching',
          forecast_date: p.expected_harvest_date, priority: 'medium',
          recommended_action: 'Confirm harvest readiness and encourage buyers to pre-order.',
          dedupe_key: `harvest-${farmerId}-${p.id}-${p.expected_harvest_date}`
        })) created++;
      }
    }
  }
  return { created, demo: fc.demo };
}

// Optional scheduler (node-cron). Uncomment to enable.
// import cron from 'node-cron';
// cron.schedule('0 */6 * * *', async () => {
//   const [farmers] = await pool.execute('SELECT id FROM users WHERE role="farmer"');
//   for (const f of farmers) await runAlertEngine(f.id).catch(()=>{});
// });