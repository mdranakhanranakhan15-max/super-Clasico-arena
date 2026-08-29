'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  Navigation,
  MessageCircle,
  ExternalLink,
  Facebook,
} from 'lucide-react';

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
                  <span className="text-slate-400">Monday – Friday</span>
                  <span className="font-semibold text-white">06:00 AM – 12:00 AM</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Saturday & Sunday</span>
                  <span className="font-semibold text-emerald-400">06:00 AM – 01:00 AM</span>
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
                    <span className="block text-xs text-slate-400">WhatsApp Instant Support</span>
                    <a
                      href="https://wa.me/8801700123456"
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-white hover:text-emerald-400 transition-colors flex items-center gap-1"
                    >
                      <span>+880 1700-123456</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </div>
                </div>

                {/* Gmail */}
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs text-slate-400">Official Gmail Helpdesk</span>
                    <a
                      href="mailto:contact.superclasico@gmail.com"
                      className="font-bold text-white hover:text-rose-400 transition-colors break-all"
                    >
                      contact.superclasico@gmail.com
                    </a>
                  </div>
                </div>

                {/* Facebook */}
                <div className="flex items-start gap-3">
                  <Facebook className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs text-slate-400">Facebook Page</span>
                    <a
                      href="https://facebook.com/superclasicoarena"
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-white hover:text-blue-400 transition-colors flex items-center gap-1"
                    >
                      <span>facebook.com/superclasicoarena</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <a
                href="https://wa.me/8801700123456"
                target="_blank"
                rel="noreferrer"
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
                <strong>Super Clasico Sports Complex</strong><br />
                Plot 42, Grand Stadium Avenue, Sector 8<br />
                Sports City, Metro Central
              </p>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 text-xs text-slate-300 space-y-1">
                <p>🚗 <strong>Parking:</strong> Gate 2 (Free 100+ vehicles)</p>
                <p>🚇 <strong>Metro:</strong> Sports City Metro (Exit 3, 200m)</p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10">
              <a
                href="https://maps.google.com"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Navigation className="w-4 h-4 text-emerald-400" />
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
