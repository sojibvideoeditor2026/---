import React, { useState } from 'react';
import { ArrowUpRight, MapPin, X } from 'lucide-react';
import { Activity } from '../types/foundation';

interface ActivitiesSectionProps {
  activities: Activity[];
}

const ActivityIllustration: React.FC<{ variant: string; title: string }> = ({ variant, title }) => {
  const renderSymbol = () => {
    switch (variant) {
      case 'svg:cleanliness':
        return (
          <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#075B3D]" fill="none">
            <circle cx="60" cy="45" r="32" className="fill-[#075B3D]/10 stroke-[#075B3D]" strokeWidth="1.5" />
            <path d="M44 58c8-10 24-10 32 0" className="stroke-[#13834D]" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M60 22v18M52 32l8-10 8 10" className="stroke-[#D4AF37]" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M46 46l6 6M74 46l-6 6" className="stroke-[#075B3D]" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'svg:medical':
        return (
          <svg viewBox="0 0 120 90" className="w-24 h-20" fill="none">
            <circle cx="60" cy="45" r="32" className="fill-[#075B3D]/10 stroke-[#075B3D]" strokeWidth="1.5" />
            <rect x="55" y="29" width="10" height="32" rx="2" className="fill-[#075B3D]" />
            <rect x="44" y="40" width="32" height="10" rx="2" className="fill-[#075B3D]" />
            <circle cx="60" cy="45" r="22" className="stroke-[#D4AF37]" strokeWidth="1.5" strokeDasharray="4 4" />
          </svg>
        );
      case 'svg:disaster':
        return (
          <svg viewBox="0 0 120 90" className="w-24 h-20" fill="none">
            <circle cx="60" cy="45" r="32" className="fill-[#075B3D]/10 stroke-[#075B3D]" strokeWidth="1.5" />
            <path d="M36 52c8-8 16 8 24 0s16 8 24 0" className="stroke-[#13834D]" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M60 22l14 18H46l14-18z" className="fill-[#D4AF37]/30 stroke-[#D4AF37]" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 120 90" className="w-24 h-20" fill="none">
            <circle cx="60" cy="45" r="32" className="fill-[#075B3D]/10 stroke-[#075B3D]" strokeWidth="1.5" />
            <path
              d="M60 63s-18-10.8-18-23.5c0-5.8 4.6-10.5 10.2-10.5 3.3 0 6.2 1.6 7.8 4.1 1.6-2.5 4.5-4.1 7.8-4.1 5.6 0 10.2 4.7 10.2 10.5C78 52.2 60 63 60 63z"
              className="fill-[#075B3D]/15 stroke-[#075B3D]"
              strokeWidth="2"
            />
            <circle cx="60" cy="43" r="4" className="fill-[#D4AF37]" />
          </svg>
        );
    }
  };

  return (
    <div
      aria-label={title}
      className="w-full h-full bg-gradient-to-br from-[#E8F0E9] via-[#F0F5EF] to-[#E2EDE3] flex flex-col items-center justify-center p-6 border-b border-[#D9E4DA]"
    >
      {renderSymbol()}
      <span className="mt-2 text-xs font-medium text-[#075B3D]/80 tracking-wide">{title}</span>
    </div>
  );
};

export const ActivitiesSection: React.FC<ActivitiesSectionProps> = ({ activities }) => {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="activities" className="py-16 lg:py-24 bg-[#E8F0E9] border-b border-[#D9E4DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-2">
              মাঠপর্যায়ের মানবিক উদ্যোগ
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#075B3D]">
              আমাদের কার্যক্রম
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#747D76] max-w-md">
            গরিব, অসহায় ও সুবিধাবঞ্চিত মানুষের কল্যাণে পরিচালিত আমাদের নিয়মিত ও বিশেষ কর্মসূচিসমূহ।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activities.map((activity) => {
            const isSvg = !activity.imageUrl || activity.imageUrl.startsWith('svg:') || failedImages[activity.id];
            return (
              <article
                key={activity.id}
                className="group bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] hover:border-[#075B3D]/35 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col"
              >
                <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8F0E9]">
                  {!isSvg && activity.imageUrl ? (
                    <img
                      src={activity.imageUrl}
                      alt={activity.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [activity.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <ActivityIllustration
                      variant={activity.imageUrl || 'svg:humanitarian'}
                      title={activity.title}
                    />
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#075B3D] font-medium">
                      <span>{activity.category}</span>
                      {activity.dateLabel && (
                        <>
                          <span aria-hidden="true" className="text-[#747D76]/50">·</span>
                          <span className="text-[#747D76] truncate">{activity.dateLabel}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[#252B27] group-hover:text-[#075B3D] transition-colors">
                      {activity.title}
                    </h3>
                    <p className="text-sm text-[#747D76] leading-relaxed line-clamp-3">
                      {activity.shortDescription}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedActivity(activity)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075B3D] hover:text-[#13834D] transition-colors pt-2 border-t border-[#D9E4DA] w-full justify-between cursor-pointer"
                  >
                    <span>বিস্তারিত দেখুন</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Activity Details Modal */}
      {selectedActivity && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="bg-[#F0F5EF] rounded-xl max-w-2xl w-full overflow-hidden border border-[#D9E4DA] shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/9] w-full bg-[#E8F0E9] relative shrink-0 overflow-hidden">
              {selectedActivity.imageUrl &&
              !selectedActivity.imageUrl.startsWith('svg:') &&
              !failedImages[selectedActivity.id] ? (
                <img
                  src={selectedActivity.imageUrl}
                  alt={selectedActivity.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ActivityIllustration
                  variant={selectedActivity.imageUrl || 'svg:humanitarian'}
                  title={selectedActivity.title}
                />
              )}
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                aria-label="বন্ধ করুন"
                className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#F0F5EF]/95 text-[#252B27] flex items-center justify-center hover:bg-[#E2EDE3] border border-[#D9E4DA] shadow cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#075B3D] font-semibold">
                <span>{selectedActivity.category}</span>
                {selectedActivity.dateLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#747D76]">{selectedActivity.dateLabel}</span>
                  </>
                )}
              </div>
              <h3 id="activity-modal-title" className="text-2xl font-bold text-[#075B3D]">
                {selectedActivity.title}
              </h3>
              {selectedActivity.location && (
                <div className="flex items-center gap-1.5 text-sm text-[#747D76]">
                  <MapPin className="w-4 h-4 text-[#075B3D] shrink-0" />
                  <span>{selectedActivity.location}</span>
                </div>
              )}
              <p className="text-base text-[#252B27] leading-[1.8] whitespace-pre-line">
                {selectedActivity.fullDescription}
              </p>
              <div className="pt-4 border-t border-[#D9E4DA] flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedActivity(null)}
                  className="px-5 py-2 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
