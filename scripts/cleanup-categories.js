const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function cleanupDuplicates() {
    console.log('🧹 Cleaning duplicate categories...\n');

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    try {
        // First, check current state
        const [before] = await connection.query('SELECT category_id, category_name FROM product_categories ORDER BY category_id');
        console.log('Before cleanup:');
        before.forEach(row => console.log(`  ID: ${row.category_id}, Name: ${row.category_name}`));
        console.log(`  Total: ${before.length} categories\n`);

        // Delete all categories first
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('DELETE FROM product_categories WHERE category_id > 3'); // Keep first 3

        // Ensure we have exactly these 3
        const [existing] = await connection.query('SELECT category_name FROM product_categories');
        const existingNames = existing.map(r => r.category_name);

        // Insert missing ones
        if (!existingNames.includes('NISHA (Pure Oils)')) {
            await connection.execute("INSERT INTO product_categories (category_name) VALUES ('NISHA (Pure Oils)')");
        }
        if (!existingNames.includes('MIXED Oil')) {
            await connection.execute("INSERT INTO product_categories (category_name) VALUES ('MIXED Oil')");
        }
        if (!existingNames.includes('PALM Oil')) {
            await connection.execute("INSERT INTO product_categories (category_name) VALUES ('PALM Oil')");
        }

        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        // Check final state
        const [after] = await connection.query('SELECT category_id, category_name FROM product_categories ORDER BY category_id');
        console.log('After cleanup:');
        after.forEach(row => console.log(`  ID: ${row.category_id}, Name: ${row.category_name}`));
        console.log(`  Total: ${after.length} categories\n`);

        console.log('✅ Cleanup complete!');
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
    }
}

cleanupDuplicates();
