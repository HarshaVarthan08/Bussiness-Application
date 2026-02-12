import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const user = await getUserFromRequest();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;

    try {
        const [orders] = await pool.query<any[]>(
            `SELECT o.*, s.shop_name, s.owner_name, s.phone_number, a.area_name 
       FROM orders o 
       JOIN shops s ON o.shop_id = s.shop_id 
       JOIN areas a ON o.area_id = a.area_id
       WHERE o.order_id = ?`,
            [id]
        );

        if (orders.length === 0) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        const [items] = await pool.query(
            'SELECT * FROM order_items WHERE order_id = ?',
            [id]
        );

        return NextResponse.json({ order: orders[0], items });
    } catch (error) {
        console.error('Invoice error:', error);
        return NextResponse.json({ error: 'Failed to fetch invoice' }, { status: 500 });
    }
}
