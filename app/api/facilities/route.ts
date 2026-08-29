import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Facility from '@/models/Facility';
import { FACILITIES } from '@/lib/data';

/**
 * GET /api/facilities
 * Fetches arena facility offerings, prices, and specifications
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const count = await Facility.countDocuments();
    if (count === 0) {
      await Facility.insertMany(FACILITIES);
    }
    const facilities = await Facility.find({ isActive: true }).lean();
    return NextResponse.json({ success: true, facilities });
  } catch (error: any) {
    // Fallback to static constant if DB is offline or not yet configured
    console.warn('MongoDB connection note on facilities fetch, serving fallback data:', error?.message);
    return NextResponse.json({ success: true, facilities: FACILITIES, isFallback: true });
  }
}

