const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '2361',
    database: process.env.DB_NAME || 'oil',
    multipleStatements: true,
};

async function migrate() {
    let connection;
    try {
        console.log('Connecting to database...');
        connection = await mysql.createConnection(dbConfig);

        console.log('Running migration...');

        // Check if columns exist to avoid error
        const [cols] = await connection.query("SHOW COLUMNS FROM orders LIKE 'payment_status'");
        if (cols.length === 0) {
            console.log('Adding payment_status column...');
            await connection.query("ALTER TABLE orders ADD COLUMN payment_status ENUM('PENDING','PAID','PARTIALLY_PAID') DEFAULT 'PENDING'");
        } else {
            console.log('payment_status column already exists.');
        }

        const [cols2] = await connection.query("SHOW COLUMNS FROM orders LIKE 'previous_balance'");
        if (cols2.length === 0) {
            console.log('Adding previous_balance column...');
            await connection.query("ALTER TABLE orders ADD COLUMN previous_balance DECIMAL(10,2) DEFAULT 0");
        } else {
            console.log('previous_balance column already exists.');
        }

        console.log('Migration complete!');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
