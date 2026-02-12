const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function checkCategories() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    const [rows] = await connection.query('SELECT * FROM product_categories');
    console.log('Total categories:', rows.length);
    console.table(rows);

    // Check for duplicates
    const names = rows.map(r => r.category_name);
    const duplicates = names.filter((name, index) => names.indexOf(name) !== index);

    if (duplicates.length > 0) {
        console.log('\n⚠️ DUPLICATES FOUND:', duplicates);
        console.log('\nCleaning up duplicates...');

        // Delete duplicates, keeping only the first occurrence
        const seen = new Set();
        for (const row of rows) {
            if (seen.has(row.category_name)) {
                await connection.execute('DELETE FROM product_categories WHERE category_id = ?', [row.category_id]);
                console.log(`Deleted duplicate: ${row.category_name} (ID: ${row.category_id})`);
            } else {
                seen.add(row.category_name);
            }
        }

        console.log('\n✅ Cleanup complete!');
        const [newRows] = await connection.query('SELECT * FROM product_categories');
        console.log('\nRemaining categories:');
        console.table(newRows);
    } else {
        console.log('\n✅ No duplicates found!');
    }

    await connection.end();
}

checkCategories().catch(console.error);
