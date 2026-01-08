import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generateToken, setAuthCookie, hashPassword, verifyPassword } from '@/lib/auth/auth-utils';
import { checkRateLimit, getClientIp, RateLimitPresets } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 5 attempts per 15 minutes per IP
    const clientIp = getClientIp(request);
    const rateLimitResult = checkRateLimit(`login:${clientIp}`, RateLimitPresets.AUTH);

    if (!rateLimitResult.success) {
      const retryAfter = Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000);
      return NextResponse.json(
        {
          error: 'Too many login attempts. Please try again later.',
          retryAfter,
        },
        {
          status: 429,
          headers: {
            'Retry-After': retryAfter.toString(),
            'X-RateLimit-Limit': RateLimitPresets.AUTH.limit.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(rateLimitResult.resetAt).toISOString(),
          },
        }
      );
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        passwordHash: true,
      },
    });

    let userData = user;

    if (!user) {
      // Auto-create user with hashed password if they don't exist
      const hashedPassword = await hashPassword(password);

      userData = await prisma.user.create({
        data: {
          email,
          name: email.split('@')[0],
          role: 'user',
          passwordHash: hashedPassword,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          passwordHash: true,
        },
      });
    } else {
      // User exists - verify password
      if (!user.passwordHash) {
        // Legacy user without password - set password for first login
        const hashedPassword = await hashPassword(password);
        userData = await prisma.user.update({
          where: { id: user.id },
          data: { passwordHash: hashedPassword },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            passwordHash: true,
          },
        });
      } else {
        // Verify password
        const isValidPassword = await verifyPassword(password, user.passwordHash);

        if (!isValidPassword) {
          return NextResponse.json(
            { error: 'Invalid credentials' },
            { status: 401 }
          );
        }
      }
    }

    // Generate JWT token
    const token = generateToken({
      userId: userData.id,
      email: userData.email,
      name: userData.name || userData.email.split('@')[0],
      role: userData.role,
    });

    // Set auth cookie
    await setAuthCookie(token);

    return NextResponse.json({ user: userData }, { status: 200 });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
