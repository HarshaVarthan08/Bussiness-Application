import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const areaId = searchParams.get('areaId');

    try {
        let query = 'SELECT s.*, a.area_name FROM shops s JOIN areas a ON s.area_id = a.area_id';
        const params = [];
        if (areaId) {
            query += ' WHERE s.area_id = ?';
            params.push(areaId);
        }
        const [rows] = await pool.query(query, params);
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch shops' }, { status: 500 });
    }
}
