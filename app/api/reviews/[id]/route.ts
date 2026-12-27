import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedAdmin } from '@/lib/adminAuth';
import Review from '@/models/Review';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * DELETE /api/reviews/[id]
 * Delete a specific review by MongoDB ObjectId (admin moderation)
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const admin = await getAuthenticatedAdmin(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Please sign in to the Admin Panel.' },
        { status: 401 }
      );
    }
    if (admin.role !== 'main_admin' && !admin.permissions.canDelete) {
      return NextResponse.json(
        { success: false, message: 'Forbidden. You do not have permission to delete reviews.' },
        { status: 403 }
      );
    }

    await connectDB();
    const { id } = await params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid review ID.' },
        { status: 400 }
      );
    }

    const deleted = await Review.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Review not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Review deleted successfully.',
    });
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error deleting review from MongoDB:', errorMessage, error);
    return NextResponse.json(
      {
        success: false,
        message: `Failed to delete review: ${errorMessage}`,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
