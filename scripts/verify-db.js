const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '2361',
    database: process.env.DB_NAME || 'oil',
};

async function verifyDatabase() {
    let connection;
    try {
        console.log('🔍 Verifying database contents...\n');
        connection = await mysql.createConnection(dbConfig);

        // Check Users
        const [users] = await connection.query('SELECT username, role FROM users');
        console.log('👥 USERS:');
        console.table(users);

        // Check Areas
        const [areas] = await connection.query('SELECT * FROM areas');
        console.log('\n📍 AREAS:');
        console.table(areas);

        // Check Shops
        const [shops] = await connection.query('SELECT shop_id, shop_name, area_id, owner_name, current_balance FROM shops');
        console.log('\n🏪 SHOPS:');
        console.table(shops);

        // Check Categories
        const [categories] = await connection.query('SELECT * FROM product_categories');
        console.log('\n📂 CATEGORIES:');
        console.table(categories);

        // Check Products
        const [products] = await connection.query('SELECT COUNT(*) as total FROM products');
        console.log('\n📦 PRODUCTS:');
        console.log(`   Total Products: ${products[0].total}`);

        console.log('\n✅ Database verification complete!');
        console.log('\n💡 You can now:');
        console.log('   1. Login as Staff (staff / staff123)');
        console.log('   2. Navigate to Areas page');
        console.log('   3. Select an area → shop → category → products');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

verifyDatabase();
