import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { ResultSetHeader } from 'mysql2';

export async function POST(req: Request) {
    const user = await getUserFromRequest();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { shopId, areaId, items, totalAmount } = await req.json();

    if (!shopId || !items || items.length === 0) {
        return NextResponse.json({ error: 'Invalid order data' }, { status: 400 });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Fetch Current Balance (Previous Balance)
        const [shopRows] = await connection.query<any[]>('SELECT current_balance FROM shops WHERE shop_id = ? FOR UPDATE', [shopId]);
        const previousBalance = shopRows[0]?.current_balance || 0;

        // 2. Insert Order
        const [orderResult] = await connection.query<ResultSetHeader>(
            'INSERT INTO orders (shop_id, area_id, user_id, total_amount, previous_balance, payment_status) VALUES (?, ?, ?, ?, ?, "PENDING")',
            [shopId, areaId, user.userId, totalAmount, previousBalance]
        );
        const orderId = orderResult.insertId;

        // 2. Insert Items
        const itemValues = items.map((item: any) => [
            orderId,
            item.category,
            item.product_name,
            item.brand_name,
            item.size,
            item.quantity,
            item.unit_price,
            item.total_price
        ]);

        await connection.query(
            'INSERT INTO order_items (order_id, category, product_name, brand_name, size, quantity, unit_price, total_price) VALUES ?',
            [itemValues]
        );

        // 3. Update Balance
        await connection.query(
            'UPDATE shops SET current_balance = current_balance + ? WHERE shop_id = ?',
            [totalAmount, shopId]
        );

        await connection.commit();
        return NextResponse.json({ message: 'Order confirmed', orderId });

    } catch (error) {
        await connection.rollback();
        console.error('Order error:', error);
        return NextResponse.json({ error: 'Failed to process order' }, { status: 500 });
    } finally {
        connection.release();
    }
}
