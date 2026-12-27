import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import AdminUser from '@/models/AdminUser';
import { getAuthenticatedAdmin, hashPassword, serializeAdminUser } from '@/lib/adminAuth';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * PATCH /api/admin/users/[id]
 * Main Admin only: edit a staff user's permissions and/or reset their password.
 */
export async function PATCH(req: NextRequest, { params }: RouteParams) {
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
        { success: false, message: 'Forbidden. Only the Main Admin can update users.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid user ID.' },
        { status: 400 }
      );
    }

    await connectDB();
    const targetUser = await AdminUser.findById(id);
    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 }
      );
    }

    const body = await req.json();

    if (body.permissions && targetUser.role !== 'main_admin') {
      targetUser.permissions = {
        canEdit:
          body.permissions.canEdit !== undefined
            ? Boolean(body.permissions.canEdit)
            : targetUser.permissions.canEdit,
        canDelete:
          body.permissions.canDelete !== undefined
            ? Boolean(body.permissions.canDelete)
            : targetUser.permissions.canDelete,
        canManualBook:
          body.permissions.canManualBook !== undefined
            ? Boolean(body.permissions.canManualBook)
            : targetUser.permissions.canManualBook,
      };
    }

    if (typeof body.newPassword === 'string' && body.newPassword.length > 0) {
      if (body.newPassword.length < 6) {
        return NextResponse.json(
          { success: false, message: 'New password must be at least 6 characters long.' },
          { status: 400 }
        );
      }
      targetUser.passwordHash = hashPassword(body.newPassword);
    }

    await targetUser.save();

    return NextResponse.json(
      {
        success: true,
        message: `Updated user "${targetUser.username}" successfully.`,
        user: serializeAdminUser(targetUser),
      },
      { status: 200 }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error updating admin user:', errorMessage, error);
    return NextResponse.json(
      { success: false, message: `Failed to update user: ${errorMessage}` },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/users/[id]
 * Main Admin only: delete a staff user (strictly prevents deleting main_admin).
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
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
        { success: false, message: 'Forbidden. Only the Main Admin can delete users.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid user ID.' },
        { status: 400 }
      );
    }

    await connectDB();
    const targetUser = await AdminUser.findById(id);
    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 }
      );
    }

    if (targetUser.role === 'main_admin') {
      return NextResponse.json(
        { success: false, message: 'Cannot delete the Main Admin account.' },
        { status: 403 }
      );
    }

    await AdminUser.findByIdAndDelete(id);

    return NextResponse.json(
      { success: true, message: `Deleted staff user "${targetUser.username}".` },
      { status: 200 }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error deleting admin user:', errorMessage, error);
    return NextResponse.json(
      { success: false, message: `Failed to delete user: ${errorMessage}` },
      { status: 500 }
    );
  }
}
