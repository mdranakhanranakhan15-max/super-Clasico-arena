import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedAdmin } from '@/lib/adminAuth';
import Booking from '@/models/Booking';
import {
  getPitchGroupKey,
  isValidPaymentPercentage,
  computePaymentAmounts,
  resolveBookingPaymentBreakdown,
} from '@/lib/data';
import { BookingStatus, PaymentMethod } from '@/lib/types';

export const dynamic = 'force-dynamic';

const VALID_DUE_METHODS: PaymentMethod[] = ['Cash', 'bKash', 'Nagad', 'Rocket'];

function getBookingSportLabel(b: Record<string, any>): string {
  return String(b.sport || b.facilityName || b.facilityId || '').trim();
}

function normalizeTimeSlot(slot: string): string {
  return String(slot || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

interface RouteParams {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: BookingStatus[] = ['pending', 'approved', 'rejected'];

function buildBookingFilter(id: string) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return { $or: [{ id }, { _id: id }] };
  }
  return { id };
}

/**
 * GET /api/bookings/[id]
 * Fetch a single booking by ID
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();
    const { id } = await params;

    const booking = await Booking.findOne(buildBookingFilter(id)).lean();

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
 * Update a specific booking by ID (e.g., approve or reject a pending booking)
 */
export async function PATCH(req: NextRequest, { params }: RouteParams) {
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
        { success: false, message: 'Forbidden. You do not have permission to approve or reject bookings.' },
        { status: 403 }
      );
    }

    await connectDB();
    const { id } = await params;
    const body = await req.json();

    if (body.status !== undefined && !VALID_STATUSES.includes(body.status as BookingStatus)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid status. Allowed values: pending, approved, rejected.',
        },
        { status: 400 }
      );
    }

    const filter = buildBookingFilter(id);
    const existing = await Booking.findOne(filter);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: `Booking with ID "${id}" not found` },
        { status: 404 }
      );
    }

    // Prevent approving two bookings for the same date, timeSlot, and normalized pitchGroupKey
    if (body.status === 'approved') {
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

    const updateFields: Record<string, any> = { ...body };
    delete updateFields.collectDue;

    if (body.collectDue === true) {
      const dueMethodRaw = body.duePaymentMethod ? String(body.duePaymentMethod) : 'Cash';
      if (!VALID_DUE_METHODS.includes(dueMethodRaw as PaymentMethod)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Invalid due collection method. Allowed values: Cash, bKash, Nagad, Rocket.',
          },
          { status: 400 }
        );
      }

      const currentPay = resolveBookingPaymentBreakdown({
        totalPrice: existing.totalPrice,
        advanceAmount: existing.advanceAmount,
        paymentPercentage: existing.paymentPercentage,
        paidAmount: existing.paidAmount,
        dueAmount: existing.dueAmount,
        discountAmount: existing.discountAmount,
        paymentStatus: existing.paymentStatus,
        sport: existing.sport,
        timeSlot: existing.timeSlot,
      });

      const rawDiscount =
        body.discountAmount !== undefined && body.discountAmount !== null && body.discountAmount !== ''
          ? Number(body.discountAmount)
          : 0;

      if (!Number.isFinite(rawDiscount) || rawDiscount < 0 || rawDiscount > currentPay.due) {
        return NextResponse.json(
          {
            success: false,
            message: `Discount must be between ৳0 and ৳${currentPay.due.toLocaleString('en-US')}.`,
          },
          { status: 400 }
        );
      }

      const appliedDiscount = Math.round(rawDiscount);
      const netPayableNow = Math.max(0, currentPay.due - appliedDiscount);
      const updatedPaidAmount = currentPay.paid + netPayableNow;
      const updatedDiscountAmount = currentPay.discount + appliedDiscount;

      updateFields.totalPrice = currentPay.total;
      updateFields.discountAmount = updatedDiscountAmount;
      updateFields.paidAmount = updatedPaidAmount;
      updateFields.advanceAmount = updatedPaidAmount;
      updateFields.dueAmount = 0;
      updateFields.paymentPercentage = 100;
      updateFields.paymentStatus = 'Paid in Full (100%)';
      updateFields.dueCollectedAt = new Date();
      updateFields.duePaymentMethod = dueMethodRaw as PaymentMethod;
    } else if (body.paymentPercentage !== undefined) {
      const parsedPct = Number(body.paymentPercentage);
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
      updateFields.paymentPercentage = calc.paymentPercentage;
      updateFields.paidAmount = calc.paidAmount;
      updateFields.dueAmount = calc.dueAmount;
      updateFields.advanceAmount = calc.paidAmount;
      updateFields.paymentStatus = calc.paymentStatus;
    }

    const updated = await Booking.findOneAndUpdate(
      filter,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      success: true,
      message: body.collectDue ? 'Due payment collected and marked 100% paid' : 'Booking updated successfully',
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
    const { id } = await params;

    const deleted = await Booking.findOneAndDelete(buildBookingFilter(id));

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

