import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import { BookingStatus, PaymentStatus } from '@/lib/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/bookings/[id]
 * Fetch a single booking by ID
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();
    const { id } = await params;

    const booking = await Booking.findOne({ id }).lean();

    if (!booking) {
      return NextResponse.json(
        { success: false, message: `Booking with ID "${id}" not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, booking });
  } catch (error: any) {
    console.error('Error fetching single booking:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch booking', error: error?.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/bookings/[id]
 * Update a specific booking by ID
 */
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    const updated = await Booking.findOneAndUpdate(
      { id },
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: `Booking with ID "${id}" not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Booking updated successfully',
      booking: updated,
    });
  } catch (error: any) {
    console.error('Error updating single booking:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update booking', error: error?.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/bookings/[id]
 * Delete a specific booking by ID
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();
    const { id } = await params;

    const deleted = await Booking.findOneAndDelete({ id });

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: `Booking with ID "${id}" not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Booking "${id}" deleted successfully`,
    });
  } catch (error: any) {
    console.error('Error deleting single booking:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete booking', error: error?.message },
      { status: 500 }
    );
  }
}

