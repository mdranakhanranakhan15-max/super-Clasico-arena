'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Star, Quote, ShieldCheck } from 'lucide-react';

export default function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Capt. Ryan Reynolds',
      role: 'Sunday League Football Captain',
      comment: 'The FIFA turf quality at Super Clasico is by far the best in the city. The shock pad under the turf prevents knee pain, and the night floodlights feel like playing in a real stadium!',
      rating: 5,
      sport: 'Football Turf',
    },
    {
      name: 'Pooja Venkatesh',
      role: 'Corporate Cricket Tournament Organizer',
      comment: 'We hosted our 16-team box cricket tournament here. The automated bowling machine, true bounce pitch, and AC player lounge made the tournament a massive success.',
      rating: 5,
      sport: 'Cricket Pitch',
    },
    {
      name: 'David Chen',
      role: 'State Badminton Player & Coach',
      comment: 'Super crisp wooden-sprung synthetic courts and zero glare from the overhead LEDs. The shuttlecock tracking is phenomenal. Booking online takes 10 seconds.',
      rating: 5,
      sport: 'Badminton Court',
    },
  ];

  return (
    <section className="py-20 relative bg-arena-dark/70 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-amber-500/30 text-amber-400 text-xs font-semibold mb-4">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>PLAYER EXPERIENCES</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Loved By Over <span className="bg-gradient-to-r from-amber-400 to-emerald-400 bg-clip-text text-transparent">50,000+ Athletes</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            See what club players, tournament champions, and weekend warriors say about Super Clasico Arena.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, index) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="p-8 rounded-3xl glass-card border border-white/5 flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300 relative group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex text-amber-400">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                    {t.sport}
                  </span>
                </div>

                <Quote className="w-8 h-8 text-slate-600 mb-2 group-hover:text-emerald-500/40 transition-colors" />

                <p className="text-slate-300 text-sm leading-relaxed mb-6 italic">
                  "{t.comment}"
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-amber-400 flex items-center justify-center font-bold text-white text-sm">
                  {t.name[0]}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>{t.name}</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 inline" />
                  </h4>
                  <span className="text-xs text-slate-400">{t.role}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

