export type SportType = 'Football Turf' | 'Cricket Pitch' | 'Badminton Court' | 'Swimming Pool';

export type BookingStatus = 'Pending' | 'Approved' | 'Cancelled';

export type PaymentStatus = 'Advance Paid (50%)' | 'Paid in Full (100%)' | 'Pay at Venue (Pending)';

export type PaymentMethod = 'bKash' | 'Nagad' | 'Stripe / Credit Card' | 'Apple Pay' | 'Cash at Venue';

export interface Booking {
  id: string;
  name: string;
  phone: string;
  email?: string;
  sport: SportType;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "07:00 PM - 08:00 PM"
  durationHours: number;
  totalPrice: number;
  advanceAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  status: BookingStatus;
  notes?: string;
  createdAt: string; // ISO string
}

export interface Facility {
  id: string;
  name: SportType;
  title: string;
  tagline: string;
  description: string;
  pricePerHour: number;
  peakPricePerHour?: number;
  image: string;
  specs: {
    dimensions: string;
    capacity: string;
    surface: string;
    lighting: string;
  };
  features: string[];
  iconName: string;
}

export interface TimeSlotConfig {
  id: string;
  time: string;
  category: 'Morning' | 'Day' | 'Evening' | 'Prime Night' | 'Late Night';
  peak: boolean;
}
