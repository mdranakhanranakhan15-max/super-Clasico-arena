import {
  Facility,
  ComingSoonVenue,
  Booking,
  TimeSlotConfig,
  SportType,
  PitchGroup,
  PaymentPercentage,
  PaymentStatus,
} from './types';

export const FACILITIES: Facility[] = [
  {
    id: 'football',
    name: 'Football Turf',
    pitchGroup: 'main-turf',
    title: 'FIFA Standard 7v7 / 5v5 Turf',
    tagline: 'High-traction shock-absorbing artificial grass • 24-Hour Dynamic Slots',
    description:
      'Play on our premium FIFA-grade astro turf engineered for natural ball roll, superior grip, and joint-friendly shock absorption. Open 24 hours with professional night floodlights.',
    pricePerHour: 1150,
    peakPricePerHour: 2550,
    image:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
    specs: {
      dimensions: '40m x 20m (Customizable 5v5 / 7v7)',
      capacity: '10 - 14 Players',
      surface: '50mm Monofilament Synthetic Turf',
      lighting: '8x 500W Anti-Glare Stadium LED',
    },
    features: [
      'FIFA 2-Star Quality Astro Turf',
      '24-hour hourly slot availability with time-based rates',
      'Complimentary bibs and match ball',
      'Electronic digital scoreboard',
    ],
    iconName: 'Flame',
  },
  {
    id: 'long-pitch-cricket',
    name: 'Long Pitch Cricket',
    pitchGroup: 'main-turf',
    title: 'Full-Length Box Cricket Arena',
    tagline: 'Full-size main turf cricket pitch • 24-Hour Dynamic Slots',
    description:
      'Experience exhilarating full-length box cricket on our main turf pitch. Features true bounce astro matting, automated programmable bowling machine, and shadowless stadium LED floodlights open 24 hours.',
    pricePerHour: 1150,
    peakPricePerHour: 2550,
    image:
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
    specs: {
      dimensions: '35m x 15m Full Box Arena',
      capacity: '10 - 14 Players',
      surface: 'High-Density All-Weather Astro Matting',
      lighting: 'Full-Coverage Shadowless LED',
    },
    features: [
      'True bounce and turn full-length turf pitch',
      '24-hour hourly slot availability with time-based rates',
      'Programmable bowling machine (up to 140 km/h)',
      'Tournament bats, balls, and pads provided',
    ],
    iconName: 'Trophy',
  },
  {
    id: 'badminton',
    name: 'Badminton Court',
    pitchGroup: 'court-turf',
    title: 'BWF Certified Synthetic Courts',
    tagline: '24-Hour Dynamic 1-Hour Slots • Tournament-grade LED illumination',
    description:
      'International BWF-standard courts with multi-layer shock absorption system to prevent knee fatigue. Open 24 hours with 1-hour dynamic day and night slot pricing.',
    pricePerHour: 450,
    peakPricePerHour: 650,
    image:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&q=80',
    specs: {
      dimensions: '13.4m x 6.1m (Official BWF Court)',
      capacity: '2 - 4 Players per Court',
      surface: '5mm PVC Sports Floor on Wooden Base',
      lighting: 'Indirect Diffused Anti-Glare 800 Lux',
    },
    features: [
      '24-hour consecutive 1-hour slots',
      'Daytime (6 AM – 6 PM): ৳450/hr • Night (6 PM – 6 AM): ৳650/hr',
      'BWF Tournament Certified Vinyl Floor',
      'Yonex tournament posts & nets',
    ],
    iconName: 'Zap',
  },
  {
    id: 'short-pitch-cricket',
    name: 'Short Pitch Cricket',
    pitchGroup: 'court-turf',
    title: 'Compact Quick-Fire Cricket Pitch',
    tagline: '24-Hour Dynamic 1-Hour Slots on the enclosed court turf',
    description:
      'Built for rapid 6v6 / 8v8 short-pitch cricket matches and sharp batting drills. Shares the enclosed court turf zone with crisp overhead anti-glare LED lighting and 24-hour day/night BDT pricing.',
    pricePerHour: 1050,
    peakPricePerHour: 1350,
    image:
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
    specs: {
      dimensions: '20m x 12m Short Pitch Zone',
      capacity: '6 - 10 Players',
      surface: 'Cushioned Multi-Sport Turf Mat',
      lighting: 'Indirect Anti-Glare LED Array',
    },
    features: [
      '24-hour consecutive 1-hour slots',
      'Daytime (6 AM – 6 PM): ৳1,050/hr • Night (6 PM – 6 AM): ৳1,350/hr',
      'Full perimeter safety netting & scoreboard',
      'All-weather covered court turf',
    ],
    iconName: 'Target',
  },
  {
    id: 'swimming',
    name: 'Swimming Pool',
    pitchGroup: 'pool',
    title: 'Half-Olympic Heated Swimming Pool',
    tagline: '25-meter crystal clear temperature-controlled lanes with certified lifeguards',
    description:
      'Swim, train, or unwind in our 25-meter 6-lane heated swimming pool with continuous ozone water filtration. Features dedicated slow/fast lap lanes, shallow warm-up zone, and certified coaches.',
    pricePerHour: 30,
    peakPricePerHour: 45,
    comingSoon: true,
    image:
      'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&q=80',
    specs: {
      dimensions: '25m x 12.5m (6 Dedicated Lanes)',
      capacity: 'Up to 25 Swimmers',
      surface: 'Non-Slip Ceramic Mosaic Tiles',
      lighting: 'Underwater Fiber Optics & Warm Ambient Glow',
    },
    features: [
      'Heated water (28°C year-round)',
      'Ozone + UV sanitization (gentle on skin & eyes)',
      'Full-time certified Red Cross lifeguards',
      'Heated poolside showers & lockers',
    ],
    iconName: 'Waves',
  },
];

export const UPCOMING_VENUES: ComingSoonVenue[] = [
  {
    id: 'rooftop-restaurant',
    name: 'Rooftop Restaurant',
    category: 'Fine Dining & Team Meals',
    tagline: 'Panoramic arena views with freshly prepared post-match meals',
    description:
      'Fine dining & post-match team meals overlooking the arena. Enjoy chef-crafted platters, grilled specialties, and comfortable group seating under the stadium sky.',
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    features: [
      'Open-air rooftop terrace overlooking the turf',
      'Team dinner platters & tournament celebration tables',
      'Freshly grilled dishes & athlete-friendly menu',
    ],
    iconName: 'UtensilsCrossed',
  },
  {
    id: 'sports-cafe',
    name: 'Sports Cafe',
    category: 'Coffee & Chill Lounge',
    tagline: 'Freshly brewed coffee, snacks, and live match screening',
    description:
      'Fresh coffee, snacks, and chill-out lounge for players and spectators. Unwind between matches with artisan espresso, hot bites, and big-screen sports broadcasts.',
    image:
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80',
    features: [
      'Specialty coffee, iced lattes & freshly baked snacks',
      'Air-conditioned player & spectator chill-out lounge',
      'HD live sports screening & high-speed Wi-Fi',
    ],
    iconName: 'Coffee',
  },
  {
    id: 'fresh-juice-bar',
    name: 'Fresh Juice Bar',
    category: 'Hydration & Recovery',
    tagline: 'Cold-pressed juices, protein shakes, and energy drinks',
    description:
      'Cold-pressed juices, protein shakes, and energy drinks for instant hydration. Refuel right off the pitch with 100% fresh seasonal fruits and electrolyte blends.',
    image:
      'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=1200&q=80',
    features: [
      '100% fresh cold-pressed seasonal fruit juices',
      'Whey protein recovery shakes & smoothies',
      'Chilled isotonic & instant hydration energy blends',
    ],
    iconName: 'CupSoda',
  },
];

/**
 * Normalizes any facility ID, name, or sport string variant into a canonical shared pitch group key.
 * - Any Football / Long Pitch Cricket variant -> 'main-turf'
 * - Any Badminton / Short Pitch Cricket variant -> 'court-turf'
 * - Otherwise -> lowercased, trimmed value itself
 */
export function getPitchGroupKey(value: string): string {
  const normalized = (value || '').trim().toLowerCase();
  if (!normalized) return '';
  if (normalized.includes('football') || normalized.includes('long')) {
    return 'main-turf';
  }
  if (normalized.includes('badminton') || normalized.includes('short')) {
    return 'court-turf';
  }
  return normalized;
}

/**
 * Returns true if a booking status actively locks a slot (both 'pending' and 'approved', i.e. NOT 'rejected').
 */
export function isActiveBookingStatus(status?: string): boolean {
  const normalized = (status || '').trim().toLowerCase();
  return normalized === 'pending' || normalized === 'approved';
}

/**
 * Returns all facility IDs that share the same physical pitchGroup as the given facility ID or name.
 */
export function getConflictingFacilityIds(facilityIdOrName: string): string[] {
  const key = getPitchGroupKey(facilityIdOrName);
  const matching = FACILITIES.filter((f) => getPitchGroupKey(f.name) === key || f.pitchGroup === key);
  if (matching.length === 0) return [facilityIdOrName];
  return matching.map((f) => f.id);
}

/**
 * Returns all SportType facility names sharing the same physical pitchGroup.
 */
export function getConflictingSports(sportOrId: SportType | string): SportType[] {
  const key = getPitchGroupKey(String(sportOrId));
  const matching = FACILITIES.filter((f) => getPitchGroupKey(f.name) === key || f.pitchGroup === key);
  if (matching.length === 0) return [sportOrId as SportType];
  return matching.map((f) => f.name);
}

/**
 * Returns the pitchGroup for a given facility name or ID.
 */
export function getPitchGroupForSport(sportOrId: SportType | string): PitchGroup | null {
  const target = FACILITIES.find((f) => f.name === sportOrId || f.id === sportOrId);
  return target ? target.pitchGroup : null;
}

/**
 * Returns a human-readable shared pitch label when a facility shares physical space with another sport.
 */
export function getSharedPitchLabel(sport: SportType): string | null {
  const target = FACILITIES.find((f) => f.name === sport);
  if (!target) return null;
  if (target.pitchGroup === 'main-turf') return 'Shared Main Turf';
  if (target.pitchGroup === 'court-turf') return 'Shared Court Turf';
  return null;
}

export const TIME_SLOTS: TimeSlotConfig[] = [
  { id: 's1', time: '06:00 AM - 07:00 AM', category: 'Morning', peak: false },
  { id: 's2', time: '07:00 AM - 08:00 AM', category: 'Morning', peak: false },
  { id: 's3', time: '08:00 AM - 09:00 AM', category: 'Morning', peak: false },
  { id: 's4', time: '09:00 AM - 10:00 AM', category: 'Morning', peak: false },
  { id: 's5', time: '10:00 AM - 11:00 AM', category: 'Day', peak: false },
  { id: 's6', time: '11:00 AM - 12:00 PM', category: 'Day', peak: false },
  { id: 's7', time: '02:00 PM - 03:00 PM', category: 'Day', peak: false },
  { id: 's8', time: '03:00 PM - 04:00 PM', category: 'Day', peak: false },
  { id: 's9', time: '04:00 PM - 05:00 PM', category: 'Evening', peak: true },
  { id: 's10', time: '05:00 PM - 06:00 PM', category: 'Prime Night', peak: true },
  { id: 's11', time: '06:00 PM - 07:00 PM', category: 'Prime Night', peak: true },
  { id: 's12', time: '07:00 PM - 08:00 PM', category: 'Prime Night', peak: true },
  { id: 's13', time: '08:00 PM - 09:00 PM', category: 'Prime Night', peak: true },
  { id: 's14', time: '09:00 PM - 10:00 PM', category: 'Late Night', peak: true },
  { id: 's15', time: '10:00 PM - 11:00 PM', category: 'Late Night', peak: false },
];

// 24-hour consecutive 1-hour slots with dynamic BDT pricing for Football Turf
export const FOOTBALL_TURF_TIME_SLOTS: TimeSlotConfig[] = [
  // 6:00 AM – 9:00 AM: 1350 BDT
  { id: 'ft-06', time: '06:00 AM - 07:00 AM', category: 'Morning', peak: false, price: 1350 },
  { id: 'ft-07', time: '07:00 AM - 08:00 AM', category: 'Morning', peak: false, price: 1350 },
  { id: 'ft-08', time: '08:00 AM - 09:00 AM', category: 'Morning', peak: false, price: 1350 },
  // 9:00 AM – 2:00 PM: 1150 BDT
  { id: 'ft-09', time: '09:00 AM - 10:00 AM', category: 'Day', peak: false, price: 1150 },
  { id: 'ft-10', time: '10:00 AM - 11:00 AM', category: 'Day', peak: false, price: 1150 },
  { id: 'ft-11', time: '11:00 AM - 12:00 PM', category: 'Day', peak: false, price: 1150 },
  { id: 'ft-12', time: '12:00 PM - 01:00 PM', category: 'Day', peak: false, price: 1150 },
  { id: 'ft-13', time: '01:00 PM - 02:00 PM', category: 'Day', peak: false, price: 1150 },
  // 2:00 PM – 5:00 PM: 1850 BDT
  { id: 'ft-14', time: '02:00 PM - 03:00 PM', category: 'Afternoon', peak: false, price: 1850 },
  { id: 'ft-15', time: '03:00 PM - 04:00 PM', category: 'Afternoon', peak: false, price: 1850 },
  { id: 'ft-16', time: '04:00 PM - 05:00 PM', category: 'Afternoon', peak: false, price: 1850 },
  // 5:00 PM – 1:00 AM: 2550 BDT
  { id: 'ft-17', time: '05:00 PM - 06:00 PM', category: 'Prime Night', peak: true, price: 2550 },
  { id: 'ft-18', time: '06:00 PM - 07:00 PM', category: 'Prime Night', peak: true, price: 2550 },
  { id: 'ft-19', time: '07:00 PM - 08:00 PM', category: 'Prime Night', peak: true, price: 2550 },
  { id: 'ft-20', time: '08:00 PM - 09:00 PM', category: 'Prime Night', peak: true, price: 2550 },
  { id: 'ft-21', time: '09:00 PM - 10:00 PM', category: 'Prime Night', peak: true, price: 2550 },
  { id: 'ft-22', time: '10:00 PM - 11:00 PM', category: 'Prime Night', peak: true, price: 2550 },
  { id: 'ft-23', time: '11:00 PM - 12:00 AM', category: 'Prime Night', peak: true, price: 2550 },
  { id: 'ft-00', time: '12:00 AM - 01:00 AM', category: 'Prime Night', peak: true, price: 2550 },
  // 1:00 AM – 6:00 AM: 2050 BDT
  { id: 'ft-01', time: '01:00 AM - 02:00 AM', category: 'Midnight', peak: false, price: 2050 },
  { id: 'ft-02', time: '02:00 AM - 03:00 AM', category: 'Midnight', peak: false, price: 2050 },
  { id: 'ft-03', time: '03:00 AM - 04:00 AM', category: 'Midnight', peak: false, price: 2050 },
  { id: 'ft-04', time: '04:00 AM - 05:00 AM', category: 'Midnight', peak: false, price: 2050 },
  { id: 'ft-05', time: '05:00 AM - 06:00 AM', category: 'Midnight', peak: false, price: 2050 },
];

export const FOOTBALL_TURF_RATE_TIERS = [
  { label: '6 AM – 9 AM', price: 1350 },
  { label: '9 AM – 2 PM', price: 1150 },
  { label: '2 PM – 5 PM', price: 1850 },
  { label: '5 PM – 1 AM', price: 2550 },
  { label: '1 AM – 6 AM', price: 2050 },
] as const;

// 24-hour consecutive 1-hour slots with dynamic BDT pricing for Short Pitch Cricket
// 06:00 AM – 06:00 PM (12 slots): ৳1,050 | 06:00 PM – 06:00 AM (12 slots): ৳1,350
export const SHORT_PITCH_CRICKET_TIME_SLOTS: TimeSlotConfig[] = [
  { id: 'spc-06', time: '06:00 AM - 07:00 AM', category: 'Morning', peak: false, price: 1050 },
  { id: 'spc-07', time: '07:00 AM - 08:00 AM', category: 'Morning', peak: false, price: 1050 },
  { id: 'spc-08', time: '08:00 AM - 09:00 AM', category: 'Morning', peak: false, price: 1050 },
  { id: 'spc-09', time: '09:00 AM - 10:00 AM', category: 'Day', peak: false, price: 1050 },
  { id: 'spc-10', time: '10:00 AM - 11:00 AM', category: 'Day', peak: false, price: 1050 },
  { id: 'spc-11', time: '11:00 AM - 12:00 PM', category: 'Day', peak: false, price: 1050 },
  { id: 'spc-12', time: '12:00 PM - 01:00 PM', category: 'Day', peak: false, price: 1050 },
  { id: 'spc-13', time: '01:00 PM - 02:00 PM', category: 'Day', peak: false, price: 1050 },
  { id: 'spc-14', time: '02:00 PM - 03:00 PM', category: 'Afternoon', peak: false, price: 1050 },
  { id: 'spc-15', time: '03:00 PM - 04:00 PM', category: 'Afternoon', peak: false, price: 1050 },
  { id: 'spc-16', time: '04:00 PM - 05:00 PM', category: 'Afternoon', peak: false, price: 1050 },
  { id: 'spc-17', time: '05:00 PM - 06:00 PM', category: 'Evening', peak: false, price: 1050 },
  { id: 'spc-18', time: '06:00 PM - 07:00 PM', category: 'Prime Night', peak: true, price: 1350 },
  { id: 'spc-19', time: '07:00 PM - 08:00 PM', category: 'Prime Night', peak: true, price: 1350 },
  { id: 'spc-20', time: '08:00 PM - 09:00 PM', category: 'Prime Night', peak: true, price: 1350 },
  { id: 'spc-21', time: '09:00 PM - 10:00 PM', category: 'Prime Night', peak: true, price: 1350 },
  { id: 'spc-22', time: '10:00 PM - 11:00 PM', category: 'Prime Night', peak: true, price: 1350 },
  { id: 'spc-23', time: '11:00 PM - 12:00 AM', category: 'Prime Night', peak: true, price: 1350 },
  { id: 'spc-00', time: '12:00 AM - 01:00 AM', category: 'Prime Night', peak: true, price: 1350 },
  { id: 'spc-01', time: '01:00 AM - 02:00 AM', category: 'Midnight', peak: true, price: 1350 },
  { id: 'spc-02', time: '02:00 AM - 03:00 AM', category: 'Midnight', peak: true, price: 1350 },
  { id: 'spc-03', time: '03:00 AM - 04:00 AM', category: 'Midnight', peak: true, price: 1350 },
  { id: 'spc-04', time: '04:00 AM - 05:00 AM', category: 'Midnight', peak: true, price: 1350 },
  { id: 'spc-05', time: '05:00 AM - 06:00 AM', category: 'Midnight', peak: true, price: 1350 },
];

export const SHORT_PITCH_CRICKET_RATE_TIERS = [
  { label: '6 AM – 6 PM', price: 1050 },
  { label: '6 PM – 6 AM', price: 1350 },
] as const;

// 24-hour consecutive 1-hour slots aligned 1-to-1 with Short Pitch Cricket for court-turf mutual exclusion
// 06:00 AM – 06:00 PM (12 slots): ৳450 | 06:00 PM – 06:00 AM (12 slots): ৳650
export const BADMINTON_TIME_SLOTS: TimeSlotConfig[] = [
  { id: 'bd-06', time: '06:00 AM - 07:00 AM', category: 'Morning', peak: false, price: 450 },
  { id: 'bd-07', time: '07:00 AM - 08:00 AM', category: 'Morning', peak: false, price: 450 },
  { id: 'bd-08', time: '08:00 AM - 09:00 AM', category: 'Morning', peak: false, price: 450 },
  { id: 'bd-09', time: '09:00 AM - 10:00 AM', category: 'Day', peak: false, price: 450 },
  { id: 'bd-10', time: '10:00 AM - 11:00 AM', category: 'Day', peak: false, price: 450 },
  { id: 'bd-11', time: '11:00 AM - 12:00 PM', category: 'Day', peak: false, price: 450 },
  { id: 'bd-12', time: '12:00 PM - 01:00 PM', category: 'Day', peak: false, price: 450 },
  { id: 'bd-13', time: '01:00 PM - 02:00 PM', category: 'Day', peak: false, price: 450 },
  { id: 'bd-14', time: '02:00 PM - 03:00 PM', category: 'Afternoon', peak: false, price: 450 },
  { id: 'bd-15', time: '03:00 PM - 04:00 PM', category: 'Afternoon', peak: false, price: 450 },
  { id: 'bd-16', time: '04:00 PM - 05:00 PM', category: 'Afternoon', peak: false, price: 450 },
  { id: 'bd-17', time: '05:00 PM - 06:00 PM', category: 'Evening', peak: false, price: 450 },
  { id: 'bd-18', time: '06:00 PM - 07:00 PM', category: 'Prime Night', peak: true, price: 650 },
  { id: 'bd-19', time: '07:00 PM - 08:00 PM', category: 'Prime Night', peak: true, price: 650 },
  { id: 'bd-20', time: '08:00 PM - 09:00 PM', category: 'Prime Night', peak: true, price: 650 },
  { id: 'bd-21', time: '09:00 PM - 10:00 PM', category: 'Prime Night', peak: true, price: 650 },
  { id: 'bd-22', time: '10:00 PM - 11:00 PM', category: 'Prime Night', peak: true, price: 650 },
  { id: 'bd-23', time: '11:00 PM - 12:00 AM', category: 'Prime Night', peak: true, price: 650 },
  { id: 'bd-00', time: '12:00 AM - 01:00 AM', category: 'Prime Night', peak: true, price: 650 },
  { id: 'bd-01', time: '01:00 AM - 02:00 AM', category: 'Midnight', peak: true, price: 650 },
  { id: 'bd-02', time: '02:00 AM - 03:00 AM', category: 'Midnight', peak: true, price: 650 },
  { id: 'bd-03', time: '03:00 AM - 04:00 AM', category: 'Midnight', peak: true, price: 650 },
  { id: 'bd-04', time: '04:00 AM - 05:00 AM', category: 'Midnight', peak: true, price: 650 },
  { id: 'bd-05', time: '05:00 AM - 06:00 AM', category: 'Midnight', peak: true, price: 650 },
];

export const BADMINTON_RATE_TIERS = [
  { label: '6 AM – 6 PM', price: 450 },
  { label: '6 PM – 6 AM', price: 650 },
] as const;

export function getTimeSlotsForSport(sport: SportType): TimeSlotConfig[] {
  if (sport === 'Football Turf' || sport === 'Long Pitch Cricket') {
    return FOOTBALL_TURF_TIME_SLOTS;
  }
  if (sport === 'Short Pitch Cricket') return SHORT_PITCH_CRICKET_TIME_SLOTS;
  if (sport === 'Badminton Court') return BADMINTON_TIME_SLOTS;
  return TIME_SLOTS;
}

export function getSlotPrice(sport: SportType, timeSlot?: string): number {
  const facility = FACILITIES.find((f) => f.name === sport) || FACILITIES[0];

  if (sport === 'Football Turf' || sport === 'Long Pitch Cricket') {
    if (timeSlot) {
      const slotObj = FOOTBALL_TURF_TIME_SLOTS.find((s) => s.time === timeSlot);
      if (slotObj?.price !== undefined) {
        return slotObj.price;
      }
    }
    return facility.pricePerHour;
  }

  if (sport === 'Short Pitch Cricket') {
    if (timeSlot) {
      const slotObj = SHORT_PITCH_CRICKET_TIME_SLOTS.find((s) => s.time === timeSlot);
      if (slotObj?.price !== undefined) {
        return slotObj.price;
      }
    }
    return facility.pricePerHour;
  }

  if (sport === 'Badminton Court') {
    if (timeSlot) {
      const slotObj = BADMINTON_TIME_SLOTS.find((s) => s.time === timeSlot);
      if (slotObj?.price !== undefined) {
        return slotObj.price;
      }
    }
    return facility.pricePerHour;
  }

  const slotObj = TIME_SLOTS.find((s) => s.time === timeSlot);
  return slotObj?.peak
    ? facility.peakPricePerHour || facility.pricePerHour
    : facility.pricePerHour;
}

export function formatPriceForSport(_sport: SportType, amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}

export const VALID_PAYMENT_PERCENTAGES: readonly PaymentPercentage[] = [30, 50, 100] as const;

export function isValidPaymentPercentage(value: unknown): value is PaymentPercentage {
  return value === 30 || value === 50 || value === 100;
}

export function getPaymentStatusForPercentage(percentage: PaymentPercentage): PaymentStatus {
  if (percentage === 100) return 'Paid in Full (100%)';
  if (percentage === 30) return 'Advance Paid (30%)';
  return 'Advance Paid (50%)';
}

export function computePaymentAmounts(
  totalPrice: number,
  paymentPercentage: PaymentPercentage
): {
  totalPrice: number;
  paymentPercentage: PaymentPercentage;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: PaymentStatus;
} {
  const safeTotal = Math.max(0, Math.round(Number(totalPrice) || 0));
  const paidAmount =
    paymentPercentage === 100
      ? safeTotal
      : Math.round((safeTotal * paymentPercentage) / 100);
  const dueAmount = Math.max(0, safeTotal - paidAmount);
  return {
    totalPrice: safeTotal,
    paymentPercentage,
    paidAmount,
    dueAmount,
    paymentStatus: getPaymentStatusForPercentage(paymentPercentage),
  };
}

/**
 * Backward-compatible helper that safely extracts total, discount, paid, due, and percentage
 * from both new bookings (with paymentPercentage/paidAmount/dueAmount/discountAmount) and legacy MongoDB bookings.
 */
export function resolveBookingPaymentBreakdown(b: Partial<Booking>): {
  total: number;
  discount: number;
  paid: number;
  due: number;
  percentage: number;
  isFullPaid: boolean;
} {
  const total = Math.max(
    0,
    Math.round(
      Number(b.totalPrice) ||
        (b.sport ? getSlotPrice(b.sport, b.timeSlot) : 0)
    )
  );

  const discount =
    typeof b.discountAmount === 'number' && !Number.isNaN(b.discountAmount)
      ? Math.max(0, Math.round(b.discountAmount))
      : 0;

  let paid: number;
  if (typeof b.paidAmount === 'number' && !Number.isNaN(b.paidAmount)) {
    paid = Math.max(0, Math.round(b.paidAmount));
  } else if (typeof b.advanceAmount === 'number' && !Number.isNaN(b.advanceAmount)) {
    paid = Math.max(0, Math.round(b.advanceAmount));
  } else if (isValidPaymentPercentage(b.paymentPercentage)) {
    paid =
      b.paymentPercentage === 100
        ? Math.max(0, total - discount)
        : Math.round((total * b.paymentPercentage) / 100);
  } else if (b.paymentStatus === 'Paid in Full (100%)') {
    paid = Math.max(0, total - discount);
  } else if (b.paymentStatus === 'Advance Paid (30%)') {
    paid = Math.round(total * 0.3);
  } else {
    paid = Math.round(total * 0.5);
  }

  const due =
    typeof b.dueAmount === 'number' && !Number.isNaN(b.dueAmount)
      ? Math.max(0, Math.round(b.dueAmount))
      : Math.max(0, total - discount - paid);

  let percentage: number;
  if (isValidPaymentPercentage(b.paymentPercentage)) {
    percentage = b.paymentPercentage;
  } else if (
    b.paymentStatus === 'Paid in Full (100%)' ||
    (total > 0 && due === 0 && paid + discount >= total)
  ) {
    percentage = 100;
  } else if (b.paymentStatus === 'Advance Paid (30%)') {
    percentage = 30;
  } else if (b.paymentStatus === 'Advance Paid (50%)') {
    percentage = 50;
  } else if (total > 0) {
    percentage = Math.min(100, Math.round((paid / total) * 100));
  } else {
    percentage = 50;
  }

  const isFullPaid =
    percentage === 100 || (total > 0 && due === 0 && paid + discount >= total);

  return { total, discount, paid, due, percentage, isFullPaid };
}

export interface BangladeshDateTime {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  second: number; // 0-59
  dateStr: string; // YYYY-MM-DD
}

/**
 * Returns the current date and clock time in Bangladesh timezone (Asia/Dhaka, UTC+6).
 */
export function getBangladeshNow(now: Date = new Date()): BangladeshDateTime {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);

    const map: Record<string, string> = {};
    for (const part of parts) {
      if (part.type !== 'literal') {
        map[part.type] = part.value;
      }
    }

    const year = Number(map.year);
    const month = Number(map.month);
    const day = Number(map.day);
    const rawHour = Number(map.hour);
    const hour = rawHour === 24 ? 0 : rawHour;
    const minute = Number(map.minute);
    const second = Number(map.second);

    if (
      !Number.isNaN(year) &&
      !Number.isNaN(month) &&
      !Number.isNaN(day) &&
      !Number.isNaN(hour)
    ) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { year, month, day, hour, minute, second, dateStr };
    }
  } catch {
    // Fallback to fixed UTC+6 offset
  }

  const shifted = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  const second = shifted.getUTCSeconds();
  const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { year, month, day, hour, minute, second, dateStr };
}

/**
 * Returns today's date string (YYYY-MM-DD) in Bangladesh timezone (Asia/Dhaka).
 */
export function getBangladeshTodayDateStr(now: Date = new Date()): string {
  return getBangladeshNow(now).dateStr;
}

/**
 * Returns true if dateStr (YYYY-MM-DD) is strictly before today's date in Bangladesh (Asia/Dhaka).
 */
export function isDateInPast(dateStr: string, now: Date = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test((dateStr || '').trim())) {
    return true;
  }
  const todayStr = getBangladeshTodayDateStr(now);
  return dateStr.trim() < todayStr;
}

/**
 * Parses the start time (e.g. "06:00 AM" from "06:00 AM - 07:00 AM") into minutes since 00:00.
 */
function parseSlotStartMinutes(timeSlot: string): number | null {
  const startPart = (timeSlot || '').split('-')[0]?.trim() || '';
  const match = startPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3].toUpperCase();

  if (Number.isNaN(hours) || Number.isNaN(minutes) || hours < 1 || hours > 12 || minutes < 0 || minutes > 59) {
    return null;
  }

  if (meridiem === 'AM') {
    if (hours === 12) hours = 0; // 12:00 AM -> 00:00 (early morning of selected date)
  } else {
    if (hours !== 12) hours += 12; // 01:00 PM -> 13:00
  }

  return hours * 60 + minutes;
}

/**
 * Checks whether a date + time slot is in the past using Bangladesh time (Asia/Dhaka, UTC+6).
 * - Early morning slots (12:00 AM - 01:00 AM through 05:00 AM - 06:00 AM) are evaluated as 00:00–05:00 of dateStr.
 * - Returns true if dateStr is before today OR if dateStr is today and the slot start time is <= current Bangladesh time.
 */
export function isSlotInPast(
  dateStr: string,
  timeSlot: string,
  now: Date = new Date()
): boolean {
  const trimmedDate = (dateStr || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
    return true;
  }

  const bdNow = getBangladeshNow(now);

  if (trimmedDate < bdNow.dateStr) {
    return true;
  }

  if (trimmedDate > bdNow.dateStr) {
    return false;
  }

  const slotStartMinutes = parseSlotStartMinutes(timeSlot);
  if (slotStartMinutes === null) {
    return false;
  }

  const slotStartSeconds = slotStartMinutes * 60;
  const currentBdSeconds = bdNow.hour * 3600 + bdNow.minute * 60 + bdNow.second;
  return slotStartSeconds <= currentBdSeconds;
}

// Helper to format date strings relative to Bangladesh today
const getFormattedDate = (offsetDays: number = 0) => {
  const bdToday = getBangladeshNow();
  const d = new Date(Date.UTC(bdToday.year, bdToday.month - 1, bdToday.day + offsetDays));
  return d.toISOString().split('T')[0];
};

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'BK-1001',
    name: 'Alexander Cruz',
    phone: '+880 1711-234567',
    email: 'alex.cruz@gmail.com',
    sport: 'Football Turf',
    date: getFormattedDate(0), // Today
    timeSlot: '07:00 PM - 08:00 PM',
    durationHours: 1,
    totalPrice: 2550,
    advanceAmount: 1275,
    paymentPercentage: 50,
    paidAmount: 1275,
    dueAmount: 1275,
    paymentStatus: 'Advance Paid (50%)',
    paymentMethod: 'bKash',
    transactionId: 'BKS98241XZ',
    status: 'approved',
    notes: 'Needs orange bibs for friendly match',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'BK-1002',
    name: 'Marcus Sterling',
    phone: '+880 1819-890123',
    email: 'm.sterling@outlook.com',
    sport: 'Long Pitch Cricket',
    date: getFormattedDate(0), // Today
    timeSlot: '08:00 PM - 09:00 PM',
    durationHours: 1,
    totalPrice: 2550,
    advanceAmount: 1275,
    paymentPercentage: 50,
    paidAmount: 1275,
    dueAmount: 1275,
    paymentStatus: 'Advance Paid (50%)',
    paymentMethod: 'Nagad',
    transactionId: 'NGD3N9XK2L',
    status: 'approved',
    notes: 'Bowling machine spin setup requested',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'BK-1003',
    name: 'Sophia Patel',
    phone: '+880 1912-456789',
    email: 'sophia.patel@techsports.com',
    sport: 'Badminton Court',
    date: getFormattedDate(1), // Tomorrow
    timeSlot: '06:00 PM - 07:00 PM',
    durationHours: 1,
    totalPrice: 650,
    advanceAmount: 325,
    paymentStatus: 'Advance Paid (50%)',
    paymentMethod: 'bKash',
    transactionId: 'BKS44102QM',
    status: 'pending',
    notes: 'Court 2 requested',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'BK-1004',
    name: 'Elena Rostova',
    phone: '+880 1623-789012',
    email: 'elena.rostova@swimtri.com',
    sport: 'Swimming Pool',
    date: getFormattedDate(1), // Tomorrow
    timeSlot: '07:00 AM - 08:00 AM',
    durationHours: 1,
    totalPrice: 30,
    advanceAmount: 30,
    paymentStatus: 'Paid in Full (100%)',
    paymentMethod: 'Rocket',
    transactionId: 'RKT4P2MN9K',
    status: 'approved',
    notes: 'Lane 3 reservation for morning triathlon training',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'BK-1005',
    name: 'Rahim Al-Mansoor',
    phone: '+880 1755-321765',
    email: 'rahim.m@sportsclub.org',
    sport: 'Football Turf',
    date: getFormattedDate(2), // +2 days
    timeSlot: '08:00 PM - 09:00 PM',
    durationHours: 1,
    totalPrice: 2550,
    advanceAmount: 1275,
    paymentPercentage: 50,
    paidAmount: 1275,
    dueAmount: 1275,
    paymentStatus: 'Advance Paid (50%)',
    paymentMethod: 'Nagad',
    transactionId: 'NGD998124P',
    status: 'approved',
    notes: 'Quarter-final league match',
    createdAt: new Date().toISOString(),
  },
];
