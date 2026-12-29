'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  MapPin,
  MessageCircle,
  ArrowUp,
  Facebook,
  Instagram,
  Clock,
  ExternalLink,
} from 'lucide-react';

const WHATSAPP_URL = 'https://wa.me/8801623630930';
const MAPS_URL = 'https://maps.app.goo.gl/BdmvhzgAiwaTHVUt8';
const FACEBOOK_URL =
  'https://www.facebook.com/people/Super-Cl%C3%A1sico-Arena/61593950249948/?mibextid=wwXIfr&rdid=zsIgAcpiNOyW1HER&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1A1u4jCoTB%2F%3Fmibextid%3DwwXIfr';
const INSTAGRAM_URL =
  'https://www.instagram.com/super_classico_arena?fqnt=bHk1dGllZWRiaGp1';
const TIKTOK_URL =
  'https://www.tiktok.com/@supar_clasico_arena?_r=1&_t=ZS-9CIb6Jiy5d0';

function TikTokIcon({ className = 'w-4 h-4' }: { className?: string }) {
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

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const contactItems = [
    {
      id: 'whatsapp',
      name: 'WhatsApp Hotline',
      value: '+880 1623-630930',
      subtext: 'Instant 24/7 Chat & Booking Assistance',
      href: WHATSAPP_URL,
      icon: MessageCircle,
      color: 'hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400',
      badge: 'Fast Response',
    },
    {
      id: 'location',
      name: 'Arena Location',
      value: 'Eklashpur Bazar, Begumganj, Noakhali',
      subtext: 'Get Directions on Google Maps',
      href: MAPS_URL,
      icon: MapPin,
      color: 'hover:text-cyan-400 hover:border-cyan-500/50 hover:bg-cyan-500/10 text-cyan-400',
      badge: 'Google Maps',
    },
    {
      id: 'facebook',
      name: 'Official Facebook Page',
      value: 'Super Clásico Arena',
      subtext: 'Match Highlights, Photos & Tournaments',
      href: FACEBOOK_URL,
      icon: Facebook,
      color: 'hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/10 text-blue-400',
      badge: 'Follow Us',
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
                  target="_blank"
                  rel="noopener noreferrer"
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
            <Link href="/" className="flex items-center gap-4 group">
              <img
                src="/logo1.png"
                alt="Super Clasico Arena"
                className="h-20 sm:h-24 w-auto object-contain shrink-0"
              />
              <div className="flex flex-col shrink-0">
                <span className="text-xl font-black tracking-wider uppercase whitespace-nowrap bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                  Super Clasico Arena
                </span>
                <span className="text-[10px] tracking-[0.25em] font-semibold text-amber-400 uppercase whitespace-nowrap -mt-1">
                  Multi-Sports Arena
                </span>
              </div>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Super Clasico Arena is the premier destination for athletes, sports tournaments, and casual weekend games. FIFA standard turf, pro box cricket pitch, BWF badminton courts, and heated swimming pool with 100% night floodlights.
            </p>

            {/* Social Links Row (Facebook, Instagram, TikTok) */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-300 hover:text-blue-400 hover:border-blue-500/40 hover:scale-110 transition-all"
                aria-label="Facebook Page"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-300 hover:text-pink-400 hover:border-pink-500/40 hover:scale-110 transition-all"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-300 hover:text-cyan-300 hover:border-cyan-400/40 hover:scale-110 transition-all"
                aria-label="TikTok"
              >
                <TikTokIcon className="w-4 h-4" />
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
                <a href="/#facilities" className="hover:text-emerald-400 transition-colors">
                  Long Pitch Cricket (Main Turf)
                </a>
              </li>
              <li>
                <a href="/#facilities" className="hover:text-emerald-400 transition-colors">
                  Short Pitch Cricket (Court Turf)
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
                <Link href="/#booking-section" className="hover:text-emerald-400 transition-colors">
                  Interactive Month Calendar
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-emerald-400 transition-colors">
                  Track Booking Status
                </Link>
              </li>
              <li>
                <Link href="/#facilities" className="hover:text-emerald-400 transition-colors">
                  Hourly Pricing & Rates
                </Link>
              </li>
              <li>
                <Link href="/#amenities" className="hover:text-emerald-400 transition-colors">
                  Arena Amenities & Perks
                </Link>
              </li>
              <li>
                <Link href="/#location" className="hover:text-emerald-400 transition-colors">
                  Location & Driving Map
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
                  Open 24 Hours Daily (Floodlights after 06:00 PM)
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs leading-relaxed hover:text-emerald-400 transition-colors"
                >
                  Eklashpur Bazar, Begumganj, Noakhali
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs hover:text-emerald-400 transition-colors font-medium"
                >
                  WhatsApp: +880 1623-630930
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
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 text-center md:text-left">
          <div className="flex items-center gap-1">
            <span>© {new Date().getFullYear()} Super Clasico Arena. All rights reserved.</span>
          </div>

          <div className="text-slate-400 tracking-wide">
            Developed by{' '}
            <span className="text-emerald-400 font-medium">CongoLine Solution</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={scrollToTop}
              className="p-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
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
