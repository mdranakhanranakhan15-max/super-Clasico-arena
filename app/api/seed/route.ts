import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import Facility from '@/models/Facility';
import { INITIAL_BOOKINGS, FACILITIES } from '@/lib/data';

/**
 * POST or GET /api/seed
 * Resets or populates MongoDB with initial arena booking records and facility specifications
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    // Clear existing and reseed
    await Booking.deleteMany({});
    const insertedBookings = await Booking.insertMany(INITIAL_BOOKINGS);

    await Facility.deleteMany({});
    const insertedFacilities = await Facility.insertMany(FACILITIES);

    return NextResponse.json({
      success: true,
      message: 'MongoDB successfully seeded with initial Super Clasico Arena data!',
      bookingsCount: insertedBookings.length,
      facilitiesCount: insertedFacilities.length,
    });
  } catch (error: any) {
    console.error('Error seeding MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to seed MongoDB',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return POST(req);
}

