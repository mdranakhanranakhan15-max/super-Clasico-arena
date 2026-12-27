import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import AdminUser from '@/models/AdminUser';
import { getAuthenticatedAdmin, hashPassword, verifyPassword } from '@/lib/adminAuth';

/**
 * POST /api/admin/change-password
 * Allows any logged-in admin or staff user to change their own password.
 */
export async function POST(req: NextRequest) {
  try {
    const currentUser = await getAuthenticatedAdmin(req);
    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Please sign in first.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, message: 'Current password and new password are required.' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    await connectDB();
    const userDoc = await AdminUser.findById(currentUser.id);
    if (!userDoc) {
      return NextResponse.json(
        { success: false, message: 'Admin account not found.' },
        { status: 404 }
      );
    }

    if (!verifyPassword(currentPassword, userDoc.passwordHash)) {
      return NextResponse.json(
        { success: false, message: 'Current password is incorrect.' },
        { status: 400 }
      );
    }

    userDoc.passwordHash = hashPassword(newPassword);
    await userDoc.save();

    return NextResponse.json(
      { success: true, message: 'Password changed successfully!' },
      { status: 200 }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error changing admin password:', errorMessage, error);
    return NextResponse.json(
      { success: false, message: `Failed to change password: ${errorMessage}` },
      { status: 500 }
    );
  }
}
