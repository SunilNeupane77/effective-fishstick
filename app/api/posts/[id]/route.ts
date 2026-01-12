import pool from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const postQuery = 'SELECT p.*, COUNT(l.user_id) as like_count FROM posts p LEFT JOIN likes l ON p.id = l.post_id WHERE p.id = $1 GROUP BY p.id';
    const result = await pool.query(postQuery, [params.id]);
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { title, content, category_id, status, tags = [] } = await request.json();
    
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const postResult = await client.query(
        'UPDATE posts SET title = $1, content = $2, category_id = $3, status = $4 WHERE id = $5 RETURNING *',
        [title, content, category_id, status, params.id]
      );

      if (postResult.rows.length === 0) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 });
      }
      
      const postId = postResult.rows[0].id;
      
      await client.query('DELETE FROM post_tags WHERE post_id = $1', [postId]);
      
      if (tags.length > 0) {
        for (const tagName of tags) {
          const tagResult = await client.query(
            'INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id',
            [tagName]
          );
          await client.query(
            'INSERT INTO post_tags (post_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [postId, tagResult.rows[0].id]
          );
        }
      }
      
      await client.query('COMMIT');
      return NextResponse.json(postResult.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const result = await pool.query('DELETE FROM posts WHERE id = $1 RETURNING *', [params.id]);
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Post deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });
  }
}