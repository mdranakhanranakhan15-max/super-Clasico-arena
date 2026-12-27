import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * GET /api/bookings/track?q=<phone_or_trxid>
 * Search bookings by customer phone number or Transaction ID (TrxID)
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const rawQuery = (searchParams.get('q') || searchParams.get('query') || '').trim();

    if (!rawQuery) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please enter a Phone Number or Transaction ID to track your booking.',
          bookings: [],
        },
        { status: 400 }
      );
    }

    const escapedQuery = escapeRegex(rawQuery);
    const digitsOnly = normalizeDigits(rawQuery);

    const orConditions: Record<string, any>[] = [
      // Case-insensitive exact or partial match on Transaction ID
      { transactionId: { $regex: `^${escapedQuery}$`, $options: 'i' } },
      // Case-insensitive match on Booking Reference ID (e.g., BK-1001)
      { id: { $regex: `^${escapedQuery}$`, $options: 'i' } },
      // Direct match on phone string
      { phone: { $regex: escapedQuery, $options: 'i' } },
    ];

    // Flexible phone digit matching (handles +880, 880, 01..., spaces, dashes)
    if (digitsOnly.length >= 6) {
      // Strip leading 880 or 88 or 0 to match core local digits too
      const localDigits = digitsOnly.replace(/^(880|88|0)/, '');
      const flexibleDigitPattern = (localDigits.length >= 6 ? localDigits : digitsOnly)
        .split('')
        .join('[\\s\\-()]*');
      orConditions.push({ phone: { $regex: flexibleDigitPattern, $options: 'i' } });
    }

    const bookings = await Booking.find({ $or: orConditions })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error: any) {
    console.error('Error tracking booking in MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to search bookings. Please try again shortly.',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}
