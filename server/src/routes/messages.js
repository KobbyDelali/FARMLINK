import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

async function ensureConversation(a, b) {
  const [x, y] = a < b ? [a, b] : [b, a];
  const [rows] = await pool.execute(
    'SELECT id FROM conversations WHERE user_a=? AND user_b=?', [x, y]
  );
  if (rows.length) return rows[0].id;
  const [r] = await pool.execute('INSERT INTO conversations (user_a,user_b) VALUES (?,?)', [x, y]);
  return r.insertId;
}

router.get('/conversations', auth(), async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT c.id, 
      CASE WHEN c.user_a=? THEN c.user_b ELSE c.user_a END AS other_id,
      u.full_name AS other_name,
      (SELECT body FROM messages WHERE conversation_id=c.id ORDER BY id DESC LIMIT 1) AS last_message,
      (SELECT COUNT(*) FROM messages WHERE conversation_id=c.id AND sender_id<>? AND is_read=0) AS unread
     FROM conversations c JOIN users u ON u.id = (CASE WHEN c.user_a=? THEN c.user_b ELSE c.user_a END)
     WHERE c.user_a=? OR c.user_b=?`,
    [req.user.id, req.user.id, req.user.id, req.user.id, req.user.id]
  );
  res.json(rows);
});

router.get('/:otherId', auth(), async (req, res) => {
  const convId = await ensureConversation(req.user.id, Number(req.params.otherId));
  const [rows] = await pool.execute(
    'SELECT * FROM messages WHERE conversation_id=? ORDER BY id ASC', [convId]
  );
  await pool.execute('UPDATE messages SET is_read=1 WHERE conversation_id=? AND sender_id<>?',
    [convId, req.user.id]);
  res.json({ conversation_id: convId, messages: rows });
});

router.post('/', auth(), async (req, res) => {
  const { to_user_id, body } = req.body;
  if (!body) return res.status(400).json({ error: 'Empty message' });
  const convId = await ensureConversation(req.user.id, Number(to_user_id));
  const [r] = await pool.execute(
    'INSERT INTO messages (conversation_id,sender_id,body) VALUES (?,?,?)',
    [convId, req.user.id, body]
  );
  await pool.execute(
    'INSERT INTO notifications (user_id,category,title,body) VALUES (?,?,?,?)',
    [to_user_id, 'message', 'New message', body.slice(0, 80)]
  );
  res.json({ id: r.insertId, conversation_id: convId });
});

export default router;