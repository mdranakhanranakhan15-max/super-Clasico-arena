'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Sun,
  ShowerHead,
  Coffee,
  ShieldAlert,
  Car,
  Wifi,
  Tv,
  HeartPulse,
} from 'lucide-react';

export default function AmenitiesSection() {
  const amenities = [
    {
      icon: Sun,
      title: 'Night LED Floodlights',
      desc: 'High-lux broadcast standard floodlights for unmatched visibility during night matches.',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      icon: ShowerHead,
      title: 'AC Changing Rooms & Showers',
      desc: 'Spotless modern locker rooms with hot showers, mirrors, and secure keyless lockers.',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      icon: Coffee,
      title: 'Rooftop Dining, Cafe & Juice Bar',
      desc: 'Upcoming rooftop restaurant, specialty sports cafe, and fresh cold-pressed juice bar for post-match recovery.',
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      badge: 'Coming Soon',
    },
    {
      icon: ShieldAlert,
      title: 'Pro Equipment Rental',
      desc: 'FIFA match balls, Yonex badminton rackets, cricket gear, bibs, and swimming goggles.',
      color: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
    },
    {
      icon: Car,
      title: 'Spacious Free Parking',
      desc: 'Monitored 24/7 CCTV parking facility with space for over 100+ cars and two-wheelers.',
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    },
    {
      icon: Tv,
      title: 'Spectator Lounge & Live Scores',
      desc: 'Comfortable air-conditioned lounge with large HD screens and digital score displays.',
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    },
    {
      icon: HeartPulse,
      title: 'First Aid & Physio Kit',
      desc: 'Fully equipped first-responder sports trauma kit and certified staff on-duty.',
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    },
    {
      icon: Wifi,
      title: 'Ultra-Fast Arena Wi-Fi',
      desc: 'Complimentary high-speed fiber internet for live streaming and match recording.',
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
  ];

  return (
    <section id="amenities" className="py-20 relative bg-arena-surface/40 border-y border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-amber-500/30 text-amber-400 text-xs font-semibold mb-4">
            <span>PREMIUM ARENA PERKS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            All-Inclusive <span className="bg-gradient-to-r from-amber-400 to-emerald-400 bg-clip-text text-transparent">Amenities</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            Everything you and your teammates need for the ultimate matchday experience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {amenities.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="p-6 rounded-2xl glass-card border border-white/5 hover:border-white/20 hover:scale-[1.02] transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${item.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  {'badge' in item && item.badge && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      {item.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

