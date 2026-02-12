import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function POST(req: Request) {
    const user = await getUserFromRequest();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    const { shopName, areaId, ownerName, phoneNumber } = await req.json();

    await pool.query(
        'INSERT INTO shops (shop_name, area_id, owner_name, phone_number, current_balance) VALUES (?, ?, ?, ?, 0)',
        [shopName, areaId, ownerName, phoneNumber]
    );
    return NextResponse.json({ message: 'Shop created' });
}

export async function DELETE(req: Request) {
    const user = await getUserFromRequest();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    try {
        await pool.query('DELETE FROM shops WHERE shop_id = ?', [id]);
        return NextResponse.json({ message: 'Shop deleted' });
    } catch (e) {
        return NextResponse.json({ error: 'Failed (Shop might have orders)' }, { status: 500 });
    }
}
