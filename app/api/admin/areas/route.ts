import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function POST(req: Request) {
    const user = await getUserFromRequest();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    const { areaName } = await req.json();
    if (!areaName) return NextResponse.json({ error: 'Missing Name' }, { status: 400 });

    await pool.query('INSERT INTO areas (area_name) VALUES (?)', [areaName]);
    return NextResponse.json({ message: 'Area created' });
}

export async function DELETE(req: Request) {
    const user = await getUserFromRequest();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    try {
        await pool.query('DELETE FROM areas WHERE area_id = ?', [id]);
        return NextResponse.json({ message: 'Area deleted' });
    } catch (e) {
        return NextResponse.json({ error: 'Failed (Area might have shops)' }, { status: 500 });
    }
}
