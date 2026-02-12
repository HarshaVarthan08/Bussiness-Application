import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET() {
    const user = await getUserFromRequest();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const connection = await pool.getConnection();

        // Orders created today by this user
        const [todayOrders] = await connection.query(
            'SELECT COUNT(*) as count FROM orders WHERE user_id = ? AND DATE(created_at) = CURDATE()',
            [user.userId]
        );

        // Pending orders (overall or this user?) 
        // Usually staff wants to see their pending payments? 
        // Let's show total pending for the system if they are operational staff, 
        // or just their own. I'll show their own for now.
        const [pendingOrders] = await connection.query(
            'SELECT COUNT(*) as count FROM orders WHERE user_id = ? AND payment_status = "PENDING"',
            [user.userId]
        );

        // Total shops in their areas? 
        // Or just total shops count.
        const [totalShops] = await connection.query('SELECT COUNT(*) as count FROM shops');

        // Recent 5 invoices
        const [recentInvoices] = await connection.query(`
          SELECT o.order_id, s.shop_name, o.total_amount, o.created_at, o.payment_status
          FROM orders o
          JOIN shops s ON o.shop_id = s.shop_id
          WHERE o.user_id = ?
          ORDER BY o.created_at DESC
          LIMIT 5
      `, [user.userId]);

        connection.release();

        return NextResponse.json({
            summary: {
                todayOrders: (todayOrders as any)[0].count || 0,
                pendingOrders: (pendingOrders as any)[0].count || 0,
                totalShops: (totalShops as any)[0].count || 0
            },
            recentInvoices
        });
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: 'Failed to fetch metrics' }, { status: 500 });
    }
}
