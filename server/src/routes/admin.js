import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/stats', auth(['admin']), async (req, res) => {
  const q = async sql => (await pool.execute(sql))[0][0].c;
  const users   = await q('SELECT COUNT(*) c FROM users');
  const farmers = await q("SELECT COUNT(*) c FROM users WHERE role='farmer'");
  const buyers  = await q("SELECT COUNT(*) c FROM users WHERE role='buyer'");
  const products= await q('SELECT COUNT(*) c FROM products');
  const orders  = await q('SELECT COUNT(*) c FROM orders');
  const pending = await q("SELECT COUNT(*) c FROM orders WHERE status='pending'");
  const completed = await q("SELECT COUNT(*) c FROM orders WHERE status='delivered'");
  const [tx] = await pool.execute("SELECT COALESCE(SUM(total_amount),0) s FROM orders");
  res.json({ users, farmers, buyers, products, orders, pending, completed, revenue: tx[0].s });
});

router.get('/users', auth(['admin']), async (req, res) => {
  const { role } = req.query;
  let sql = 'SELECT id,full_name,email,role,location,is_active,created_at FROM users';
  const p = [];
  if (role) { sql += ' WHERE role=?'; p.push(role); }
  sql += ' ORDER BY created_at DESC LIMIT 500';
  const [rows] = await pool.execute(sql, p);
  res.json(rows);
});

router.patch('/users/:id/active', auth(['admin']), async (req, res) => {
  await pool.execute('UPDATE users SET is_active=? WHERE id=?', [req.body.active ? 1 : 0, req.params.id]);
  res.json({ ok: true });
});

router.get('/orders', auth(['admin']), async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT o.*, u.full_name AS buyer_name FROM orders o JOIN users u ON u.id=o.buyer_id
     ORDER BY o.created_at DESC LIMIT 500`
  );
  res.json(rows);
});

router.get('/analytics', auth(['admin']), async (req, res) => {
  const [regs] = await pool.execute(
    `SELECT DATE(created_at) d, COUNT(*) c FROM users GROUP BY d ORDER BY d DESC LIMIT 30`
  );
  const [cats] = await pool.execute(
    `SELECT category, COUNT(*) c FROM products GROUP BY category`
  );
  const [rev] = await pool.execute(
    `SELECT DATE_FORMAT(created_at,'%Y-%m') m, SUM(total_amount) v FROM orders GROUP BY m ORDER BY m DESC LIMIT 12`
  );
  res.json({ registrations: regs, categories: cats, revenue: rev });
});

export default router;