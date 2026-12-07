import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Get all active farmers for the map
router.get('/farmers/list', async (req, res) => {
  try {
    const [farmers] = await pool.execute(
      `SELECT u.id, u.full_name, u.location, u.town, u.region, u.latitude, u.longitude,
              f.farm_name, f.main_crops
       FROM users u
       LEFT JOIN farmer_profiles f ON f.user_id = u.id
       WHERE u.role = 'farmer' AND u.is_active = 1`
    );
    
    // Clean up the data for the frontend
    const mappedFarmers = farmers.map(f => ({
      id: f.id,
      name: f.full_name,
      farm_name: f.farm_name || `${f.full_name}'s Farm`,
      location: f.town || f.location || f.region || 'Ghana',
      crops: f.main_crops || 'Various crops',
      lat: f.latitude ? Number(f.latitude) : null,
      lng: f.longitude ? Number(f.longitude) : null
    }));

    res.json(mappedFarmers);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/', async (req, res) => {
  const { category, location, minPrice, maxPrice, search, status } = req.query;
  let sql = `SELECT p.*, u.full_name AS farmer_name, u.location AS farm_location
             FROM products p JOIN users u ON u.id = p.farmer_id
             WHERE u.is_active = 1`;
  const params = [];
  if (category) { sql += ' AND p.category = ?'; params.push(category); }
  if (status)   { sql += ' AND p.status = ?'; params.push(status); }
  if (location) { sql += ' AND (u.location LIKE ? OR u.town LIKE ? OR u.region LIKE ?)';
                  const l = `%${location}%`; params.push(l, l, l); }
  if (minPrice) { sql += ' AND p.price_per_unit >= ?'; params.push(minPrice); }
  if (maxPrice) { sql += ' AND p.price_per_unit <= ?'; params.push(maxPrice); }
  if (search)   { sql += ' AND (p.name LIKE ? OR p.description LIKE ?)';
                  const s = `%${search}%`; params.push(s, s); }
  sql += ' ORDER BY p.created_at DESC LIMIT 200';
  const [rows] = await pool.execute(sql, params);
  res.json(rows);
});

router.get('/mine', auth(['farmer']), async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT * FROM products WHERE farmer_id=? ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT p.*, u.full_name AS farmer_name, u.location AS farm_location, u.phone AS farmer_phone
     FROM products p JOIN users u ON u.id=p.farmer_id WHERE p.id=?`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

router.post('/', auth(['farmer']), async (req, res) => {
  const {
    name, category, description, image_url, quantity_available, unit,
    price_per_unit, expected_harvest_date, delivery_options, status
  } = req.body;
  if (!name || !category || !price_per_unit) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.execute(
      `INSERT INTO products
        (farmer_id,name,category,description,image_url,quantity_available,unit,price_per_unit,expected_harvest_date,delivery_options,status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [req.user.id, name, category, description || '', image_url || null,
       quantity_available || 0, unit || 'kg', price_per_unit,
       expected_harvest_date || null, delivery_options || '', status || 'available_now']
    );
    await conn.execute(
      `INSERT INTO inventory (product_id, harvested_qty, reserved_qty, sold_qty) VALUES (?,?,0,0)`,
      [r.insertId, quantity_available || 0]
    );
    await conn.commit();
    res.json({ id: r.insertId });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ error: e.message });
  } finally { conn.release(); }
});

router.put('/:id', auth(['farmer']), async (req, res) => {
  const [own] = await pool.execute(
    'SELECT id FROM products WHERE id=? AND farmer_id=?',
    [req.params.id, req.user.id]
  );
  if (!own.length) return res.status(403).json({ error: 'Not yours' });
  const {
    name, category, description, image_url, quantity_available, unit,
    price_per_unit, expected_harvest_date, delivery_options, status
  } = req.body;
  await pool.execute(
    `UPDATE products SET name=COALESCE(?,name), category=COALESCE(?,category),
      description=COALESCE(?,description), image_url=COALESCE(?,image_url),
      quantity_available=COALESCE(?,quantity_available), unit=COALESCE(?,unit),
      price_per_unit=COALESCE(?,price_per_unit),
      expected_harvest_date=COALESCE(?,expected_harvest_date),
      delivery_options=COALESCE(?,delivery_options), status=COALESCE(?,status)
     WHERE id=?`,
    [name, category, description, image_url, quantity_available, unit,
     price_per_unit, expected_harvest_date, delivery_options, status, req.params.id]
  );
  if (quantity_available !== undefined) {
    await pool.execute('UPDATE inventory SET harvested_qty=? WHERE product_id=?',
      [quantity_available, req.params.id]);
  }
  res.json({ ok: true });
});

router.delete('/:id', auth(['farmer']), async (req, res) => {
  await pool.execute('DELETE FROM products WHERE id=? AND farmer_id=?',
    [req.params.id, req.user.id]);
  res.json({ ok: true });
});

export default router;