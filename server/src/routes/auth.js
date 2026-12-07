import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

function sign(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.full_name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

router.post('/register', async (req, res) => {
  const {
    full_name, email, phone, password, role,
    location, town, region, country, latitude, longitude,
    farm_name, farm_location, main_crops, farm_size,
    buyer_category
  } = req.body;

  // 1. Basic Required Fields
  if (!full_name || !email || !password || !role || !phone) {
    return res.status(400).json({ error: 'Name, email, phone, password, and role are required.' });
  }

  // 2. Name validation (at least 3 chars, only letters and spaces)
  if (full_name.trim().length < 3 || !/^[a-zA-Z\s]+$/.test(full_name)) {
    return res.status(400).json({ error: 'Full name must be at least 3 characters and contain only letters.' });
  }

  // 3. Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  // 4. Phone validation (Ghana format: +233 or 0 followed by 9 digits)
  const phoneRegex = /^(?:\+233|0)\d{9}$/;
  if (!phoneRegex.test(phone)) {
    return res.status(400).json({ error: 'Please provide a valid Ghanaian phone number (e.g., 0244123456 or +233244123456).' });
  }

  // 5. Password strength (min 6 chars)
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  // 6. Role validation
  if (!['farmer', 'buyer'].includes(role)) {
    return res.status(400).json({ error: 'Invalid account type selected.' });
  }

  // 7. Role-specific validation
  if (role === 'farmer' && !farm_name) {
    return res.status(400).json({ error: 'Farm name is required for farmers.' });
  }
  if (role === 'buyer' && !buyer_category) {
    return res.status(400).json({ error: 'Buyer category is required for buyers.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const hash = await bcrypt.hash(password, 10);
    
    // Insert User
       const [r] = await conn.execute(
      `INSERT INTO users (full_name,email,phone,password_hash,role,location,town,region,country,latitude,longitude)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [full_name, email, phone, hash, role, location || null, town || null, region || null, country || 'Ghana', latitude || null, longitude || null]
    );
    const userId = r.insertId;

    // Insert Profile
    if (role === 'farmer') {
      await conn.execute(
        `INSERT INTO farmer_profiles (user_id,farm_name,farm_location,main_crops,farm_size)
         VALUES (?,?,?,?,?)`,
        [userId, farm_name, farm_location || '', main_crops || '', farm_size || '']
      );
    } else {
      await conn.execute(
        `INSERT INTO buyer_profiles (user_id,buyer_category) VALUES (?,?)`,
        [userId, buyer_category]
      );
    }
    
    await conn.commit();
    const [rows] = await conn.execute('SELECT * FROM users WHERE id=?', [userId]);
    res.json({ token: sign(rows[0]), user: rows[0] });
  } catch (e) {
    await conn.rollback();
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email address already exists.' });
    }
    res.status(500).json({ error: e.message });
  } finally {
    conn.release();
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await pool.execute('SELECT * FROM users WHERE email=?', [email]);
  if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
  const user = rows[0];
  if (!user.is_active) return res.status(403).json({ error: 'Account disabled' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ token: sign(user), user });
});

router.get('/me', auth(), async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT id,full_name,email,phone,role,location,town,region,country,latitude,longitude FROM users WHERE id=?',
    [req.user.id]
  );
  res.json(rows[0]);
});

router.put('/me', auth(), async (req, res) => {
  const { full_name, phone, location, town, region, country, latitude, longitude } = req.body;
  await pool.execute(
    `UPDATE users SET full_name=COALESCE(?,full_name), phone=COALESCE(?,phone),
       location=COALESCE(?,location), town=COALESCE(?,town),
       region=COALESCE(?,region), country=COALESCE(?,country),
       latitude=COALESCE(?,latitude), longitude=COALESCE(?,longitude)
     WHERE id=?`,
    [full_name, phone, location, town, region, country, latitude, longitude, req.user.id]
  );
  res.json({ ok: true });
});

// 1. Verify Identity (Email & Phone)
router.post('/verify-identity', async (req, res) => {
  const { email, phone } = req.body;
  if (!email || !phone) {
    return res.status(400).json({ error: 'Email and phone number are required' });
  }

  try {
    const [rows] = await pool.execute(
      'SELECT id FROM users WHERE email=? AND phone=?',
      [email, phone]
    );
    
    if (!rows.length) {
      return res.status(404).json({ error: 'No account found matching that email and phone number.' });
    }
    
    res.json({ ok: true, message: 'Identity verified' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 2. Reset Password
router.post('/reset-password', async (req, res) => {
  const { email, phone, new_password } = req.body;
  if (!email || !phone || !new_password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const hash = await bcrypt.hash(new_password, 10);
    // We use email AND phone again to ensure they can't reset someone else's password
    const [result] = await pool.execute(
      'UPDATE users SET password_hash=? WHERE email=? AND phone=?',
      [hash, email, phone]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    res.json({ ok: true, message: 'Password reset successfully' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;