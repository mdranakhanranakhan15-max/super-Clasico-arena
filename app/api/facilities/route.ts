import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Facility from '@/models/Facility';
import {
  FACILITIES,
  FOOTBALL_TURF_TIME_SLOTS,
  FOOTBALL_TURF_RATE_TIERS,
} from '@/lib/data';

/**
 * GET /api/facilities
 * Fetches arena facility offerings, shared pitchGroup mappings, dynamic Football Turf 24-hour rates, and specifications
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    // Remove legacy single 'cricket' document if it still exists from earlier seeds
    await Facility.deleteOne({ id: 'cricket' });

    // Upsert all current facilities so pitchGroup and pricing stay in sync with lib/data.ts
    await Promise.all(
      FACILITIES.map((fac) =>
        Facility.updateOne(
          { id: fac.id },
          {
            $set: {
              ...fac,
              isActive: true,
            },
          },
          { upsert: true }
        )
      )
    );

    const facilities = await Facility.find({ isActive: true }).lean();
    return NextResponse.json({
      success: true,
      facilities,
      footballTurfSlots: FOOTBALL_TURF_TIME_SLOTS,
      footballTurfRateTiers: FOOTBALL_TURF_RATE_TIERS,
    });
  } catch (error: any) {
    // Fallback to static constant if DB is offline or not yet configured
    console.warn('MongoDB connection note on facilities fetch, serving fallback data:', error?.message);
    return NextResponse.json({
      success: true,
      facilities: FACILITIES,
      footballTurfSlots: FOOTBALL_TURF_TIME_SLOTS,
      footballTurfRateTiers: FOOTBALL_TURF_RATE_TIERS,
      isFallback: true,
    });
  }
}
