'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Trophy,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ArrowUp,
  Facebook,
  Instagram,
  Youtube,
  ShieldAlert,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const contactItems = [
    {
      id: 'whatsapp',
      name: 'WhatsApp Hotline',
      value: '+880 1700-123456',
      subtext: 'Instant 24/7 Chat & Booking Assistance',
      href: 'https://wa.me/8801700123456',
      icon: MessageCircle,
      color: 'hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400',
      badge: 'Fast Response',
    },
    {
      id: 'gmail',
      name: 'Official Gmail Support',
      value: 'contact.superclasico@gmail.com',
      subtext: 'Tournament Inquiries & Partnerships',
      href: 'mailto:contact.superclasico@gmail.com',
      icon: Mail,
      color: 'hover:text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10 text-rose-400',
      badge: 'Official Email',
    },
    {
      id: 'facebook',
      name: 'Official Facebook Page',
      value: 'facebook.com/superclasicoarena',
      subtext: 'Match Highlights, Photos & Tournaments',
      href: 'https://facebook.com/superclasicoarena',
      icon: Facebook,
      color: 'hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/10 text-blue-400',
      badge: '50k+ Followers',
      external: true,
    },
  ];

  return (
    <footer className="bg-arena-dark border-t border-white/10 relative overflow-hidden">
      {/* Background Neon Atmospheric Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[900px] h-[350px] bg-emerald-600/10 rounded-full blur-[160px] pointer-events-none" />

      {/* Top Interactive Contact Strip */}
      <div className="border-b border-white/10 bg-arena-surface/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {contactItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  className={`group p-4 rounded-2xl glass-card border border-white/10 ${item.color} transition-all duration-300 flex items-center justify-between hover:scale-[1.02] hover:shadow-xl`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white uppercase tracking-wider block truncate">
                          {item.name}
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white/10 text-slate-300">
                          {item.badge}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-slate-200 block truncate group-hover:text-white transition-colors">
                        {item.value}
                      </span>
                      <span className="text-[11px] text-slate-400 block truncate">
                        {item.subtext}
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-white shrink-0 ml-2 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-amber-400 p-0.5 shadow-lg shadow-emerald-500/20">
                <div className="w-full h-full bg-arena-dark rounded-[10px] flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-wider uppercase bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                  Super Clasico
                </span>
                <span className="text-[10px] tracking-[0.25em] font-semibold text-amber-400 uppercase -mt-1">
                  Multi-Sports Arena
                </span>
              </div>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              The premier destination for athletes, sports tournaments, and casual weekend games. FIFA standard turf, pro box cricket pitch, BWF badminton courts, and heated swimming pool with 100% night floodlights.
            </p>

            {/* Social Links Row */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://facebook.com/superclasicoarena"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-300 hover:text-blue-400 hover:border-blue-500/40 hover:scale-110 transition-all"
                aria-label="Facebook Page"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://wa.me/8801700123456"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-300 hover:text-emerald-400 hover:border-emerald-500/40 hover:scale-110 transition-all"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="mailto:contact.superclasico@gmail.com"
                className="w-10 h-10 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-300 hover:text-rose-400 hover:border-rose-500/40 hover:scale-110 transition-all"
                aria-label="Gmail"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-300 hover:text-pink-400 hover:border-pink-500/40 hover:scale-110 transition-all"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-300 hover:text-red-400 hover:border-red-500/40 hover:scale-110 transition-all"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Facilities */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Arena Facilities
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a href="#facilities" className="hover:text-emerald-400 transition-colors">
                  Football Turf (5v5 / 7v7)
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-emerald-400 transition-colors">
                  Box Cricket Pitch & Nets
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-emerald-400 transition-colors">
                  BWF Badminton Courts
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-emerald-400 transition-colors">
                  Heated Swimming Pool (25m)
                </a>
              </li>
              <li>
                <a href="#amenities" className="hover:text-emerald-400 transition-colors">
                  AC Locker Rooms & Cafe
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a href="#booking-section" className="hover:text-emerald-400 transition-colors">
                  Interactive Month Calendar
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-emerald-400 transition-colors">
                  Hourly Pricing & Rates
                </a>
              </li>
              <li>
                <a href="#amenities" className="hover:text-emerald-400 transition-colors">
                  Arena Amenities & Perks
                </a>
              </li>
              <li>
                <a href="#location" className="hover:text-emerald-400 transition-colors">
                  Location & Driving Map
                </a>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-semibold"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Admin Manager Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Support & Operating Hours */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              Hours & Contact
            </h4>
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">
                  Open Daily: 06:00 AM – 12:00 Midnight (Floodlights after 06:00 PM)
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-xs leading-relaxed">
                  Grand Stadium Avenue, Sports Zone Sector 8
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href="https://wa.me/8801700123456" target="_blank" rel="noreferrer" className="text-xs hover:text-emerald-400 transition-colors font-medium">
                  WhatsApp: +880 1700-123456
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-rose-400 shrink-0" />
                <a href="mailto:contact.superclasico@gmail.com" className="text-xs hover:text-rose-400 transition-colors font-medium truncate">
                  contact.superclasico@gmail.com
                </a>
              </div>
            </div>

            <div className="pt-2">
              <a
                href="#booking-section"
                className="inline-flex items-center justify-center w-full px-4 py-2.5 text-xs font-black text-emerald-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 rounded-xl transition-all shadow-lg shadow-emerald-400/20"
              >
                ⚡ 50% Advance Online Booking
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <span>© {new Date().getFullYear()} Super Clasico Arena. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-slate-500">Built for Champions & Athletes</span>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              title="Back to Top"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
