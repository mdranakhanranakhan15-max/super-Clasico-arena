'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Calendar,
  Flame,
  Trophy,
  Zap,
  Waves,
  Star,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Play,
} from 'lucide-react';

export default function HeroSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const sportsPills = [
    { name: 'Football Turf', icon: Flame, color: 'from-emerald-500 to-teal-500', border: 'border-emerald-500/40' },
    { name: 'Cricket Pitch', icon: Trophy, color: 'from-amber-500 to-yellow-500', border: 'border-amber-500/40' },
    { name: 'Badminton Court', icon: Zap, color: 'from-cyan-500 to-blue-500', border: 'border-cyan-500/40' },
    { name: 'Swimming Pool', icon: Waves, color: 'from-sky-500 to-indigo-500', border: 'border-sky-500/40' },
  ];

  return (
    <section className="relative min-h-[96vh] pt-32 pb-20 flex flex-col justify-center overflow-hidden">
      {/* High-Resolution Stadium Background with Dynamic Lighting Overlays */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=2400&q=85"
          alt="Super Clasico Arena Floodlit Sports Stadium"
          fill
          priority
          className="object-cover object-center scale-105 animate-pulse-slow brightness-50 contrast-125"
          sizes="100vw"
        />

        {/* Stadium Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-arena-dark via-arena-dark/70 to-arena-dark/40" />
        <div className="absolute inset-0 bg-radial-gradient(circle at 50% 30%, transparent 20%, #080c14 90%)" />
        
        {/* Neon Turf & Gold Atmosphere Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-500/20 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-[450px] h-[450px] bg-teal-500/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/2 right-10 w-[500px] h-[500px] bg-amber-500/15 rounded-full blur-[150px] pointer-events-none" />

        {/* Pitch Tactical Line Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center max-w-4xl mx-auto flex flex-col items-center"
        >
          {/* Top Live Status Pill */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-emerald-400/40 text-emerald-300 text-xs sm:text-sm font-semibold mb-6 shadow-xl shadow-emerald-500/20 backdrop-blur-xl"
          >
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
            </span>
            <span className="tracking-wide">🔥 Premier Multi-Sports Complex • 50% Advance Online Booking</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </motion.div>

          {/* Animated Main Title */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-white leading-[1.05] mb-6 uppercase"
          >
            <span className="block drop-shadow-2xl text-slate-100">Super Clasico</span>
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent drop-shadow-lg">
              Arena
            </span>
          </motion.h1>

          {/* Catchy Sports Tagline */}
          <motion.p
            variants={itemVariants}
            className="text-lg sm:text-xl md:text-2xl text-slate-200 font-medium mb-8 max-w-3xl leading-relaxed drop-shadow-md"
          >
            Your Ultimate Sports Destination. Book FIFA-standard football turf, pro box cricket pitch, BWF badminton courts, and heated Olympic swimming pool with 100% night floodlights.
          </motion.p>

          {/* Quick Sport Pills */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-3xl mb-10"
          >
            {sportsPills.map((sport) => {
              const Icon = sport.icon;
              return (
                <a
                  key={sport.name}
                  href="#facilities"
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl glass-card border ${sport.border} text-slate-200 hover:text-white hover:scale-105 hover:bg-white/15 transition-all duration-200 text-xs sm:text-sm font-bold group shadow-lg`}
                >
                  <div className={`p-1.5 rounded-xl bg-gradient-to-br ${sport.color} text-white`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{sport.name}</span>
                </a>
              );
            })}
          </motion.div>

          {/* Glowing CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mb-14"
          >
            <a
              href="#booking-section"
              className="w-full sm:w-auto px-9 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-base sm:text-lg shadow-2xl shadow-emerald-500/40 hover:shadow-emerald-500/60 hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group cursor-pointer border border-emerald-400/30"
            >
              <Calendar className="w-5 h-5 text-emerald-100 group-hover:rotate-12 transition-transform" />
              <span>Book Your Slot Now</span>
              <ChevronRight className="w-5 h-5 text-emerald-200 group-hover:translate-x-1 transition-transform" />
            </a>

            <a
              href="#facilities"
              className="w-full sm:w-auto px-7 py-4 rounded-2xl glass-panel border border-white/20 hover:border-emerald-400/60 text-slate-100 hover:text-white font-bold text-base hover:bg-white/10 hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <span>Explore Facilities & Rates</span>
            </a>
          </motion.div>

          {/* Live Arena Stats Counter */}
          <motion.div
            variants={itemVariants}
            className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 pt-8 border-t border-white/15"
          >
            <div className="flex flex-col items-center p-4 rounded-2xl glass-card border border-white/10 shadow-lg">
              <span className="text-2xl sm:text-3xl font-black text-emerald-400">4+</span>
              <span className="text-[11px] text-slate-300 uppercase tracking-wider font-bold mt-1">
                Multi-Sport Arenas
              </span>
            </div>

            <div className="flex flex-col items-center p-4 rounded-2xl glass-card border border-white/10 shadow-lg">
              <span className="text-2xl sm:text-3xl font-black text-amber-400">50K+</span>
              <span className="text-[11px] text-slate-300 uppercase tracking-wider font-bold mt-1">
                Matches Played
              </span>
            </div>

            <div className="flex flex-col items-center p-4 rounded-2xl glass-card border border-white/10 shadow-lg">
              <div className="flex items-center gap-1">
                <span className="text-2xl sm:text-3xl font-black text-teal-300">4.9</span>
                <Star className="w-4 h-4 fill-amber-400 text-amber-400 inline" />
              </div>
              <span className="text-[11px] text-slate-300 uppercase tracking-wider font-bold mt-1">
                1,200+ Reviews
              </span>
            </div>

            <div className="flex flex-col items-center p-4 rounded-2xl glass-card border border-white/10 shadow-lg">
              <span className="text-2xl sm:text-3xl font-black text-sky-400">100%</span>
              <span className="text-[11px] text-slate-300 uppercase tracking-wider font-bold mt-1">
                Night Floodlights
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
