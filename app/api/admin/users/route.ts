import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import AdminUser from '@/models/AdminUser';
import {
  ensureDefaultMainAdmin,
  getAuthenticatedAdmin,
  hashPassword,
  serializeAdminUser,
} from '@/lib/adminAuth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/users
 * Main Admin only: list all admin & staff accounts (without password hashes).
 */
export async function GET(req: NextRequest) {
  try {
    await ensureDefaultMainAdmin();
    const currentUser = await getAuthenticatedAdmin(req);

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Please sign in.' },
        { status: 401 }
      );
    }

    if (currentUser.role !== 'main_admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden. Only the Main Admin can manage users.' },
        { status: 403 }
      );
    }

    await connectDB();
    const docs = await AdminUser.find({}).sort({ createdAt: 1 }).lean();
    const users = docs
      .map((d) => serializeAdminUser(d as Record<string, any>))
      .sort((a, b) => (a.role === 'main_admin' ? -1 : b.role === 'main_admin' ? 1 : 0));

    return NextResponse.json(
      { success: true, users },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error listing admin users:', errorMessage, error);
    return NextResponse.json(
      { success: false, message: `Failed to load users: ${errorMessage}` },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/users
 * Main Admin only: create a new staff user with granular permissions.
 */
export async function POST(req: NextRequest) {
  try {
    const currentUser = await getAuthenticatedAdmin(req);

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Please sign in.' },
        { status: 401 }
      );
    }

    if (currentUser.role !== 'main_admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden. Only the Main Admin can create users.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const permissions = body.permissions || {};

    if (!username || username.length < 3) {
      return NextResponse.json(
        { success: false, message: 'Username must be at least 3 characters.' },
        { status: 400 }
      );
    }

    if (!/^[a-z0-9._-]+$/.test(username)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Username may only contain letters, numbers, dots, underscores, and hyphens.',
        },
        { status: 400 }
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await AdminUser.findOne({ username }).lean();
    if (existing) {
      return NextResponse.json(
        { success: false, message: `Username "${username}" already exists.` },
        { status: 409 }
      );
    }

    const created = await AdminUser.create({
      username,
      passwordHash: hashPassword(password),
      role: 'staff',
      permissions: {
        canEdit: Boolean(permissions.canEdit ?? true),
        canDelete: Boolean(permissions.canDelete ?? false),
        canManualBook: Boolean(permissions.canManualBook ?? true),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Staff user "${username}" created successfully.`,
        user: serializeAdminUser(created),
      },
      { status: 201 }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error creating staff user:', errorMessage, error);
    return NextResponse.json(
      { success: false, message: `Failed to create user: ${errorMessage}` },
      { status: 500 }
    );
  }
}
