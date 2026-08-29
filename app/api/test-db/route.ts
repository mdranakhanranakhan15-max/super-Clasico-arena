import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json(
      { message: 'MongoDB is successfully connected!' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Database connection test failed:', error);
    return NextResponse.json(
      {
        message: 'MongoDB connection failed',
        error: error?.message || String(error),
      },
      { status: 500 }
    );
  }
}

