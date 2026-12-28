import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedAdmin } from '@/lib/adminAuth';
import Booking from '@/models/Booking';
import { resolveBookingPaymentBreakdown } from '@/lib/data';

export const dynamic = 'force-dynamic';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * GET /api/reports?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns date-range booking & financial analytics (excluding rejected/cancelled bookings),
 * facility-wise breakdown, and filtered bookings list.
 */
export async function GET(req: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin sign-in required.' },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const from = (searchParams.get('from') || '').trim();
    const to = (searchParams.get('to') || '').trim();

    if (from && !DATE_REGEX.test(from)) {
      return NextResponse.json(
        { success: false, message: 'Invalid from date format. Expected YYYY-MM-DD.' },
        { status: 400 }
      );
    }
    if (to && !DATE_REGEX.test(to)) {
      return NextResponse.json(
        { success: false, message: 'Invalid to date format. Expected YYYY-MM-DD.' },
        { status: 400 }
      );
    }

    // Exclude rejected / cancelled bookings
    const query: Record<string, any> = {
      status: { $nin: ['rejected', 'cancelled', 'Rejected', 'Cancelled'] },
    };

    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = from;
      if (to) query.date.$lte = to;
    }

    const bookings = await Booking.find(query)
      .sort({ date: -1, createdAt: -1 })
      .lean();

    let totalMatches = 0;
    let totalHours = 0;
    let totalBookingAmount = 0;
    let totalDiscount = 0;
    let totalCollected = 0;
    let totalPendingDue = 0;
    let approvedCount = 0;
    let pendingCount = 0;

    const facilityMap = new Map<
      string,
      {
        facility: string;
        matches: number;
        hours: number;
        totalAmount: number;
        discountAmount: number;
        collectedAmount: number;
        dueAmount: number;
      }
    >();

    for (const b of bookings as any[]) {
      const hours = Math.max(1, Number(b.durationHours) || 1);
      const pay = resolveBookingPaymentBreakdown(b);
      const sportName = String(b.sport || 'Other').trim();
      const statusNorm = String(b.status || '').toLowerCase();

      totalMatches += 1;
      totalHours += hours;
      totalBookingAmount += pay.total;
      totalDiscount += pay.discount;
      totalCollected += pay.paid;
      totalPendingDue += pay.due;
      if (statusNorm === 'approved') approvedCount += 1;
      else pendingCount += 1;

      const existingFac = facilityMap.get(sportName) || {
        facility: sportName,
        matches: 0,
        hours: 0,
        totalAmount: 0,
        discountAmount: 0,
        collectedAmount: 0,
        dueAmount: 0,
      };

      existingFac.matches += 1;
      existingFac.hours += hours;
      existingFac.totalAmount += pay.total;
      existingFac.discountAmount += pay.discount;
      existingFac.collectedAmount += pay.paid;
      existingFac.dueAmount += pay.due;
      facilityMap.set(sportName, existingFac);
    }

    const facilityBreakdown = Array.from(facilityMap.values()).sort(
      (a, b) => b.totalAmount - a.totalAmount || b.matches - a.matches
    );

    const serializedBookings = (bookings as any[]).map((b) => {
      const { _id, __v, ...rest } = b;
      return rest;
    });

    return NextResponse.json(
      {
        success: true,
        range: { from: from || null, to: to || null },
        summary: {
          totalMatches,
          totalHours,
          totalBookingAmount,
          totalDiscount,
          totalCollected,
          totalPendingDue,
          approvedCount,
          pendingCount,
        },
        facilityBreakdown,
        bookings: serializedBookings,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    );
  } catch (error: any) {
    console.error('Error generating admin report:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to generate report',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}
