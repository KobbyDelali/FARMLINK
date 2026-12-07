CREATE DATABASE IF NOT EXISTS farmlink CHARACTER SET utf8mb4;
USE farmlink;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  phone VARCHAR(40),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('farmer','buyer','admin') NOT NULL,
  location VARCHAR(120),
  town VARCHAR(120),
  region VARCHAR(120),
  country VARCHAR(80) DEFAULT 'Ghana',
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS farmer_profiles (
  user_id INT PRIMARY KEY,
  farm_name VARCHAR(160),
  farm_location VARCHAR(200),
  main_crops VARCHAR(255),
  farm_size VARCHAR(80),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS buyer_profiles (
  user_id INT PRIMARY KEY,
  buyer_category ENUM('wholesaler','retailer','restaurant','consumer','other'),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT NOT NULL,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT,
  image_url VARCHAR(500),
  quantity_available DECIMAL(12,2) DEFAULT 0,
  unit VARCHAR(30) DEFAULT 'kg',
  price_per_unit DECIMAL(12,2) NOT NULL,
  expected_harvest_date DATE,
  delivery_options VARCHAR(200),
  status ENUM('available_now','available_soon','preorder','sold_out','paused') DEFAULT 'available_now',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_category (category),
  INDEX idx_farmer (farmer_id),
  INDEX idx_status (status)
);

CREATE TABLE IF NOT EXISTS inventory (
  product_id INT PRIMARY KEY,
  harvested_qty DECIMAL(12,2) DEFAULT 0,
  reserved_qty DECIMAL(12,2) DEFAULT 0,
  sold_qty DECIMAL(12,2) DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  buyer_id INT NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL,
  status ENUM('pending','accepted','ready','delivered','cancelled') DEFAULT 'pending',
  payment_status ENUM('unpaid','paid','refunded') DEFAULT 'unpaid',
  delivery_option VARCHAR(80),
  is_preorder TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (buyer_id) REFERENCES users(id),
  INDEX idx_buyer (buyer_id),
  INDEX idx_status (status)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  farmer_id INT NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (farmer_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  reference VARCHAR(120),
  amount DECIMAL(12,2),
  provider VARCHAR(40) DEFAULT 'paystack',
  status ENUM('pending','success','failed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

CREATE TABLE IF NOT EXISTS weather_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT NOT NULL,
  alert_type VARCHAR(80),
  crop_name VARCHAR(120),
  weather_condition VARCHAR(160),
  forecast_date DATE,
  priority ENUM('critical','high','medium','low') DEFAULT 'medium',
  recommended_action TEXT,
  is_read TINYINT(1) DEFAULT 0,
  dedupe_key VARCHAR(200) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category VARCHAR(60),
  title VARCHAR(160),
  body TEXT,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id, is_read)
);

CREATE TABLE IF NOT EXISTS conversations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_a INT NOT NULL,
  user_b INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_pair (user_a, user_b)
);

CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT NOT NULL,
  sender_id INT NOT NULL,
  body TEXT NOT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);