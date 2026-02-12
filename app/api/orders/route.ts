import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
    try {
        const [rows] = await pool.query(`
      SELECT o.*, s.shop_name, a.area_name, u.username 
      FROM orders o
      JOIN shops s ON o.shop_id = s.shop_id
      JOIN areas a ON o.area_id = a.area_id
      JOIN users u ON o.user_id = u.user_id
      ORDER BY o.created_at DESC
    `);
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}
