import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import { INITIAL_BOOKINGS } from '@/lib/data';
import { BookingStatus, PaymentMethod, PaymentStatus, SportType } from '@/lib/types';

/**
 * GET /api/bookings
 * Query parameters:
 *   - date (e.g. 2026-08-29)
 *   - sport (e.g. Football Turf)
 *   - status (e.g. Approved, Pending, Cancelled)
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    // Auto-seed initial bookings if collection is completely empty
    const count = await Booking.countDocuments();
    if (count === 0) {
      try {
        await Booking.insertMany(INITIAL_BOOKINGS);
      } catch (seedErr) {
        console.warn('Initial seeding note:', seedErr);
      }
    }

    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');
    const sport = searchParams.get('sport');
    const status = searchParams.get('status');

    // If both date and sport are supplied, return matching bookings and booked slots list
    if (date && sport) {
      const activeBookings = await Booking.find({
        date,
        sport: sport as SportType,
        status: { $ne: 'Cancelled' },
      }).lean();

      const bookedSlots = activeBookings.map((b) => b.timeSlot);

      return NextResponse.json({
        success: true,
        bookedSlots,
        bookings: activeBookings,
      });
    }

    // Build query filter
    const query: Record<string, any> = {};
    if (date) query.date = date;
    if (sport && sport !== 'ALL') query.sport = sport;
    if (status && status !== 'ALL') query.status = status;

    const bookings = await Booking.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error: any) {
    console.error('Error fetching bookings from MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch bookings from MongoDB database',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/bookings
 * Create a new arena slot booking with double-booking prevention
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const {
      name,
      phone,
      email,
      sport,
      date,
      timeSlot,
      durationHours,
      totalPrice,
      advanceAmount,
      paymentStatus,
      paymentMethod,
      transactionId,
      notes,
      id,
    } = body;

    // Validation
    if (!name || !phone || !sport || !date || !timeSlot) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing required fields: name, phone, sport, date, and timeSlot are mandatory.',
        },
        { status: 400 }
      );
    }

    // Double-booking check: verify if an active reservation already exists for this date, sport, and timeSlot
    const existingBooking = await Booking.findOne({
      date: String(date).trim(),
      sport: sport as SportType,
      timeSlot: String(timeSlot).trim(),
      status: { $ne: 'Cancelled' },
    });

    if (existingBooking) {
      return NextResponse.json(
        {
          success: false,
          message: `Slot "${timeSlot}" for ${sport} on ${date} has already been reserved by another player. Please choose a different slot.`,
        },
        { status: 409 }
      );
    }

    const total = Number(totalPrice) || 50;
    const advance = advanceAmount !== undefined ? Number(advanceAmount) : Math.round(total * 0.5);
    const bookingId = id || `BK-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking = await Booking.create({
      id: bookingId,
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim().toLowerCase() : undefined,
      sport: sport as SportType,
      date: String(date).trim(),
      timeSlot: String(timeSlot).trim(),
      durationHours: Number(durationHours) || 1,
      totalPrice: total,
      advanceAmount: advance,
      paymentStatus: (paymentStatus as PaymentStatus) || 'Advance Paid (50%)',
      paymentMethod: (paymentMethod as PaymentMethod) || 'bKash',
      transactionId: transactionId || `TXN-BK-${Math.floor(10000 + Math.random() * 90000)}`,
      status: 'Approved',
      notes: notes ? String(notes).trim() : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Booking created successfully in MongoDB',
        booking: newBooking,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating booking in MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to create booking in MongoDB',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/bookings
 * Update booking status or other fields
 */
export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { id, status, paymentStatus, notes } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Booking ID is required for update' },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, any> = {};
    if (status) updatePayload.status = status as BookingStatus;
    if (paymentStatus) updatePayload.paymentStatus = paymentStatus as PaymentStatus;
    if (notes !== undefined) updatePayload.notes = notes;

    const updated = await Booking.findOneAndUpdate(
      { id },
      { $set: updatePayload },
      { new: true }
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
    console.error('Error updating booking in MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update booking',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/bookings?id=...
 * Delete a booking by custom ID
 */
export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Booking ID query parameter is required' },
        { status: 400 }
      );
    }

    const deleted = await Booking.findOneAndDelete({ id });

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: `Booking with ID "${id}" not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Booking ${id} deleted successfully from MongoDB`,
    });
  } catch (error: any) {
    console.error('Error deleting booking in MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to delete booking',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}
