import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/', auth(), async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 100',
    [req.user.id]
  );
  res.json(rows);
});

router.patch('/:id/read', auth(), async (req, res) => {
  await pool.execute('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?',
    [req.params.id, req.user.id]);
  res.json({ ok: true });
});

router.patch('/read-all', auth(), async (req, res) => {
  await pool.execute('UPDATE notifications SET is_read=1 WHERE user_id=?', [req.user.id]);
  res.json({ ok: true });
});

export default router;