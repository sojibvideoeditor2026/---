import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { OFFICIAL_ASSETS } from '../data/initialFoundationData';
import { WebsiteSettings } from '../types/foundation';

interface NavbarProps {
  settings: WebsiteSettings;
  currentView: 'home' | 'admin';
  onNavigate: (view: 'home' | 'admin', sectionId?: string) => void;
}

const NAV_LINKS = [
  { label: 'হোম', id: 'hero' },
  { label: 'আমাদের সম্পর্কে', id: 'about' },
  { label: 'সদস্যবৃন্দ', id: 'members' },
  { label: 'কার্যক্রম', id: 'activities' },
  { label: 'ফান্ড ও অনুদান', id: 'monthly-fund' },
  { label: 'নোটিশ', id: 'notices' },
  { label: 'যোগাযোগ', id: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ settings, currentView, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const isLegacyDefaultLogo =
    !settings.logoUrl || settings.logoUrl.includes('foundation_emblem_logo_');
  const logoSrc = !logoError && !isLegacyDefaultLogo ? settings.logoUrl! : OFFICIAL_ASSETS.logo;

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigate('home', sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F0F5EF]/95 backdrop-blur-md border-b border-[#D9E4DA] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Lockup */}
        <button
          type="button"
          onClick={() => handleLinkClick('hero')}
          className="flex items-center gap-3 text-left shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075B3D] rounded-md"
        >
          <div className="w-11 h-11 rounded-lg bg-white border border-[#D9E4DA] flex items-center justify-center overflow-hidden shrink-0">
            {!logoError ? (
              <img
                src={logoSrc}
                alt={settings.orgNameBn}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain p-0.5"
              />
            ) : (
              <span className="text-sm font-bold text-[#075B3D]">আম</span>
            )}
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-[#075B3D] whitespace-nowrap shrink-0">
            {settings.orgNameBn}
          </span>
        </button>

        {/* Zone 2: Primary Nav Links */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden xl:flex items-center gap-5 text-sm font-medium text-[#252B27]/85"
        >
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className="py-1 border-b-2 border-transparent hover:border-[#075B3D] hover:text-[#075B3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('admin');
            }}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'admin'
                ? 'border-[#D4AF37] text-[#075B3D] font-semibold'
                : 'border-transparent hover:border-[#075B3D] hover:text-[#075B3D]'
            }`}
          >
            অ্যাডমিন
          </button>
        </nav>

        {/* Zone 3: Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('donation')}
            className="px-4 py-2 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075B3D] focus-visible:ring-offset-2"
          >
            অনুদান দিন
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileOpen}
            className="xl:hidden p-2 rounded-lg border border-[#D9E4DA] text-[#075B3D] hover:bg-[#E2EDE3] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#D9E4DA] bg-[#F0F5EF] px-4 py-4 space-y-1 shadow-lg">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#252B27] hover:bg-[#E2EDE3] hover:text-[#075B3D] transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 mt-2 border-t border-[#D9E4DA]">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('admin');
              }}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#075B3D] bg-[#E8F0E9] hover:bg-[#E2EDE3] transition-colors cursor-pointer"
            >
              অ্যাডমিন ড্যাশবোর্ড
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
