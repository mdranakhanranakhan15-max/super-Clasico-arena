import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Review from '@/models/Review';

function serializeReview(doc: Record<string, any>) {
  return {
    id: doc._id ? String(doc._id) : String(doc.id || ''),
    name: doc.name,
    facility: doc.facility,
    rating: Number(doc.rating),
    comment: doc.comment,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
  };
}

/**
 * GET /api/reviews
 * Fetch all reviews from MongoDB sorted by newest first
 */
export async function GET() {
  try {
    await connectDB();
    const docs = await Review.find({}).sort({ createdAt: -1 }).lean();
    const reviews = docs.map((d) => serializeReview(d as Record<string, any>));

    return NextResponse.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error fetching reviews from MongoDB:', errorMessage, error);
    return NextResponse.json(
      {
        success: false,
        message: `Failed to fetch reviews: ${errorMessage}`,
        error: errorMessage,
        reviews: [],
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/reviews
 * Validate and save a new player review to MongoDB
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const facility = typeof body.facility === 'string' ? body.facility.trim() : '';
    const comment = typeof body.comment === 'string' ? body.comment.trim() : '';
    const rating = Number(body.rating);

    if (!name) {
      return NextResponse.json(
        { success: false, message: 'Please enter your name.' },
        { status: 400 }
      );
    }

    if (!facility) {
      return NextResponse.json(
        { success: false, message: 'Please select a facility.' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: 'Please choose a rating between 1 and 5 stars.' },
        { status: 400 }
      );
    }

    if (!comment || comment.length < 3) {
      return NextResponse.json(
        { success: false, message: 'Please write a short review comment.' },
        { status: 400 }
      );
    }

    const created = await Review.create({
      name,
      facility,
      rating: Math.round(rating),
      comment,
    });

    const review = serializeReview(created.toObject());

    return NextResponse.json(
      {
        success: true,
        message: 'Thank you! Your review has been published.',
        review,
      },
      { status: 201 }
    );
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    console.error('Error creating review in MongoDB:', errorMessage, error);
    return NextResponse.json(
      {
        success: false,
        message: `Failed to submit review: ${errorMessage}`,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
