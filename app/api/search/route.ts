import pool from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');

    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramCount = 0;

    if (query) {
      paramCount++;
      whereClause += ` AND (p.title ILIKE $${paramCount} OR p.content ILIKE $${paramCount})`;
      params.push(`%${query}%`);
    }

    if (category) {
      paramCount++;
      whereClause += ` AND c.name = $${paramCount}`;
      params.push(category);
    }

    if (status) {
      paramCount++;
      whereClause += ` AND p.status = $${paramCount}`;
      params.push(status);
    }

    const result = await pool.query(`
      SELECT p.*, u.name as author_name, c.name as category_name,
             ARRAY_AGG(DISTINCT t.name) as tags,
             COUNT(*) OVER() as total_count
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN post_tags pt ON p.id = pt.post_id
      LEFT JOIN tags t ON pt.tag_id = t.id
      ${whereClause}
      GROUP BY p.id, u.name, c.name
      ORDER BY p.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `, [...params, limit, offset]);

    return NextResponse.json({
      posts: result.rows,
      total: result.rows[0]?.total_count || 0,
      limit,
      offset
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to search posts' }, { status: 500 });
  }
}
