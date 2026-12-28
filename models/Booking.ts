import mongoose, { Schema, Document, Model } from 'mongoose';
import {
  BookingStatus,
  PaymentMethod,
  PaymentPercentage,
  PaymentStatus,
  SportType,
} from '@/lib/types';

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
  paymentPercentage?: PaymentPercentage;
  paidAmount?: number;
  dueAmount?: number;
  discountAmount?: number;
  dueCollectedAt?: Date;
  duePaymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  transactionId: string;
  packageOption?: string;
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
      trim: true,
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
    paymentPercentage: {
      type: Number,
      enum: [30, 50, 100],
      default: 50,
    },
    paidAmount: {
      type: Number,
      min: 0,
    },
    dueAmount: {
      type: Number,
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    dueCollectedAt: {
      type: Date,
    },
    duePaymentMethod: {
      type: String,
      enum: ['bKash', 'Nagad', 'Rocket', 'Cash'],
    },
    paymentStatus: {
      type: String,
      enum: [
        'Advance Paid (30%)',
        'Advance Paid (50%)',
        'Paid in Full (100%)',
        'Pay at Venue (Pending)',
      ],
      default: 'Advance Paid (50%)',
    },
    paymentMethod: {
      type: String,
      enum: ['bKash', 'Nagad', 'Rocket', 'Cash'],
      required: [true, 'Payment method is required'],
    },
    transactionId: {
      type: String,
      required: [true, 'Transaction ID is required'],
      trim: true,
    },
    packageOption: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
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

// Refresh cached Mongoose model in dev hot-reload if an older restrictive enum is still attached
const existingBookingModel = mongoose.models.Booking as Model<IBookingDocument> | undefined;
const existingSportPath = existingBookingModel?.schema?.path('sport') as
  | { enumValues?: string[] }
  | undefined;
const existingPaymentPath = existingBookingModel?.schema?.path('paymentMethod') as
  | { enumValues?: string[] }
  | undefined;
const existingPaymentStatusPath = existingBookingModel?.schema?.path('paymentStatus') as
  | { enumValues?: string[] }
  | undefined;
const hasPaymentPercentagePath = Boolean(existingBookingModel?.schema?.path('paymentPercentage'));
const hasDueCollectedAtPath = Boolean(existingBookingModel?.schema?.path('dueCollectedAt'));
const hasDiscountAmountPath = Boolean(existingBookingModel?.schema?.path('discountAmount'));
if (
  existingBookingModel &&
  ((existingSportPath?.enumValues && existingSportPath.enumValues.length > 0) ||
    (existingPaymentPath?.enumValues && !existingPaymentPath.enumValues.includes('Cash')) ||
    (existingPaymentStatusPath?.enumValues &&
      !existingPaymentStatusPath.enumValues.includes('Advance Paid (30%)')) ||
    !hasPaymentPercentagePath ||
    !hasDueCollectedAtPath ||
    !hasDiscountAmountPath)
) {
  mongoose.deleteModel('Booking');
}

const Booking: Model<IBookingDocument> =
  (mongoose.models.Booking as Model<IBookingDocument>) ||
  mongoose.model<IBookingDocument>('Booking', BookingSchema);

export default Booking;

