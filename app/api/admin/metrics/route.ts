import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET() {
    const user = await getUserFromRequest();

    if (!user || user.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    try {
        const connection = await pool.getConnection();

        const [totalRevenue] = await connection.query('SELECT SUM(total_amount) as total FROM orders');
        const [pendingPayment] = await connection.query('SELECT SUM(total_amount) as total FROM orders WHERE payment_status = "PENDING"');
        const [totalOrders] = await connection.query('SELECT COUNT(*) as count FROM orders');

        // Chart Data: Orders over time
        const [ordersOverTime] = await connection.query(`
          SELECT DATE(created_at) as date, COUNT(*) as count, SUM(total_amount) as revenue 
          FROM orders 
          GROUP BY DATE(created_at) 
          ORDER BY DATE(created_at) DESC LIMIT 7
      `);

        // Category Sales
        const [categorySales] = await connection.query(`
          SELECT category, SUM(total_price) as value 
          FROM order_items 
          GROUP BY category
      `);


        // Recent Activities - Last 5 activities  
        let activities: any[] = [];
        try {
            const [recentActivities] = await connection.query(`
              SELECT 
                o.order_id as id,
                o.created_at as timestamp,
                o.total_amount as amount,
                o.payment_status,
                s.shop_name
              FROM orders o
              JOIN shops s ON o.shop_id = s.shop_id
              ORDER BY o.created_at DESC
              LIMIT 5
          `);

            connection.release();

            // Format activities with proper labels
            activities = (recentActivities as any[]).map(activity => {
                const now = new Date();
                const activityTime = new Date(activity.timestamp);
                const diffMs = now.getTime() - activityTime.getTime();
                const diffMins = Math.floor(diffMs / 60000);
                const diffHours = Math.floor(diffMs / 3600000);
                const diffDays = Math.floor(diffMs / 86400000);

                let timeAgo = '';
                if (diffMins < 60) {
                    timeAgo = `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
                } else if (diffHours < 24) {
                    timeAgo = `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
                } else {
                    timeAgo = `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
                }

                return {
                    icon: activity.payment_status === 'PAID' ? '💰' : activity.payment_status === 'PENDING' ? '⚠️' : '📦',
                    title: activity.payment_status === 'PAID'
                        ? 'Payment Received'
                        : activity.payment_status === 'PENDING'
                            ? 'Pending Payment'
                            : 'Order Placed',
                    description: activity.payment_status === 'PAID'
                        ? `₹${activity.amount} from ${activity.shop_name}`
                        : activity.payment_status === 'PENDING'
                            ? `₹${activity.amount} from ${activity.shop_name}`
                            : `Order #${activity.id} from ${activity.shop_name}`,
                    time: timeAgo,
                    color: activity.payment_status === 'PAID'
                        ? 'bg-green-100'
                        : activity.payment_status === 'PENDING'
                            ? 'bg-yellow-100'
                            : 'bg-blue-100'
                };
            });
        } catch (activityError: any) {
            console.error('Failed to fetch activities:', activityError.message);
            connection.release();
            // Continue with empty activities array
        }

        return NextResponse.json({
            summary: {
                revenue: (totalRevenue as any)[0].total || 0,
                pending: (pendingPayment as any)[0].total || 0,
                orders: (totalOrders as any)[0].count || 0
            },
            charts: {
                ordersOverTime,
                categorySales
            },
            activities: activities
        });
    } catch (e: any) {
        console.error('Admin metrics error:', e.message, e.stack);
        return NextResponse.json({
            error: 'Failed to fetch metrics',
            details: e.message
        }, { status: 500 });
    }
}
