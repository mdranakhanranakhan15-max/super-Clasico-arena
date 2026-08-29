import mongoose, { Schema, Document, Model } from 'mongoose';
import { BookingStatus, PaymentMethod, PaymentStatus, SportType } from '@/lib/types';

export interface IBookingDocument extends Document {
  id: string;
  name: string;
  phone: string;
  email?: string;
  sport: SportType;
  date: string;
  timeSlot: string;
  durationHours: number;
  totalPrice: number;
  advanceAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  status: BookingStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBookingDocument>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    sport: {
      type: String,
      required: [true, 'Sport arena selection is required'],
      enum: ['Football Turf', 'Cricket Pitch', 'Badminton Court', 'Swimming Pool'],
    },
    date: {
      type: String,
      required: [true, 'Match date is required (YYYY-MM-DD)'],
      index: true,
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
    },
    durationHours: {
      type: Number,
      default: 1,
      min: 1,
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
      min: 0,
    },
    advanceAmount: {
      type: Number,
      required: [true, 'Advance payment amount is required'],
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['Advance Paid (50%)', 'Paid in Full (100%)', 'Pay at Venue (Pending)'],
      default: 'Advance Paid (50%)',
    },
    paymentMethod: {
      type: String,
      enum: ['bKash', 'Nagad', 'Stripe / Credit Card', 'Apple Pay', 'Cash at Venue'],
      default: 'bKash',
    },
    transactionId: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Cancelled'],
      default: 'Approved',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (_doc, ret: Record<string, any>) {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound index to quickly verify conflicting slot bookings
BookingSchema.index({ date: 1, sport: 1, timeSlot: 1 });

const Booking: Model<IBookingDocument> =
  mongoose.models.Booking || mongoose.model<IBookingDocument>('Booking', BookingSchema);

export default Booking;

