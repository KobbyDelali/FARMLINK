import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';
import { runAlertEngine } from '../jobs/weatherAlertJob.js';

const router = Router();

router.get('/', auth(['farmer']), async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT * FROM weather_alerts WHERE farmer_id=? ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json(rows);
});

router.patch('/:id/read', auth(['farmer']), async (req, res) => {
  await pool.execute('UPDATE weather_alerts SET is_read=1 WHERE id=? AND farmer_id=?',
    [req.params.id, req.user.id]);
  res.json({ ok: true });
});

router.post('/run', auth(['farmer','admin']), async (req, res) => {
  const result = await runAlertEngine(req.user.id);
  res.json(result);
});

export default router;