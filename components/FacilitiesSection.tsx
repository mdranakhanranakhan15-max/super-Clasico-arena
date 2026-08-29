'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Flame,
  Trophy,
  Zap,
  Waves,
  CheckCircle2,
  Users,
  Maximize2,
  SunMedium,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { FACILITIES } from '@/lib/data';
import { Facility, SportType } from '@/lib/types';
import { useBookings } from '@/context/BookingContext';

export default function FacilitiesSection() {
  const { setSelectedSportForBooking } = useBookings();

  const getIcon = (name: string) => {
    switch (name) {
      case 'Flame':
        return <Flame className="w-5 h-5" />;
      case 'Trophy':
        return <Trophy className="w-5 h-5" />;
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
      case 'Cricket Pitch':
        return 'from-amber-600 to-yellow-600 text-amber-100 border-amber-500/30';
      case 'Badminton Court':
        return 'from-cyan-600 to-blue-600 text-cyan-100 border-cyan-500/30';
      case 'Swimming Pool':
        return 'from-sky-600 to-indigo-600 text-sky-100 border-sky-500/30';
    }
  };

  const handleSelectFacility = (sport: SportType) => {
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
                  <div className="absolute top-4 left-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r ${getBadgeColor(
                        facility.name
                      )} border backdrop-blur-md shadow-md`}
                    >
                      {getIcon(facility.iconName)}
                      <span>{facility.name}</span>
                    </span>
                  </div>

                  {/* Price Badge */}
                  <div className="absolute top-4 right-4">
                    <div className="px-3 py-1.5 rounded-xl bg-arena-dark/90 border border-white/20 backdrop-blur-md text-right shadow-lg">
                      <span className="text-lg font-black text-amber-400">${facility.pricePerHour}</span>
                      <span className="text-[10px] text-slate-300 ml-1">/ hour</span>
                    </div>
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
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 block font-medium">Night peak: ${facility.peakPricePerHour}/hr</span>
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
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

