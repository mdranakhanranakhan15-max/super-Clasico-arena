'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Flame,
  Trophy,
  Target,
  Zap,
  Waves,
  CheckCircle2,
  Users,
  Maximize2,
  SunMedium,
  ArrowRight,
  ShieldCheck,
  Lock,
  UtensilsCrossed,
  Coffee,
  CupSoda,
  Sparkles,
} from 'lucide-react';
import {
  FACILITIES,
  UPCOMING_VENUES,
  FOOTBALL_TURF_RATE_TIERS,
  SHORT_PITCH_CRICKET_RATE_TIERS,
  BADMINTON_RATE_TIERS,
  getSharedPitchLabel,
} from '@/lib/data';
import { ComingSoonVenue, Facility, SportType } from '@/lib/types';
import { useBookings } from '@/context/BookingContext';

export default function FacilitiesSection() {
  const { setSelectedSportForBooking } = useBookings();

  const getIcon = (name: string) => {
    switch (name) {
      case 'Flame':
        return <Flame className="w-5 h-5" />;
      case 'Trophy':
        return <Trophy className="w-5 h-5" />;
      case 'Target':
        return <Target className="w-5 h-5" />;
      case 'Zap':
        return <Zap className="w-5 h-5" />;
      case 'Waves':
        return <Waves className="w-5 h-5" />;
      default:
        return <Trophy className="w-5 h-5" />;
    }
  };

  const getBadgeColor = (sport: SportType) => {
    switch (sport) {
      case 'Football Turf':
        return 'from-emerald-600 to-teal-600 text-emerald-100 border-emerald-500/30';
      case 'Long Pitch Cricket':
        return 'from-amber-600 to-yellow-600 text-amber-100 border-amber-500/30';
      case 'Badminton Court':
        return 'from-cyan-600 to-blue-600 text-cyan-100 border-cyan-500/30';
      case 'Short Pitch Cricket':
        return 'from-orange-600 to-amber-600 text-orange-100 border-orange-500/30';
      case 'Swimming Pool':
        return 'from-sky-600 to-indigo-600 text-sky-100 border-sky-500/30';
    }
  };

  const getUpcomingIcon = (name: ComingSoonVenue['iconName']) => {
    switch (name) {
      case 'UtensilsCrossed':
        return <UtensilsCrossed className="w-4 h-4" />;
      case 'Coffee':
        return <Coffee className="w-4 h-4" />;
      case 'CupSoda':
        return <CupSoda className="w-4 h-4" />;
    }
  };

  const handleSelectFacility = (sport: SportType) => {
    const target = FACILITIES.find((f) => f.name === sport);
    if (target?.comingSoon) return;
    setSelectedSportForBooking(sport);
    const element = document.getElementById('booking-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="facilities" className="py-24 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-4">
            <span>PRO-GRADE INFRASTRUCTURE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            World-Class <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Sports Arenas</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            Engineered for high performance, athlete safety, and competitive matches. Choose your sport and book your dedicated time slot instantly.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {FACILITIES.map((facility: Facility, index: number) => {
            return (
              <motion.div
                key={facility.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group rounded-3xl overflow-hidden glass-card border border-white/10 hover:border-emerald-500/40 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Image Container with Badges */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden">
                  <Image
                    src={facility.image}
                    alt={facility.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 brightness-90 group-hover:brightness-100"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-arena-surface via-arena-surface/40 to-transparent" />

                  {/* Sport Badge */}
                  <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r ${getBadgeColor(
                        facility.name
                      )} border backdrop-blur-md shadow-md`}
                    >
                      {getIcon(facility.iconName)}
                      <span>{facility.name}</span>
                    </span>
                    {getSharedPitchLabel(facility.name) && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-arena-dark/85 text-slate-200 border border-white/15 backdrop-blur-md">
                        {getSharedPitchLabel(facility.name)}
                      </span>
                    )}
                  </div>

                  {/* Price / Coming Soon Badge */}
                  <div className="absolute top-4 right-4">
                    {facility.comingSoon ? (
                      <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 backdrop-blur-md text-right shadow-lg flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                          Coming Soon
                        </span>
                      </div>
                    ) : (
                      <div className="px-3 py-1.5 rounded-xl bg-arena-dark/90 border border-white/20 backdrop-blur-md text-right shadow-lg">
                        {facility.name === 'Football Turf' ||
                        facility.name === 'Long Pitch Cricket' ||
                        facility.name === 'Short Pitch Cricket' ||
                        facility.name === 'Badminton Court' ? (
                          <>
                            <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider mr-1">
                              From
                            </span>
                            <span className="text-lg font-black text-amber-400">
                              ৳{facility.pricePerHour.toLocaleString('en-US')}
                            </span>
                            <span className="text-[10px] text-slate-300 ml-1">/hr</span>
                          </>
                        ) : (
                          <>
                            <span className="text-lg font-black text-amber-400">
                              ৳{facility.pricePerHour.toLocaleString('en-US')}
                            </span>
                            <span className="text-[10px] text-slate-300 ml-1">/hr</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Bottom Image Overlay Title */}
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-1">
                      {facility.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-emerald-300 font-medium line-clamp-1">
                      {facility.tagline}
                    </p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-slate-300 text-sm leading-relaxed mb-6">
                      {facility.description}
                    </p>

                    {/* Specs Quick Grid */}
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/5 mb-6 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <Maximize2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{facility.specs.dimensions}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate">{facility.specs.capacity}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                        <span className="truncate">{facility.specs.surface}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <SunMedium className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span className="truncate">{facility.specs.lighting}</span>
                      </div>
                    </div>

                    {/* Dynamic Hourly Rate Breakdown for Football Turf & Long Pitch Cricket */}
                    {(facility.name === 'Football Turf' ||
                      facility.name === 'Long Pitch Cricket') && (
                      <div className="p-3.5 rounded-2xl bg-emerald-950/35 border border-emerald-500/25 mb-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                            24-Hour Dynamic Rates (BDT)
                          </span>
                          <span className="text-[10px] font-semibold text-amber-400">
                            From ৳1,150/hr
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                          {FOOTBALL_TURF_RATE_TIERS.map((tier) => (
                            <div
                              key={tier.label}
                              className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/5"
                            >
                              <span className="text-slate-300 truncate">{tier.label}</span>
                              <span className="font-bold text-amber-400 shrink-0">
                                ৳{tier.price.toLocaleString('en-US')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Dynamic Hourly Rate Breakdown for Short Pitch Cricket */}
                    {facility.name === 'Short Pitch Cricket' && (
                      <div className="p-3.5 rounded-2xl bg-orange-950/35 border border-orange-500/25 mb-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
                            24-Hour Dynamic Rates (BDT)
                          </span>
                          <span className="text-[10px] font-semibold text-amber-400">
                            From ৳1,050/hr
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          {SHORT_PITCH_CRICKET_RATE_TIERS.map((tier) => (
                            <div
                              key={tier.label}
                              className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/5"
                            >
                              <span className="text-slate-300 truncate">{tier.label}</span>
                              <span className="font-bold text-amber-400 shrink-0">
                                ৳{tier.price.toLocaleString('en-US')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Dynamic Hourly Rate Breakdown for Badminton Court */}
                    {facility.name === 'Badminton Court' && (
                      <div className="p-3.5 rounded-2xl bg-cyan-950/35 border border-cyan-500/25 mb-6 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-bold text-cyan-300">
                            3 Games per Set • 1 Hour
                          </span>
                          <span className="text-[10px] font-semibold text-amber-400">
                            From ৳450/hr
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          {BADMINTON_RATE_TIERS.map((tier) => (
                            <div
                              key={tier.label}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/5"
                            >
                              <span className="text-slate-200 font-medium truncate">{tier.label}</span>
                              <span className="font-bold text-amber-400 shrink-0">
                                ৳{tier.price.toLocaleString('en-US')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Feature Highlights */}
                    <div className="space-y-2 mb-6">
                      {facility.features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer CTA */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    {facility.comingSoon ? (
                      <>
                        <div>
                          <span className="text-xs text-amber-300 block font-semibold">
                            Opening Soon • Stay Tuned
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium">
                            Online booking currently locked
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled
                          className="px-5 py-2.5 rounded-xl bg-slate-800/80 border border-amber-500/30 text-amber-300 text-xs sm:text-sm font-bold opacity-60 cursor-not-allowed flex items-center gap-1.5 shrink-0"
                        >
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span>Coming Soon</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <div>
                          <span className="text-xs text-slate-400 block font-medium">
                            {facility.name === 'Football Turf' ||
                            facility.name === 'Long Pitch Cricket'
                              ? `24h Slots • Peak: ৳${(facility.peakPricePerHour || 2550).toLocaleString('en-US')}/hr`
                              : facility.name === 'Short Pitch Cricket'
                              ? `24h Slots • Night: ৳${(facility.peakPricePerHour || 1350).toLocaleString('en-US')}/hr`
                              : facility.name === 'Badminton Court'
                              ? `3 Games per Set • 1 Hour • Night: ৳${(facility.peakPricePerHour || 650).toLocaleString('en-US')}/hr`
                              : `Night peak: ৳${(facility.peakPricePerHour || facility.pricePerHour).toLocaleString('en-US')}/hr`}
                          </span>
                          <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                            ● Available for instant booking
                          </span>
                        </div>

                        <button
                          onClick={() => handleSelectFacility(facility.name)}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-600/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Book Slot</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Upcoming Dining & Refreshments Showcase (Non-Bookable) */}
        <div className="mt-20">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-amber-500/30 text-amber-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>UPCOMING PROJECTS • COMING SOON</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight mb-3">
              Dining, Coffee &{' '}
              <span className="bg-gradient-to-r from-amber-400 to-emerald-400 bg-clip-text text-transparent">
                Refreshments
              </span>
            </h3>
            <p className="text-slate-400 text-sm sm:text-base">
              Expanding the Super Clasico Arena experience with post-match dining, specialty coffee, and instant hydration lounges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {UPCOMING_VENUES.map((venue, idx) => (
              <motion.div
                key={venue.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group rounded-3xl overflow-hidden glass-card border border-white/10 hover:border-amber-500/35 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative h-52 w-full overflow-hidden">
                  <Image
                    src={venue.image}
                    alt={venue.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 brightness-80 group-hover:brightness-95"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-arena-surface via-arena-surface/40 to-transparent" />

                  {/* Category Badge */}
                  <div className="absolute top-3.5 left-3.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-arena-dark/85 text-slate-200 border border-white/15 backdrop-blur-md">
                      {getUpcomingIcon(venue.iconName)}
                      <span>{venue.category}</span>
                    </span>
                  </div>

                  {/* Coming Soon Badge */}
                  <div className="absolute top-3.5 right-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 backdrop-blur-md text-[11px] font-extrabold uppercase tracking-wider text-amber-300 shadow-lg">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>Coming Soon</span>
                    </span>
                  </div>

                  <div className="absolute bottom-3.5 left-4 right-4">
                    <h4 className="text-xl font-extrabold text-white">{venue.name}</h4>
                    <p className="text-xs text-amber-300 font-medium line-clamp-1">
                      {venue.tagline}
                    </p>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-4">
                      {venue.description}
                    </p>
                    <div className="space-y-1.5 mb-5">
                      {venue.features.map((feat, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-amber-300 font-semibold">
                      Opening Soon • Stay Tuned
                    </span>
                    <button
                      type="button"
                      disabled
                      className="px-4 py-2 rounded-xl bg-slate-800/80 border border-amber-500/30 text-amber-300 text-xs font-bold opacity-60 cursor-not-allowed flex items-center gap-1.5 shrink-0"
                    >
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>Coming Soon</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

