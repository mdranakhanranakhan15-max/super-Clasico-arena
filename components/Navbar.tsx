'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Calendar,
  ShieldAlert,
  Phone,
  Menu,
  X,
  Sparkles,
  MapPin,
  MessageCircle,
} from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Facilities', href: '#facilities' },
    { label: 'Monthly Calendar', href: '#booking-section' },
    { label: 'Amenities', href: '#amenities' },
    { label: 'Contact & Location', href: '#location' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* Top Banner / Ticker */}
      <div className="bg-gradient-to-r from-emerald-900/90 via-emerald-800/90 to-teal-900/90 text-emerald-100 text-xs py-1.5 px-4 border-b border-emerald-700/30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium tracking-wide">
              ⚡ Open Daily 06:00 AM – 12:00 Midnight | 50% Advance Online Slot Booking
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-emerald-200">
            <a
              href="https://wa.me/8801700123456"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp: +880 1700-123456
            </a>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Grand Stadium Ave
            </span>
          </div>
        </div>
      </div>

      {/* Main Glassmorphic Navigation */}
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'bg-arena-dark/90 backdrop-blur-xl border-b border-white/10 shadow-2xl py-3'
            : 'bg-gradient-to-b from-arena-dark/80 to-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo & Brand Name */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-amber-400 p-0.5 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-arena-dark rounded-[10px] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-emerald-400 group-hover:text-amber-400 transition-colors" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-wider uppercase bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                Super Clasico
              </span>
              <span className="text-[10px] tracking-[0.25em] font-semibold text-amber-400 uppercase -mt-1">
                Multi-Sports Arena
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-emerald-400 hover:bg-white/5 rounded-lg transition-all"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {/* Admin Portal Button */}
            <Link
              href="/admin"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 rounded-lg transition-all"
              title="Arena Manager Dashboard"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Admin Panel</span>
            </Link>

            {/* Main CTA: Book Slot */}
            <a
              href="#booking-section"
              className="relative inline-flex items-center justify-center p-0.5 overflow-hidden rounded-xl font-medium group cursor-pointer shadow-lg shadow-emerald-500/25"
            >
              <span className="w-full h-full bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 group-hover:from-emerald-400 group-hover:to-teal-400 absolute"></span>
              <span className="relative px-5 py-2 transition-all ease-out bg-emerald-600 rounded-[10px] group-hover:bg-opacity-0 text-white text-sm font-bold flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>Book Your Slot</span>
              </span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/admin"
              className="p-2 text-slate-300 bg-slate-800/80 border border-slate-700/60 rounded-lg text-xs"
              aria-label="Admin Panel"
            >
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-arena-dark/95 backdrop-blur-2xl border-b border-white/10 px-4 pt-3 pb-6 shadow-2xl overflow-hidden"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 text-base font-medium text-slate-200 hover:text-emerald-400 hover:bg-white/5 rounded-xl transition-all"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
                <a
                  href="#booking-section"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
                >
                  <Calendar className="w-5 h-5" />
                  <span>Book Your Slot Now</span>
                </a>
                <a
                  href="https://wa.me/8801700123456"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 text-center font-medium text-sm text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 rounded-xl flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp: +880 1700-123456</span>
                </a>
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center font-medium text-sm text-slate-300 bg-slate-800/80 border border-slate-700/80 rounded-xl flex items-center justify-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <span>Arena Admin Dashboard</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
