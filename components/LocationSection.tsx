'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Clock,
  Phone,
  Navigation,
  MessageCircle,
  ExternalLink,
  Facebook,
  Instagram,
} from 'lucide-react';

const WHATSAPP_URL = 'https://wa.me/8801623630930';
const MAPS_URL = 'https://maps.app.goo.gl/BdmvhzgAiwaTHVUt8';
const FACEBOOK_URL =
  'https://www.facebook.com/people/Super-Cl%C3%A1sico-Arena/61593950249948/?mibextid=wwXIfr&rdid=zsIgAcpiNOyW1HER&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1A1u4jCoTB%2F%3Fmibextid%3DwwXIfr';
const INSTAGRAM_URL =
  'https://www.instagram.com/super_classico_arena?fqnt=bHk1dGllZWRiaGp1';
const TIKTOK_URL =
  'https://www.tiktok.com/@supar_clasico_arena?_r=1&_t=ZS-9CIb6Jiy5d0';

function TikTokIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

export default function LocationSection() {
  return (
    <section id="location" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-4">
            <span>DIRECT HOTLINE & DIRECTIONS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Arena <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Location & Contact</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            Have questions about group tournaments or slot booking? Reach out to our arena management team directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {/* Card 1: Operating Hours */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="p-8 rounded-3xl glass-card border border-white/10 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Opening Hours</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Every Day (Mon – Sun)</span>
                  <span className="font-semibold text-emerald-400">Open 24 Hours</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Public Holidays</span>
                  <span className="font-semibold text-amber-400">Open Normal Hours</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Currently Open • Floodlights active 06:00 PM onwards</span>
            </div>
          </motion.div>

          {/* Card 2: Contact & Direct Channels */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-3xl glass-card border border-white/10 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-6">
                <Phone className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Direct Contact Links</h3>
              <div className="space-y-4 text-sm">
                {/* WhatsApp */}
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs text-slate-400">WhatsApp & Phone Hotline</span>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white hover:text-emerald-400 transition-colors flex items-center gap-1"
                    >
                      <span>+880 1623-630930</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </div>
                </div>

                {/* Facebook */}
                <div className="flex items-start gap-3">
                  <Facebook className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs text-slate-400">Facebook Page</span>
                    <a
                      href={FACEBOOK_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white hover:text-blue-400 transition-colors flex items-center gap-1"
                    >
                      <span>Super Clásico Arena</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </div>
                </div>

                {/* Instagram */}
                <div className="flex items-start gap-3">
                  <Instagram className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs text-slate-400">Instagram</span>
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white hover:text-pink-400 transition-colors flex items-center gap-1"
                    >
                      <span>@super_classico_arena</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </div>
                </div>

                {/* TikTok */}
                <div className="flex items-start gap-3">
                  <TikTokIcon className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs text-slate-400">TikTok</span>
                    <a
                      href={TIKTOK_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white hover:text-cyan-300 transition-colors flex items-center gap-1"
                    >
                      <span>@supar_clasico_arena</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat Directly on WhatsApp</span>
              </a>
            </div>
          </motion.div>

          {/* Card 3: Address & Directions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="p-8 rounded-3xl glass-card border border-white/10 flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-6">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-4">Arena Address</h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">
                <strong>Super Clasico Arena</strong><br />
                Eklashpur Bazar, Begumganj, Noakhali
              </p>

              <iframe
                src="https://maps.google.com/maps?q=Super%20Classico%20Arena%2C%20Eklaspur%20Bazar%2C%20Beside%20Of%20Union%20Council%2C%20Begumganj%2C%20Noakhali&t=&z=16&ie=UTF8&iwloc=&output=embed"
                title="Super Classico Arena Location Map"
                className="w-full h-44 rounded-xl border border-white/10"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Navigation className="w-4 h-4 text-emerald-400" />
                <span>Get Directions on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
