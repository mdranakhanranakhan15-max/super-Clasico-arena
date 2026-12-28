export type SportType =
  | 'Football Turf'
  | 'Long Pitch Cricket'
  | 'Badminton Court'
  | 'Short Pitch Cricket'
  | 'Swimming Pool';

export type PitchGroup = 'main-turf' | 'court-turf' | 'pool';

export type BookingStatus = 'pending' | 'approved' | 'rejected';

export type PaymentStatus =
  | 'Advance Paid (30%)'
  | 'Advance Paid (50%)'
  | 'Paid in Full (100%)'
  | 'Pay at Venue (Pending)';

export type PaymentPercentage = 30 | 50 | 100;

export type PaymentMethod = 'bKash' | 'Nagad' | 'Rocket' | 'Cash';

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
  paymentPercentage?: PaymentPercentage;
  paidAmount?: number;
  dueAmount?: number;
  discountAmount?: number;
  dueCollectedAt?: string;
  duePaymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  transactionId: string;
  status: BookingStatus;
  notes?: string;
  createdAt: string; // ISO string
}

export interface Facility {
  id: string;
  name: SportType;
  pitchGroup: PitchGroup;
  title: string;
  tagline: string;
  description: string;
  pricePerHour: number;
  peakPricePerHour?: number;
  comingSoon?: boolean;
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

export interface ComingSoonVenue {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  image: string;
  features: string[];
  iconName: 'UtensilsCrossed' | 'Coffee' | 'CupSoda';
}

export interface TimeSlotConfig {
  id: string;
  time: string;
  category: 'Morning' | 'Day' | 'Afternoon' | 'Evening' | 'Prime Night' | 'Late Night' | 'Midnight';
  peak: boolean;
  price?: number;
}

export interface ReviewItem {
  id: string;
  name: string;
  facility: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export type AdminRole = 'main_admin' | 'staff';

export interface AdminPermissions {
  canEdit: boolean;
  canDelete: boolean;
  canManualBook: boolean;
}

export interface AdminUserProfile {
  id: string;
  username: string;
  role: AdminRole;
  permissions: AdminPermissions;
  createdAt: string;
}
