import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await getUserFromRequest();

    if (!user || user.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const { id } = await params;
    const { paymentStatus } = await req.json();

    if (!['PENDING', 'PAID', 'PARTIALLY_PAID'].includes(paymentStatus)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    try {
        await pool.query('UPDATE orders SET payment_status = ? WHERE order_id = ?', [paymentStatus, id]);
        return NextResponse.json({ message: 'Status updated' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
    }
}
