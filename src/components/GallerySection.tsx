import React, { useMemo, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { GalleryCategory, GalleryItem } from '../types/foundation';

interface GallerySectionProps {
  gallery: GalleryItem[];
}

const GALLERY_CATEGORIES: Array<'সকল' | GalleryCategory> = [
  'সকল',
  'মানবসেবা',
  'বৃক্ষরোপণ',
  'শীতবস্ত্র বিতরণ',
  'রক্তদান',
  'সামাজিক কার্যক্রম',
  'অন্যান্য',
];

export const GallerySection: React.FC<GallerySectionProps> = ({ gallery }) => {
  const [activeCategory, setActiveCategory] = useState<'সকল' | GalleryCategory>('সকল');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredGallery = useMemo(() => {
    if (activeCategory === 'সকল') return gallery;
    return gallery.filter((item) => item.category === activeCategory);
  }, [gallery, activeCategory]);

  return (
    <section id="gallery" className="py-16 lg:py-24 bg-[#E8F0E9] border-b border-[#D9E4DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-2">
              কার্যক্রমের স্থিরচিত্র
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#075B3D]">
              ফটো গ্যালারি
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F0F5EF] rounded-lg border border-[#D9E4DA]">
            {GALLERY_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === category
                    ? 'bg-[#075B3D] text-white shadow-xs'
                    : 'text-[#747D76] hover:text-[#075B3D] hover:bg-[#E2EDE3]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {filteredGallery.length === 0 ? (
          <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-12 text-center shadow-xs">
            <ImageIcon className="w-8 h-8 text-[#075B3D]/40 mx-auto mb-3" />
            <p className="text-sm font-medium text-[#747D76]">
              এই বিভাগে এখনো কোনো ছবি যুক্ত করা হয়নি।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item) => {
              const broken = failedImages[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="group text-left bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] hover:border-[#075B3D]/35 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075B3D] flex flex-col"
                >
                  <div className="h-1 w-full bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
                  <div className="aspect-[4/3] w-full bg-[#E8F0E9] overflow-hidden">
                    {!broken ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-[#075B3D]/60">
                        <ImageIcon className="w-8 h-8 mb-2" />
                        <span className="text-xs font-medium">{item.title}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 sm:p-5 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#075B3D] font-medium">
                      <span>{item.category}</span>
                      {item.dateLabel && (
                        <>
                          <span aria-hidden="true" className="text-[#747D76]/50">·</span>
                          <span className="text-[#747D76]">{item.dateLabel}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#252B27] group-hover:text-[#075B3D] transition-colors">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="text-xs text-[#747D76] line-clamp-2">{item.caption}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-black aspect-[16/10] w-full flex items-center justify-center">
              {!failedImages[selectedItem.id] ? (
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-white/70 text-sm">ছবিটি প্রদর্শন করা যায়নি</div>
              )}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="বন্ধ করুন"
                className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#F0F5EF]/95 text-[#252B27] flex items-center justify-center hover:bg-[#E2EDE3] border border-[#D9E4DA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 sm:p-6 space-y-1.5">
              <p className="text-xs font-semibold text-[#075B3D]">
                {selectedItem.category}
                {selectedItem.dateLabel ? ` · ${selectedItem.dateLabel}` : ''}
              </p>
              <h3 className="text-lg font-bold text-[#075B3D]">{selectedItem.title}</h3>
              {selectedItem.caption && (
                <p className="text-sm text-[#747D76]">{selectedItem.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
