import React, { useMemo, useState } from 'react';
import { Bell, Pin, X } from 'lucide-react';
import { Notice, NoticeCategory } from '../types/foundation';

interface NoticeBoardSectionProps {
  notices: Notice[];
}

const CATEGORY_LABELS: Record<'all' | NoticeCategory, string> = {
  all: 'সকল নোটিশ',
  monthly_fund: 'মাসিক ফান্ড',
  meeting: 'সভা ও মিটিং',
  general: 'সাধারণ বিজ্ঞপ্তি',
  emergency: 'জরুরি',
};

export const NoticeBoardSection: React.FC<NoticeBoardSectionProps> = ({ notices }) => {
  const [filter, setFilter] = useState<'all' | NoticeCategory>('all');
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);

  const filteredNotices = useMemo(() => {
    const list = filter === 'all' ? notices : notices.filter((n) => n.category === filter);
    return [...list].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [notices, filter]);

  return (
    <section id="notices" className="py-16 lg:py-24 bg-[#E8F0E9] border-b border-[#D9E4DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-2">
              সাম্প্রতিক ঘোষণা ও বিজ্ঞপ্তি
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#075B3D]">
              নোটিশ বোর্ড
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F0F5EF] rounded-lg border border-[#D9E4DA]">
            {(Object.keys(CATEGORY_LABELS) as Array<'all' | NoticeCategory>).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === key
                    ? 'bg-[#075B3D] text-white shadow-xs'
                    : 'text-[#747D76] hover:text-[#075B3D] hover:bg-[#E2EDE3]'
                }`}
              >
                {CATEGORY_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        {filteredNotices.length === 0 ? (
          <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-10 text-center shadow-xs">
            <Bell className="w-8 h-8 text-[#075B3D]/45 mx-auto mb-3" />
            <p className="text-sm font-medium text-[#747D76]">
              এই বিভাগে কোনো নোটিশ প্রকাশিত হয়নি।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredNotices.map((notice) => (
              <article
                key={notice.id}
                className={`rounded-xl border overflow-hidden shadow-xs hover:shadow-sm transition-all duration-200 flex flex-col justify-between bg-[#F0F5EF] hover:bg-[#E2EDE3] ${
                  notice.isPinned
                    ? 'border-[#D4AF37]/70'
                    : 'border-[#D9E4DA] hover:border-[#075B3D]/35'
                }`}
              >
                <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      {notice.isPinned && (
                        <span className="inline-flex items-center gap-1 text-[#9c7b14]">
                          <Pin className="w-3.5 h-3.5" />
                          <span>পিন করা নোটিশ</span>
                        </span>
                      )}
                      {notice.isPinned && <span aria-hidden="true" className="text-[#747D76]/50">·</span>}
                      <span className="text-[#075B3D]">{CATEGORY_LABELS[notice.category]}</span>
                      <span aria-hidden="true" className="text-[#747D76]/50">·</span>
                      <span className="text-[#747D76] tabular-nums">{notice.noticeDate}</span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-[#252B27] leading-snug">
                      {notice.title}
                    </h3>
                    <p className="text-sm text-[#747D76] leading-relaxed line-clamp-3">
                      {notice.content}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#D9E4DA] flex items-center justify-between gap-4">
                    <span className="text-xs text-[#747D76] truncate">
                      {notice.publishedBy || 'আল-মুবাশশির ফাউন্ডেশন'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedNotice(notice)}
                      className="text-xs sm:text-sm font-semibold text-[#075B3D] hover:text-[#13834D] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      বিস্তারিত পড়ুন →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Notice Modal */}
      {selectedNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedNotice(null)}
        >
          <div
            className="bg-[#F0F5EF] rounded-xl max-w-xl w-full overflow-hidden border border-[#D9E4DA] shadow-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37] shrink-0" />
            <div className="p-6 sm:p-8 space-y-5 overflow-y-auto">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#075B3D]">
                    <span>{CATEGORY_LABELS[selectedNotice.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#747D76]">{selectedNotice.noticeDate}</span>
                  </div>
                  <h3 id="notice-modal-title" className="text-xl sm:text-2xl font-bold text-[#075B3D]">
                    {selectedNotice.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNotice(null)}
                  aria-label="বন্ধ করুন"
                  className="p-2 rounded-lg text-[#747D76] hover:bg-[#E2EDE3] hover:text-[#252B27] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 bg-[#E8F0E9] rounded-xl border border-[#D9E4DA] text-sm sm:text-base text-[#252B27] leading-[1.85] whitespace-pre-line">
                {selectedNotice.content}
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-[#747D76]">
                <span>প্রকাশক: {selectedNotice.publishedBy || 'আল-মুবাশশির ফাউন্ডেশন'}</span>
                <button
                  type="button"
                  onClick={() => setSelectedNotice(null)}
                  className="px-4 py-2 bg-[#075B3D] text-white font-semibold rounded-lg hover:bg-[#13834D] transition-colors cursor-pointer"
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
