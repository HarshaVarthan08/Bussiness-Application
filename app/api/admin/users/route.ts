import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function GET() {
    const user = await getUserFromRequest();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    try {
        const [users] = await pool.query('SELECT user_id, username, role, created_at FROM users');
        return NextResponse.json(users);
    } catch (e) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const user = await getUserFromRequest();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    const { username, password, role } = await req.json();

    if (!username || !password || !role) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    try {
        const hashed = await bcrypt.hash(password, 10);
        await pool.query('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)', [username, hashed, role]);
        return NextResponse.json({ message: 'User created' });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Failed' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    const user = await getUserFromRequest();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

    // Prevent deleting self?
    if (Number(id) === user.userId) return NextResponse.json({ error: 'Cannot delete self' }, { status: 400 });

    try {
        await pool.query('DELETE FROM users WHERE user_id = ?', [id]);
        return NextResponse.json({ message: 'User deleted' });
    } catch (e) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
