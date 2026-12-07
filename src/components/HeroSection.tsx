import React, { useState } from 'react';
import { ArrowRight, HeartHandshake } from 'lucide-react';
import { WebsiteSettings } from '../types/foundation';

interface HeroSectionProps {
  settings: WebsiteSettings;
  onScrollTo: (sectionId: string) => void;
}

const HERO_IMAGE_URL = '/src/assets/images/hero_male_volunteers_bangladesh_1796638241273.jpg';

export const HeroSection: React.FC<HeroSectionProps> = ({ settings, onScrollTo }) => {
  const [heroError, setHeroError] = useState(false);

  return (
    <section id="hero" className="relative bg-[#075B3D] text-white overflow-hidden">
      <div className="relative min-h-[540px] lg:min-h-[600px] flex items-center">
        {/* Background Image with Measured Contrast Scrim */}
        {!heroError ? (
          <img
            src={HERO_IMAGE_URL}
            alt="আল-মুবাশশির ফাউন্ডেশনের স্বেচ্ছাসেবকদের মানবিক শীতবস্ত্র বিতরণ কার্যক্রম"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="absolute inset-0 w-full h-full object-cover object-[center_30%]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#075B3D] via-[#0d6f43] to-[#13834D]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#043620]/95 via-[#075B3D]/82 to-[#043620]/50"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 w-full">
          <div className="max-w-2xl space-y-6">
            {/* Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#D4AF37] tracking-wide">
              <span>প্রতিষ্ঠিত: {settings.establishedDate}</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="text-white/90">{settings.tagline}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.18] tracking-tight text-white">
              {settings.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
              {settings.heroSubtitle}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onScrollTo('about')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#D4AF37] hover:bg-[#c49f2c] text-[#1a221a] font-bold text-sm sm:text-base rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>আমাদের সম্পর্কে জানুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onScrollTo('donation')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/12 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm sm:text-base rounded-lg backdrop-blur-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <HeartHandshake className="w-4 h-4 text-[#D4AF37]" />
                <span>মানবতার সেবায় অংশ নিন</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Operational Summary Ribbon */}
      <div className="bg-[#054529] border-t border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 text-sm">
          <div className="flex items-center justify-between md:justify-start md:gap-3 border-b md:border-b-0 md:border-r border-white/15 pb-3 md:pb-0 md:pr-6">
            <span className="text-[#D4AF37] font-semibold">সংগঠন</span>
            <span className="text-white/90">{settings.orgNameEn}</span>
          </div>
          <div className="flex items-center justify-between md:justify-start md:gap-3 border-b md:border-b-0 md:border-r border-white/15 pb-3 md:pb-0 md:pr-6">
            <span className="text-[#D4AF37] font-semibold">মূলনীতি</span>
            <span className="text-white/90">ঐক্য, সহযোগিতা ও মানবিকতা</span>
          </div>
          <div className="flex items-center justify-between md:justify-start md:gap-3">
            <span className="text-[#D4AF37] font-semibold">অবস্থান</span>
            <span className="text-white/90 truncate">{settings.addressBn}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
