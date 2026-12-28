import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedAdmin } from '@/lib/adminAuth';
import { sendBookingNotification } from '@/lib/notify';
import Booking from '@/models/Booking';
import {
  FACILITIES,
  INITIAL_BOOKINGS,
  getSlotPrice,
  getPitchGroupKey,
  isSlotInPast,
  isValidPaymentPercentage,
  computePaymentAmounts,
} from '@/lib/data';
import {
  BookingStatus,
  PaymentMethod,
  PaymentPercentage,
  PaymentStatus,
  SportType,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

const CUSTOMER_PAYMENT_METHODS: PaymentMethod[] = ['bKash', 'Nagad', 'Rocket'];
const ADMIN_PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'bKash', 'Nagad', 'Rocket'];
const VALID_STATUSES: BookingStatus[] = ['pending', 'approved', 'rejected'];
const CONFLICT_ERROR_MESSAGE =
  'This time slot is already booked or pending approval on this pitch. Please choose another slot.';

function getBookingSportLabel(b: Record<string, any>): string {
  return String(b.sport || b.facilityName || b.facilityId || '').trim();
}

function normalizeTimeSlot(slot: string): string {
  return String(slot || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * GET /api/bookings
 * Query parameters:
 *   - date (e.g. 2026-08-29)
 *   - sport (e.g. Football Turf)
 *   - status (e.g. approved, pending, rejected)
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

    // If both date and sport are supplied, return ALL active ('pending' AND 'approved') bookings
    // across any facility sharing the same normalized pitch group key
    if (date && sport) {
      const requestedPitchKey = getPitchGroupKey(sport);
      const activeBookingsOnDate = await Booking.find({
        date: String(date).trim(),
        status: { $regex: /^(pending|approved)$/i },
      }).lean();

      const matchingBookings = activeBookingsOnDate.filter((b: any) => {
        const bookingPitchKey = getPitchGroupKey(getBookingSportLabel(b));
        return bookingPitchKey === requestedPitchKey;
      });

      const slotConflictMap: Record<string, string> = {};
      const slotLockMap: Record<string, { sport: string; status: 'pending' | 'approved' }> = {};

      for (const b of matchingBookings) {
        const slot = String(b.timeSlot || '').trim();
        const normalizedStatus: 'pending' | 'approved' =
          String(b.status || '').trim().toLowerCase() === 'approved' ? 'approved' : 'pending';
        const existingLock = slotLockMap[slot];

        // If a slot has both (from legacy data), prefer 'approved' over 'pending'
        if (!existingLock || (existingLock.status === 'pending' && normalizedStatus === 'approved')) {
          const sportLabel = getBookingSportLabel(b);
          slotConflictMap[slot] = sportLabel;
          slotLockMap[slot] = { sport: sportLabel, status: normalizedStatus };
        }
      }

      const bookedSlots = Object.keys(slotLockMap);

      return NextResponse.json(
        {
          success: true,
          bookedSlots,
          slotConflictMap,
          slotLockMap,
          bookings: matchingBookings,
        },
        {
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          },
        }
      );
    }

    // Build query filter
    const query: Record<string, any> = {};
    if (date) query.date = date;
    if (sport && sport !== 'ALL') query.sport = sport;
    if (status && status !== 'ALL') query.status = status;

    const bookings = await Booking.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json(
      {
        success: true,
        count: bookings.length,
        bookings,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        },
      }
    );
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
      paymentPercentage,
      paymentStatus,
      paymentMethod,
      transactionId,
      status,
      isManualBooking,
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

    const targetFacility = FACILITIES.find((f) => f.name === sport);
    if (targetFacility?.comingSoon) {
      return NextResponse.json(
        {
          success: false,
          message: `${targetFacility.name} is coming soon and not open for booking yet.`,
        },
        { status: 400 }
      );
    }

    // Strict past date & past time slot protection (Bangladesh Time / Asia/Dhaka)
    if (isSlotInPast(String(date).trim(), String(timeSlot).trim())) {
      return NextResponse.json(
        {
          success: false,
          message: 'Cannot book a past date or a time slot that has already started.',
        },
        { status: 400 }
      );
    }

    const isAdminManualRequest =
      Boolean(isManualBooking) || status === 'approved' || paymentMethod === 'Cash';

    if (isAdminManualRequest) {
      const admin = await getAuthenticatedAdmin(req);
      if (!admin) {
        return NextResponse.json(
          { success: false, message: 'Unauthorized. Admin sign-in required for manual bookings.' },
          { status: 401 }
        );
      }
      if (admin.role !== 'main_admin' && !admin.permissions.canManualBook) {
        return NextResponse.json(
          { success: false, message: 'Forbidden. You do not have permission to create manual bookings.' },
          { status: 403 }
        );
      }

      if (!paymentMethod || !ADMIN_PAYMENT_METHODS.includes(paymentMethod as PaymentMethod)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Please select a valid payment method: Cash, bKash, Nagad, or Rocket.',
          },
          { status: 400 }
        );
      }
    } else {
      if (!paymentMethod || !CUSTOMER_PAYMENT_METHODS.includes(paymentMethod as PaymentMethod)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Please select a valid payment method: bKash, Nagad, or Rocket.',
          },
          { status: 400 }
        );
      }

      if (!transactionId || !String(transactionId).trim()) {
        return NextResponse.json(
          {
            success: false,
            message: 'Transaction ID (TrxID) is required to submit your booking.',
          },
          { status: 400 }
        );
      }
    }

    // Strict double-booking lock: BOTH 'pending' AND 'approved' bookings on the same date,
    // timeSlot, and normalized pitchGroupKey immediately block any second booking.
    const cleanDate = String(date).trim();
    const cleanTimeSlot = String(timeSlot).trim();
    const normalizedIncomingSlot = normalizeTimeSlot(cleanTimeSlot);
    const incomingPitchKey = getPitchGroupKey(String(sport));

    const existingActiveBookings = await Booking.find({
      date: cleanDate,
      status: { $regex: /^(pending|approved)$/i },
    }).lean();

    const conflictingBooking = existingActiveBookings.find((b: any) => {
      const sameSlot = normalizeTimeSlot(b.timeSlot) === normalizedIncomingSlot;
      const samePitch = getPitchGroupKey(getBookingSportLabel(b)) === incomingPitchKey;
      return sameSlot && samePitch;
    });

    if (conflictingBooking) {
      return NextResponse.json(
        {
          success: false,
          error: CONFLICT_ERROR_MESSAGE,
          message: CONFLICT_ERROR_MESSAGE,
        },
        { status: 409 }
      );
    }

    const computedSlotPrice = getSlotPrice(sport as SportType, String(timeSlot).trim());
    const usesDynamicServerPricing =
      sport === 'Football Turf' ||
      sport === 'Long Pitch Cricket' ||
      sport === 'Short Pitch Cricket' ||
      sport === 'Badminton Court';
    const total = usesDynamicServerPricing
      ? computedSlotPrice
      : Number(totalPrice) || computedSlotPrice;

    // Validate and compute paymentPercentage (30 | 50 | 100), paidAmount, and dueAmount safely on server
    let resolvedPercentage: PaymentPercentage;
    if (paymentPercentage !== undefined && paymentPercentage !== null && paymentPercentage !== '') {
      const parsedPct = Number(paymentPercentage);
      if (!isValidPaymentPercentage(parsedPct)) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid payment percentage. Allowed values are 30, 50, or 100.',
            message: 'Invalid payment percentage. Allowed values are 30, 50, or 100.',
          },
          { status: 400 }
        );
      }
      resolvedPercentage = parsedPct;
    } else if (paymentStatus === 'Paid in Full (100%)') {
      resolvedPercentage = 100;
    } else if (paymentStatus === 'Advance Paid (30%)') {
      resolvedPercentage = 30;
    } else if (
      advanceAmount !== undefined &&
      total > 0 &&
      Math.round((Number(advanceAmount) / total) * 100) === 30
    ) {
      resolvedPercentage = 30;
    } else if (advanceAmount !== undefined && total > 0 && Number(advanceAmount) >= total) {
      resolvedPercentage = 100;
    } else {
      resolvedPercentage = 50;
    }

    const paymentCalc = computePaymentAmounts(total, resolvedPercentage);
    const bookingId = id || `BK-${Math.floor(1000 + Math.random() * 9000)}`;
    const bookingStatus: BookingStatus = isAdminManualRequest ? 'approved' : 'pending';
    const resolvedTrxId =
      transactionId && String(transactionId).trim()
        ? String(transactionId).trim()
        : `CASH-${Math.floor(100000 + Math.random() * 900000)}`;

    const newBooking = await Booking.create({
      id: bookingId,
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim().toLowerCase() : undefined,
      sport: sport as SportType,
      date: String(date).trim(),
      timeSlot: String(timeSlot).trim(),
      durationHours: Number(durationHours) || 1,
      totalPrice: paymentCalc.totalPrice,
      advanceAmount: paymentCalc.paidAmount,
      paymentPercentage: paymentCalc.paymentPercentage,
      paidAmount: paymentCalc.paidAmount,
      dueAmount: paymentCalc.dueAmount,
      paymentStatus: paymentCalc.paymentStatus,
      paymentMethod: paymentMethod as PaymentMethod,
      transactionId: resolvedTrxId,
      status: bookingStatus,
      notes: notes ? String(notes).trim() : undefined,
    });

    await sendBookingNotification(newBooking);

    return NextResponse.json(
      {
        success: true,
        message: isAdminManualRequest
          ? 'Manual booking created and approved!'
          : 'Booking submitted! Your slot will be confirmed once the admin verifies your Transaction ID.',
        booking: newBooking,
      },
      { status: 201 }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error creating booking in MongoDB:', errorMessage, error);
    return NextResponse.json(
      {
        success: false,
        message: `Failed to create booking: ${errorMessage}`,
        error: errorMessage,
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
    const admin = await getAuthenticatedAdmin(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Please sign in to the Admin Panel.' },
        { status: 401 }
      );
    }
    if (admin.role !== 'main_admin' && !admin.permissions.canEdit) {
      return NextResponse.json(
        { success: false, message: 'Forbidden. You do not have permission to edit bookings.' },
        { status: 403 }
      );
    }

    await connectDB();
    const body = await req.json();
    const { id, status, paymentStatus, paymentPercentage, notes } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Booking ID is required for update' },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, any> = {};
    if (status) {
      if (!VALID_STATUSES.includes(status as BookingStatus)) {
        return NextResponse.json(
          { success: false, message: 'Invalid status. Must be pending, approved, or rejected.' },
          { status: 400 }
        );
      }
      updatePayload.status = status as BookingStatus;
    }
    if (paymentStatus) updatePayload.paymentStatus = paymentStatus as PaymentStatus;
    if (notes !== undefined) updatePayload.notes = notes;

    const existing = await Booking.findOne({ id });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: `Booking with ID "${id}" not found` },
        { status: 404 }
      );
    }

    if (paymentPercentage !== undefined) {
      const parsedPct = Number(paymentPercentage);
      if (!isValidPaymentPercentage(parsedPct)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Invalid payment percentage. Allowed values are 30, 50, or 100.',
          },
          { status: 400 }
        );
      }
      const calc = computePaymentAmounts(existing.totalPrice, parsedPct);
      updatePayload.paymentPercentage = calc.paymentPercentage;
      updatePayload.paidAmount = calc.paidAmount;
      updatePayload.dueAmount = calc.dueAmount;
      updatePayload.advanceAmount = calc.paidAmount;
      updatePayload.paymentStatus = calc.paymentStatus;
    }

    if (updatePayload.status === 'approved') {
      const targetPitchKey = getPitchGroupKey(getBookingSportLabel(existing));
      const targetSlotNorm = normalizeTimeSlot(existing.timeSlot);
      const approvedOnDate = await Booking.find({
        id: { $ne: existing.id },
        date: existing.date,
        status: { $regex: /^approved$/i },
      }).lean();

      const conflict = approvedOnDate.find(
        (b: any) =>
          normalizeTimeSlot(b.timeSlot) === targetSlotNorm &&
          getPitchGroupKey(getBookingSportLabel(b)) === targetPitchKey
      );

      if (conflict) {
        const conflictMsg = `This pitch is already booked for ${getBookingSportLabel(conflict)} at this time slot.`;
        return NextResponse.json(
          {
            success: false,
            error: conflictMsg,
            message: conflictMsg,
          },
          { status: 409 }
        );
      }
    }

    const updated = await Booking.findOneAndUpdate(
      { id },
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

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
    const admin = await getAuthenticatedAdmin(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Please sign in to the Admin Panel.' },
        { status: 401 }
      );
    }
    if (admin.role !== 'main_admin' && !admin.permissions.canDelete) {
      return NextResponse.json(
        { success: false, message: 'Forbidden. You do not have permission to delete bookings.' },
        { status: 403 }
      );
    }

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
