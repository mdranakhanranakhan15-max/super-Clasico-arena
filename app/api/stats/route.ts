import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import Review from '@/models/Review';

export const dynamic = 'force-dynamic';

/**
 * GET /api/stats
 * Computes live, genuine platform metrics directly from MongoDB:
 * - matchesPlayed: total bookings with status === 'approved'
 * - reviewCount: total documents in Review collection
 * - averageRating: average review rating rounded to 1 decimal place (0 when reviewCount === 0)
 */
export async function GET() {
  try {
    await connectDB();

    const [matchesPlayed, reviewStats] = await Promise.all([
      Booking.countDocuments({ status: 'approved' }),
      Review.aggregate([
        {
          $group: {
            _id: null,
            reviewCount: { $sum: 1 },
            avgRating: { $avg: '$rating' },
          },
        },
      ]),
    ]);

    const reviewCount = reviewStats[0]?.reviewCount ?? 0;
    const rawAverage = reviewStats[0]?.avgRating ?? 0;
    const averageRating =
      reviewCount > 0 ? Math.round(rawAverage * 10) / 10 : 0;

    return NextResponse.json(
      {
        matchesPlayed,
        reviewCount,
        averageRating,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        },
      }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error computing live stats from MongoDB:', errorMessage, error);
    return NextResponse.json(
      {
        matchesPlayed: 0,
        reviewCount: 0,
        averageRating: 0,
        error: errorMessage,
      },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        },
      }
    );
  }
}
