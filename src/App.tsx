/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useState } from 'react';
import { AboutAndMissionSection } from './components/AboutAndMissionSection';
import { ActivitiesSection } from './components/ActivitiesSection';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactAndFooterSection } from './components/ContactAndFooterSection';
import { DonationSection } from './components/DonationSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { MembersAndCommitteeSection } from './components/MembersAndCommitteeSection';
import { MonthlyFundSection } from './components/MonthlyFundSection';
import { Navbar } from './components/Navbar';
import { NoticeBoardSection } from './components/NoticeBoardSection';
import { FirebaseProvider, useFirebase } from './contexts/FirebaseContext';

const FoundationShell: React.FC = () => {
  const [view, setView] = useState<'home' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'home'
  );

  const {
    settings,
    members,
    committee,
    monthlyFunds,
    activities,
    notices,
    gallery,
    loadingPublic,
  } = useFirebase();

  const scrollToSection = useCallback((sectionId: string) => {
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  }, []);

  const handleNavigate = useCallback(
    (targetView: 'home' | 'admin', sectionId?: string) => {
      setView(targetView);
      if (targetView === 'admin') {
        window.history.replaceState(null, '', '#admin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.history.replaceState(null, '', sectionId ? `#${sectionId}` : '#');
        if (sectionId) {
          scrollToSection(sectionId);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    },
    [scrollToSection]
  );

  if (view === 'admin') {
    return <AdminDashboard onBackToSite={() => handleNavigate('home', 'hero')} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#E8F0E9] text-[#252B27]">
      <Navbar settings={settings} currentView={view} onNavigate={handleNavigate} />

      <main className="flex-1">
        {loadingPublic && (
          <div className="bg-[#F0F5EF] border-b border-[#D9E4DA] py-2 px-4 text-center text-xs text-[#075B3D]">
            তথ্য হালনাগাদ হচ্ছে...
          </div>
        )}
        <HeroSection settings={settings} onScrollTo={(id) => handleNavigate('home', id)} />
        <AboutAndMissionSection settings={settings} />
        <ActivitiesSection activities={activities} />
        <MembersAndCommitteeSection committee={committee} members={members} />
        <MonthlyFundSection monthlyFunds={monthlyFunds} />
        <DonationSection settings={settings} />
        <NoticeBoardSection notices={notices} />
        <GallerySection gallery={gallery} />
        <ContactAndFooterSection
          settings={settings}
          onOpenAdmin={() => handleNavigate('admin')}
          onScrollTo={(id) => handleNavigate('home', id)}
        />
      </main>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <FoundationShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
