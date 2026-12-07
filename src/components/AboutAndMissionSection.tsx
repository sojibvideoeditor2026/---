import React from 'react';
import { BookOpen, HeartHandshake, Users } from 'lucide-react';
import { WebsiteSettings } from '../types/foundation';

interface AboutAndMissionSectionProps {
  settings: WebsiteSettings;
}

const MISSION_CARDS = [
  {
    number: '০১',
    title: 'মানবসেবা',
    description: 'অসহায় ও সুবিধাবঞ্চিত মানুষের পাশে দাঁড়ানো।',
    icon: HeartHandshake,
  },
  {
    number: '০২',
    title: 'শিক্ষা সহায়তা',
    description: 'অসচ্ছল ও মেধাবী শিক্ষার্থীদের সহযোগিতা করা।',
    icon: BookOpen,
  },
  {
    number: '০৩',
    title: 'সমাজকল্যাণ',
    description: 'সমাজের উন্নয়নে মানবিক ও কল্যাণমূলক কার্যক্রম পরিচালনা করা।',
    icon: Users,
  },
];

export const AboutAndMissionSection: React.FC<AboutAndMissionSectionProps> = ({ settings }) => {
  const paragraphs = settings.aboutText.split('\n\n').filter(Boolean);

  return (
    <>
      {/* About Foundation */}
      <section id="about" className="py-16 lg:py-24 bg-[#E8F0E9] border-b border-[#D9E4DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold tracking-wider text-[#075B3D]">
                সংগঠন পরিচিতি · {settings.orgNameEn}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#075B3D] leading-tight">
                আমাদের সম্পর্কে
              </h2>
              <div className="pt-4 border-t border-[#D9E4DA] space-y-3 text-sm text-[#252B27]">
                <div className="flex justify-between gap-4 py-1.5 border-b border-[#D9E4DA]">
                  <span className="font-medium text-[#747D76]">প্রতিষ্ঠাকাল</span>
                  <span className="font-semibold text-[#075B3D]">{settings.establishedDate}</span>
                </div>
                <div className="flex justify-between gap-4 py-1.5 border-b border-[#D9E4DA]">
                  <span className="font-medium text-[#747D76]">ধরন</span>
                  <span className="font-semibold text-[#252B27]">অলাভজনক ও স্বেচ্ছাসেবী সংগঠন</span>
                </div>
                <div className="flex justify-between gap-4 py-1.5 border-b border-[#D9E4DA]">
                  <span className="font-medium text-[#747D76]">মূল আদর্শ</span>
                  <span className="font-semibold text-[#252B27]">ঐক্য, সহযোগিতা ও মানবিকতা</span>
                </div>
                <div className="flex justify-between gap-4 py-1.5">
                  <span className="font-medium text-[#747D76]">কার্যালয়</span>
                  <span className="font-semibold text-[#252B27] text-right">{settings.addressBn}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-xl shadow-xs p-6 sm:p-10 space-y-5 transition-colors duration-200">
              {paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={`leading-[1.85] ${
                    idx === 0 ? 'text-lg sm:text-xl font-semibold text-[#075B3D]' : 'text-base text-[#252B27]'
                  }`}
                >
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section id="mission" className="py-16 lg:py-20 bg-[#E8F0E9] border-b border-[#D9E4DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-2">
              আমাদের লক্ষ্য ও উদ্দেশ্য
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#075B3D]">
              {settings.tagline}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MISSION_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.title}
                  className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] hover:border-[#075B3D]/35 rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all duration-200 flex flex-col"
                >
                  <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-lg bg-[#E8F0E9] border border-[#D9E4DA] flex items-center justify-center text-[#075B3D]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-mono font-semibold text-[#D4AF37]">
                        {card.number}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-[#252B27] mb-2">{card.title}</h3>
                      <p className="text-sm sm:text-base text-[#747D76] leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
