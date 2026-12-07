import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Buyer places order (transactional - reserves stock)
router.post('/', auth(['buyer']), async (req, res) => {
  const { items, delivery_option, is_preorder } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'No items' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let total = 0;
    const resolved = [];
    for (const it of items) {
      const [p] = await conn.execute(
        'SELECT id, farmer_id, price_per_unit, quantity_available FROM products WHERE id=? FOR UPDATE',
        [it.product_id]
      );
      if (!p.length) throw new Error(`Product ${it.product_id} not found`);
      const prod = p[0];
      if (Number(prod.quantity_available) < Number(it.quantity)) {
        throw new Error(`Insufficient stock for product ${prod.id}`);
      }
      total += Number(prod.price_per_unit) * Number(it.quantity);
      resolved.push({ ...it, unit_price: prod.price_per_unit, farmer_id: prod.farmer_id });
    }

    const [ord] = await conn.execute(
      `INSERT INTO orders (buyer_id,total_amount,delivery_option,is_preorder) VALUES (?,?,?,?)`,
      [req.user.id, total, delivery_option || 'pickup', is_preorder ? 1 : 0]
    );
    const orderId = ord.insertId;

    for (const it of resolved) {
      await conn.execute(
        `INSERT INTO order_items (order_id,product_id,farmer_id,quantity,unit_price) VALUES (?,?,?,?,?)`,
        [orderId, it.product_id, it.farmer_id, it.quantity, it.unit_price]
      );
      await conn.execute(
        `UPDATE products SET quantity_available = quantity_available - ? WHERE id=?`,
        [it.quantity, it.product_id]
      );
      await conn.execute(
        `UPDATE inventory SET reserved_qty = reserved_qty + ? WHERE product_id=?`,
        [it.quantity, it.product_id]
      );
      // notify farmer
      await conn.execute(
        `INSERT INTO notifications (user_id,category,title,body)
         VALUES (?,?,?,?)`,
        [it.farmer_id, 'new_order', 'New order received',
         `You have a new order (#${orderId}) for ${it.quantity} units.`]
      );
    }
    await conn.commit();
    res.json({ order_id: orderId, total });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ error: e.message });
  } finally { conn.release(); }
});

// Buyer: my orders
router.get('/mine', auth(['buyer']), async (req, res) => {
  const [orders] = await pool.execute(
    'SELECT * FROM orders WHERE buyer_id=? ORDER BY created_at DESC',
    [req.user.id]
  );
  for (const o of orders) {
    const [items] = await pool.execute(
      `SELECT oi.*, p.name AS product_name, p.image_url, u.full_name AS farmer_name
       FROM order_items oi JOIN products p ON p.id=oi.product_id
       JOIN users u ON u.id=oi.farmer_id WHERE oi.order_id=?`,
      [o.id]
    );
    o.items = items;
  }
  res.json(orders);
});

// Farmer: incoming orders
// Farmer: incoming orders
router.get('/incoming', auth(['farmer']), async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT oi.id AS item_id, oi.quantity, oi.unit_price,
            o.id AS order_id, o.status, o.payment_status, o.created_at, o.delivery_option,
            p.name AS product_name, p.id AS product_id,
            ub.id AS buyer_id, ub.full_name AS buyer_name, ub.phone AS buyer_phone, ub.location AS buyer_location
     FROM order_items oi
     JOIN orders o ON o.id=oi.order_id
     JOIN products p ON p.id=oi.product_id
     JOIN users ub ON ub.id=o.buyer_id
     WHERE oi.farmer_id=?
     ORDER BY o.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// Farmer updates order status
router.patch('/:id/status', auth(['farmer','admin']), async (req, res) => {
  const { status } = req.body;
  if (!['pending','accepted','ready','delivered','cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute('SELECT * FROM orders WHERE id=? FOR UPDATE', [req.params.id]);
    if (!rows.length) throw new Error('Order not found');
    const order = rows[0];

    const [items] = await conn.execute('SELECT * FROM order_items WHERE order_id=?', [req.params.id]);

    if (status === 'cancelled' && order.status !== 'cancelled') {
      for (const it of items) {
        await conn.execute('UPDATE products SET quantity_available = quantity_available + ? WHERE id=?',
          [it.quantity, it.product_id]);
        await conn.execute('UPDATE inventory SET reserved_qty = GREATEST(reserved_qty - ?,0) WHERE product_id=?',
          [it.quantity, it.product_id]);
      }
    }
    if (status === 'delivered' && order.status !== 'delivered') {
      for (const it of items) {
        await conn.execute('UPDATE inventory SET reserved_qty = GREATEST(reserved_qty - ?,0), sold_qty = sold_qty + ? WHERE product_id=?',
          [it.quantity, it.quantity, it.product_id]);
      }
    }
    await conn.execute('UPDATE orders SET status=? WHERE id=?', [status, req.params.id]);
    await conn.execute(
      'INSERT INTO notifications (user_id,category,title,body) VALUES (?,?,?,?)',
      [order.buyer_id, 'order_update', `Order #${order.id} ${status}`,
       `Your order status was updated to ${status}.`]
    );
    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ error: e.message });
  } finally { conn.release(); }
});

export default router;