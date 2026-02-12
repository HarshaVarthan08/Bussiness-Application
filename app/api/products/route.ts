import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');

    try {
        let query = `
      SELECT p.*, c.category_name 
      FROM products p 
      JOIN product_categories c ON p.category_id = c.category_id
    `;
        const params = [];
        if (categoryId) {
            query += ' WHERE p.category_id = ?';
            params.push(categoryId);
        }
        const [rows] = await pool.query(query, params);
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
    }
}
