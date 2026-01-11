import pool from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT p.*, u.name as author_name, c.name as category_name,
             ARRAY_AGG(DISTINCT t.name) as tags,
             COUNT(DISTINCT cm.id) as comment_count
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN post_tags pt ON p.id = pt.post_id
      LEFT JOIN tags t ON pt.tag_id = t.id
      LEFT JOIN comments cm ON p.id = cm.post_id
      GROUP BY p.id, u.name, c.name
      ORDER BY p.created_at DESC
    `);
    return NextResponse.json(result.rows);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title, content, user_id, category_id, status = 'draft', tags = [] } = await request.json();
    
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const postResult = await client.query(
        'INSERT INTO posts (title, content, user_id, category_id, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [title, content, user_id, category_id, status]
      );
      
      const postId = postResult.rows[0].id;
      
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
      return NextResponse.json(postResult.rows[0], { status: 201 });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}
