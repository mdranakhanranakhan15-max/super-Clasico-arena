import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import AdminUser from '@/models/AdminUser';
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  ensureDefaultMainAdmin,
  getAuthenticatedAdmin,
  getSessionCookieOptions,
  serializeAdminUser,
  verifyPassword,
} from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/auth
 * Ensures a default main_admin exists and returns the current authenticated admin user + permissions.
 */
export async function GET(req: NextRequest) {
  try {
    await ensureDefaultMainAdmin();
    const user = await getAuthenticatedAdmin(req);

    if (!user) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return NextResponse.json(
      { authenticated: true, user },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error checking admin session:', errorMessage, error);
    return NextResponse.json(
      { authenticated: false, user: null, error: errorMessage },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/auth
 * Authenticate an AdminUser against MongoDB and issue an HttpOnly signed session cookie.
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await ensureDefaultMainAdmin();

    const body = await req.json();
    const rawUsername = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!rawUsername || !password) {
      return NextResponse.json(
        { success: false, message: 'Username and password are required.' },
        { status: 400 }
      );
    }

    const userDoc = await AdminUser.findOne({ username: rawUsername });
    if (!userDoc || !verifyPassword(password, userDoc.passwordHash)) {
      return NextResponse.json(
        { success: false, message: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    const user = serializeAdminUser(userDoc);
    const token = createSessionToken(user);

    const response = NextResponse.json(
      {
        success: true,
        message: 'Signed in successfully.',
        user,
      },
      { status: 200 }
    );

    response.cookies.set(ADMIN_SESSION_COOKIE, token, getSessionCookieOptions());
    return response;
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error during admin login:', errorMessage, error);
    return NextResponse.json(
      { success: false, message: `Login failed: ${errorMessage}` },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/auth
 * Sign out and clear the admin session cookie.
 */
export async function DELETE() {
  const response = NextResponse.json(
    { success: true, message: 'Signed out successfully.' },
    { status: 200 }
  );
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
