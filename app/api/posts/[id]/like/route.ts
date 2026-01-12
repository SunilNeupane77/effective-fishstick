import pool from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// This should be a real user ID from an auth system
const getUserId = async () => 1; 

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = await getUserId();
    const postId = params.id;
    
    const result = await pool.query(
      'INSERT INTO likes (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING *',
      [userId, postId]
    );
    
    if (result.rows.length === 0) {
      return NextResponse.json({ message: 'Post already liked' });
    }
    
    return NextResponse.json({ message: 'Post liked successfully' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to like post' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = await getUserId();
    const postId = params.id;
    
    const result = await pool.query(
      'DELETE FROM likes WHERE user_id = $1 AND post_id = $2 RETURNING *',
      [userId, postId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Like not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Post unliked successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to unlike post' }, { status: 500 });
  }
}
