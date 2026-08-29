import React from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import FacilitiesSection from '@/components/FacilitiesSection';
import AmenitiesSection from '@/components/AmenitiesSection';
import BookingSection from '@/components/BookingSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import LocationSection from '@/components/LocationSection';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col bg-arena-dark text-slate-100 relative">
      {/* Sticky Top Navbar */}
      <Navbar />

      {/* Hero Section with Framer Motion animations */}
      <HeroSection />

      {/* Facilities Section with modern cards for 4 sports */}
      <FacilitiesSection />

      {/* Amenities Section */}
      <AmenitiesSection />

      {/* Interactive Booking Section with instant form & live calculation */}
      <BookingSection />

      {/* Player Testimonials Section */}
      <TestimonialsSection />

      {/* Arena Location & Contact Section */}
      <LocationSection />

      {/* Footer */}
      <Footer />
    </main>
  );
}

