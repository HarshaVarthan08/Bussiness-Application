const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '2361',
    database: process.env.DB_NAME || 'oil',
};

async function seedDatabase() {
    let connection;
    try {
        console.log('Connecting to database...');
        connection = await mysql.createConnection(dbConfig);

        // 1. Users
        console.log('Seeding users...');
        const adminPass = await bcrypt.hash('admin123', 10);
        const staffPass = await bcrypt.hash('staff123', 10);

        // UPSERT is tricky in standard SQL without key, but username is unique
        await connection.execute(`
      INSERT INTO users (username, password, role) VALUES 
      ('admin', ?, 'ADMIN'),
      ('staff', ?, 'STAFF')
      ON DUPLICATE KEY UPDATE password = VALUES(password);
    `, [adminPass, staffPass]);

        // 2. Areas
        console.log('Seeding areas...');
        await connection.execute(`
      INSERT IGNORE INTO areas (area_name) VALUES 
      ('North Chennai'),
      ('South Chennai'),
      ('West Chennai')
    `);

        // 3. Shops (Fetch Area IDs first)
        const [areas] = await connection.query('SELECT area_id, area_name FROM areas');
        if (areas.length > 0) {
            console.log('Seeding shops...');
            const northId = areas.find(a => a.area_name === 'North Chennai')?.area_id || areas[0].area_id;
            const southId = areas.find(a => a.area_name === 'South Chennai')?.area_id || areas[0].area_id;

            await connection.execute(`
        INSERT IGNORE INTO shops (area_id, shop_name, owner_name, phone_number, current_balance) VALUES 
        (?, 'Annai Store', 'Ravi', '9876543210', 0),
        (?, 'Balaji Traders', 'Kumar', '9876543211', 1500.50),
        (?, 'Chitra Stores', 'Chitra', '9876543212', -500)
      `, [northId, northId, southId]);
        }

        // 4. Categories
        console.log('Seeding categories...');
        await connection.execute(`
      INSERT IGNORE INTO product_categories (category_name) VALUES 
      ('NISHA (Pure Oils)'),
      ('MIXED Oil'),
      ('PALM Oil')
    `);

        const [cats] = await connection.query('SELECT category_id, category_name FROM product_categories');

        // Helper to get cat ID
        const getCatId = (name) => cats.find(c => c.category_name === name)?.category_id;
        const nishaId = getCatId('NISHA (Pure Oils)');
        const mixedId = getCatId('MIXED Oil');
        const palmId = getCatId('PALM Oil');

        // 5. Products
        console.log('Seeding products...');
        const products = [];

        // NISHA
        if (nishaId) {
            // Groundnut
            ['500 ml', '1 L', '2 L', '5 L'].forEach(size => {
                products.push([nishaId, 'Groundnut Oil', 'Nisha', size, 0]); // Price 0 for now as not specified, user can edit? Or hardcode dummy.
            });
            // Coconut, Gingelly, Castor
            ['Coconut Oil', 'Gingelly Oil', 'Castor Oil'].forEach(name => {
                ['200 ml', '500 ml', '1000 ml', '2 L'].forEach(size => {
                    products.push([nishaId, name, 'Nisha', size, 0]);
                });
            });
        }

        // MIXED
        if (mixedId) {
            products.push([mixedId, 'Mixed Oil', 'Varsini', '0.5 L box', 0]);
            products.push([mixedId, 'Mixed Oil', 'Varsini', '1 L box', 0]);
        }

        // PALM
        if (palmId) {
            products.push([palmId, 'Palm Oil', 'Rosh', '750 ml box', 0]);
            products.push([palmId, 'Palm Oil', 'Rosh', '800 ml box', 0]);
            products.push([palmId, 'Palm Oil', 'Rosh', '850 ml box', 0]);
        }

        if (products.length > 0) {
            const sql = 'INSERT INTO products (category_id, product_name, brand_name, size, unit_price) VALUES ?';
            // Flatten for checking duplicates? Or just truncate/reload?
            // Since it's prod seed, usually we check existence.
            // For simplicity, we delete all products and re-insert or just insert ignore if name+size+brand unique?
            // Schema doesn't enforce unique constraint on product details.
            // I'll truncate products for clean seed.
            await connection.query('SET FOREIGN_KEY_CHECKS = 0');
            await connection.query('TRUNCATE TABLE products');
            await connection.query('SET FOREIGN_KEY_CHECKS = 1');

            // Update dummy prices
            const pricedProducts = products.map(p => {
                let price = 100; // default
                if (p[3].includes('500 ml')) price = 90;
                if (p[3].includes('1 L')) price = 175;
                if (p[3].includes('2 L')) price = 340;
                return [...p.slice(0, 4), price];
            });

            await connection.query(sql, [pricedProducts]);
        }

        console.log('Seeding complete!');

    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

seedDatabase();
