import bcrypt from 'bcryptjs';
import { pool } from './db.js';

async function run() {
  const pass = await bcrypt.hash('password123', 10);

  const users = [
    ['Admin User','admin@farmlink.gh','+233200000001','admin','Accra',null],
    ['Kofi Mensah','kofi@farmlink.gh','+233200000002','farmer','Kumasi','Ashanti'],
    ['Ama Owusu','ama@farmlink.gh','+233200000003','farmer','Tamale','Northern'],
    ['Kwame Buyers','kwame@farmlink.gh','+233200000004','buyer','Accra','Greater Accra'],
  ];
  for (const [name,email,phone,role,loc,region] of users) {
    try {
      const [r] = await pool.execute(
        `INSERT INTO users (full_name,email,phone,password_hash,role,location,region)
         VALUES (?,?,?,?,?,?,?)`,
        [name,email,phone,pass,role,loc,region]
      );
      if (role==='farmer') {
        await pool.execute('INSERT INTO farmer_profiles (user_id,farm_name,farm_location,main_crops,farm_size) VALUES (?,?,?,?,?)',
          [r.insertId, name+" Farm", loc, 'Maize, Tomatoes, Cassava', '5 acres']);
      } else if (role==='buyer') {
        await pool.execute('INSERT INTO buyer_profiles (user_id,buyer_category) VALUES (?,?)',
          [r.insertId,'wholesaler']);
      }
    } catch {}
  }

  const [farmers] = await pool.execute("SELECT id FROM users WHERE role='farmer'");
  const products = [
    ['Fresh Tomatoes','Vegetables','Ripe local tomatoes, farm fresh.',520,2400,'kg','2024-11-20','available_now','https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600'],
    ['Sweet Maize','Grains and Cereals','Yellow sweet corn in cobs.',1200,3200,'bags','2024-12-01','preorder','https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600'],
    ['Cassava','Tubers and Roots','Mature cassava roots.',800,1500,'kg','2024-11-15','available_now','https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=600'],
    ['Pineapple','Fruits','Sweet Ghanaian pineapple.',400,2800,'crates','2024-12-10','available_soon','https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600'],
  ];
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const farmer = farmers[i % farmers.length];
    const [r] = await pool.execute(
      `INSERT INTO products (farmer_id,name,category,description,quantity_available,unit,price_per_unit,expected_harvest_date,status,image_url)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [farmer.id, ...p]
    );
    await pool.execute('INSERT INTO inventory (product_id,harvested_qty) VALUES (?,?)', [r.insertId, p[3]]);
  }
  console.log('Seeded. Login: kofi@farmlink.gh / ama@farmlink.gh / kwame@farmlink.gh / admin@farmlink.gh (password123)');
  process.exit(0);
}
run().catch(e => { console.error(e); process.exit(1); });