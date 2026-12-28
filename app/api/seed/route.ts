import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Facility from '@/models/Facility';
import { FACILITIES } from '@/lib/data';

/**
 * POST or GET /api/seed
 * Syncs facility specifications in MongoDB.
 * Demo/mock booking seeding is permanently disabled so the bookings collection stays genuinely clean.
 */
export async function POST(_req: NextRequest) {
  try {
    await connectDB();

    await Facility.deleteMany({});
    const insertedFacilities = await Facility.insertMany(FACILITIES);

    return NextResponse.json({
      success: true,
      message: 'Facility specifications synced. Demo booking seeding is disabled.',
      bookingsCount: 0,
      facilitiesCount: insertedFacilities.length,
    });
  } catch (error: any) {
    console.error('Error seeding facilities in MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to sync facilities in MongoDB',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return POST(req);
}

