import pool from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM posts) as total_posts,
        (SELECT COUNT(*) FROM posts WHERE status = 'published') as published_posts,
        (SELECT COUNT(*) FROM comments) as total_comments,
        (SELECT AVG(view_count) FROM posts) as avg_views,
        (SELECT c.name FROM categories c 
         JOIN posts p ON c.id = p.category_id 
         GROUP BY c.id, c.name 
         ORDER BY COUNT(*) DESC LIMIT 1) as popular_category
    `);
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
