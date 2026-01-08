import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth/api-auth';

// GET /api/knowledge - Get all published knowledge articles
// Note: Knowledge articles are intentionally public for all authenticated users
export async function GET(request: NextRequest) {
  try {
    // Require authentication (but show all published articles)
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const articles = await prisma.knowledgeArticle.findMany({
      where: {
        isPublished: true,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return NextResponse.json({ articles });
  } catch (error) {
    console.error('Error fetching knowledge articles:', error);
    return NextResponse.json({ error: 'Failed to fetch articles' }, { status: 500 });
  }
}

// POST /api/knowledge - Create new knowledge article
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const authResult = requireAuth(request);
    if ('error' in authResult) {
      return authResult.error;
    }

    const { user } = authResult;

    const body = await request.json();
    const { title, content, type, category, tags, authorId: bodyAuthorId } = body;

    // Validate required fields
    if (!title || !content || !type || !category) {
      return NextResponse.json(
        { error: 'Title, content, type, and category are required' },
        { status: 400 }
      );
    }

    // Use authenticated user's ID as authorId (ignore authorId from body unless admin)
    const authorId = user.role === 'admin' && bodyAuthorId
      ? bodyAuthorId
      : user.userId;

    const article = await prisma.knowledgeArticle.create({
      data: {
        title,
        content,
        type,
        category,
        tags: tags || [],
        authorId,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    console.log(`✅ Created knowledge article "${title}" by user ${user.email}`);

    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    console.error('Error creating knowledge article:', error);
    return NextResponse.json({ error: 'Failed to create article' }, { status: 500 });
  }
}
