import pool from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const result = await pool.query('SELECT * FROM profiles WHERE user_id = $1', [params.id]);
    if (result.rows.length === 0) {
      // return a default profile if not found
      return NextResponse.json({ user_id: params.id, bio: '', avatar_url: '' });
    }
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { bio, avatar_url } = await request.json();
    const result = await pool.query(
      `INSERT INTO profiles (user_id, bio, avatar_url) 
       VALUES ($1, $2, $3) 
       ON CONFLICT (user_id) 
       DO UPDATE SET bio = $2, avatar_url = $3 
       RETURNING *`,
      [params.id, bio, avatar_url]
    );
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
