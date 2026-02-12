const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '2361',
  multipleStatements: true, // Needed for schema script
};

async function setupDatabase() {
  let connection;
  try {
    // 1. Connect without Database to create it
    console.log('Connecting to MySQL server...');
    connection = await mysql.createConnection(dbConfig);
    
    console.log('Creating database if not exists...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'oil'}\`;`);
    
    console.log(`Using database ${process.env.DB_NAME || 'oil'}...`);
    await connection.query(`USE \`${process.env.DB_NAME || 'oil'}\`;`);

    // 2. Define Schema
    const schema = `
      -- Users
      CREATE TABLE IF NOT EXISTS users (
          user_id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(50) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          role ENUM('ADMIN','STAFF') NOT NULL,
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Areas
      CREATE TABLE IF NOT EXISTS areas (
          area_id INT AUTO_INCREMENT PRIMARY KEY,
          area_name VARCHAR(100) NOT NULL
      );

      -- Shops
      CREATE TABLE IF NOT EXISTS shops (
          shop_id INT AUTO_INCREMENT PRIMARY KEY,
          area_id INT NOT NULL,
          shop_name VARCHAR(100) NOT NULL,
          owner_name VARCHAR(100),
          phone_number VARCHAR(15),
          current_balance DECIMAL(10,2) DEFAULT 0,
          FOREIGN KEY (area_id) REFERENCES areas(area_id)
      );

      -- Product Categories
      CREATE TABLE IF NOT EXISTS product_categories (
          category_id INT AUTO_INCREMENT PRIMARY KEY,
          category_name VARCHAR(50) NOT NULL
      );

      -- Products
      CREATE TABLE IF NOT EXISTS products (
          product_id INT AUTO_INCREMENT PRIMARY KEY,
          category_id INT NOT NULL,
          product_name VARCHAR(100),
          brand_name VARCHAR(100),
          size VARCHAR(20),
          unit_price DECIMAL(10,2),
          FOREIGN KEY (category_id) REFERENCES product_categories(category_id)
      );

      -- Orders
      CREATE TABLE IF NOT EXISTS orders (
          order_id INT AUTO_INCREMENT PRIMARY KEY,
          shop_id INT NOT NULL,
          area_id INT NOT NULL,
          user_id INT NOT NULL,
          total_amount DECIMAL(10,2),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (shop_id) REFERENCES shops(shop_id),
          FOREIGN KEY (area_id) REFERENCES areas(area_id),
          FOREIGN KEY (user_id) REFERENCES users(user_id)
      );

      -- Order Items
      CREATE TABLE IF NOT EXISTS order_items (
          order_item_id INT AUTO_INCREMENT PRIMARY KEY,
          order_id INT NOT NULL,
          category VARCHAR(50),
          product_name VARCHAR(100),
          brand_name VARCHAR(100),
          size VARCHAR(20),
          quantity INT,
          unit_price DECIMAL(10,2),
          total_price DECIMAL(10,2),
          FOREIGN KEY (order_id) REFERENCES orders(order_id)
      );

      -- Invoices
      CREATE TABLE IF NOT EXISTS invoices (
          invoice_id INT AUTO_INCREMENT PRIMARY KEY,
          order_id INT NOT NULL,
          invoice_number VARCHAR(50) UNIQUE,
          invoice_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          pdf_path VARCHAR(255),
          FOREIGN KEY (order_id) REFERENCES orders(order_id)
      );
    `;

    console.log(' executing schema...');
    await connection.query(schema);
    
    console.log('Database setup complete!');

  } catch (error) {
    console.error('Error setting up database:', error);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

setupDatabase();
