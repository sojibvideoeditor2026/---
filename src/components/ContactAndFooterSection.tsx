import React, { useState } from 'react';
import { ExternalLink, Facebook, MapPin, Phone, Send } from 'lucide-react';
import { OFFICIAL_ASSETS } from '../data/initialFoundationData';
import { isValidPhone } from '../lib/validation';
import { submitContactMessage } from '../services/foundationService';
import { WebsiteSettings } from '../types/foundation';

interface ContactAndFooterSectionProps {
  settings: WebsiteSettings;
  onOpenAdmin: () => void;
  onScrollTo: (sectionId: string) => void;
}

export const ContactAndFooterSection: React.FC<ContactAndFooterSectionProps> = ({
  settings,
  onOpenAdmin,
  onScrollTo,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [logoError, setLogoError] = useState(false);

  const mapsUrl =
    'https://www.google.com/maps/search/?api=1&query=Singaboruna,Sreebardi,Sherpur,Bangladesh';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim()) {
      setErrorMsg('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }
    if (!isValidPhone(phone)) {
      setErrorMsg('অনুগ্রহ করে সঠিক মোবাইল বা ফোন নম্বর লিখুন।');
      return;
    }
    if (message.trim().length < 2) {
      setErrorMsg('অনুগ্রহ করে আপনার বার্তা লিখুন।');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: name.trim(),
        phone: phone.trim(),
        message: message.trim(),
      });
      setName('');
      setPhone('');
      setMessage('');
      setSuccessMsg('আপনার বার্তা সফলভাবে পাঠানো হয়েছে। ফাউন্ডেশনের প্রতিনিধি শীঘ্রই যোগাযোগ করবেন।');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'বার্তা পাঠাতে সমস্যা হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Contact Section */}
      <section id="contact" className="py-16 lg:py-24 bg-[#E8F0E9] border-b border-[#D9E4DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Contact Information */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-2">
                  আমাদের সাথে যোগাযোগ
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#075B3D]">
                  যোগাযোগ করুন
                </h2>
              </div>

              <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-xs">
                <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
                <div className="p-6 space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-[#075B3D] mb-1">সংগঠনের নাম</p>
                    <p className="text-lg font-bold text-[#075B3D]">{settings.orgNameBn}</p>
                    <p className="text-xs text-[#747D76]">{settings.orgNameEn}</p>
                  </div>

                  <div className="flex items-start gap-3 pt-3 border-t border-[#D9E4DA]">
                    <MapPin className="w-5 h-5 text-[#075B3D] shrink-0 mt-0.5" />
                    <div className="text-sm text-[#252B27] space-y-0.5">
                      <p className="font-semibold text-[#252B27]">ঠিকানা</p>
                      <p>{settings.addressBn}</p>
                      <p className="text-xs text-[#747D76] tabular-nums">
                        পোস্টাল কোড: {settings.postalCode}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-3 border-t border-[#D9E4DA]">
                    <Phone className="w-5 h-5 text-[#075B3D] shrink-0 mt-0.5" />
                    <div className="text-sm text-[#252B27]">
                      <p className="font-semibold text-[#252B27]">ফান্ড ও অনুদান বিকাশ নম্বর</p>
                      <p className="font-mono font-semibold text-[#075B3D] tabular-nums">
                        {settings.bkashNumber}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#D9E4DA] flex flex-wrap gap-3">
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Facebook className="w-4 h-4" />
                      <span>ফেসবুক পেজ ভিজিট করুন</span>
                    </a>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#E8F0E9] hover:bg-[#E2EDE3] border border-[#D9E4DA] text-[#075B3D] text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>গুগল ম্যাপে অবস্থান</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Contact Form */}
            <div className="lg:col-span-7 bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-xs">
              <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
              <div className="p-6 sm:p-8">
                <h3 className="text-xl font-bold text-[#075B3D] mb-1">বার্তা পাঠান</h3>
                <p className="text-xs sm:text-sm text-[#747D76] mb-6">
                  যেকোনো মানবিক সহায়তা, স্বেচ্ছাসেবী অংশগ্রহণ বা তথ্যের জন্য নিচের ফর্মটি পূরণ করুন।
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                        আপনার নাম *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={120}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="পূর্ণ নাম লিখুন"
                        className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                        ফোন / মোবাইল নম্বর *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        maxLength={24}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                      আপনার বার্তা *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="বিস্তারিত লিখুন..."
                      className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                    />
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                      {errorMsg}
                    </p>
                  )}
                  {successMsg && (
                    <p role="status" className="text-xs font-medium text-[#075B3D] bg-[#E8F0E9] border border-[#075B3D]/25 rounded-lg p-3 leading-relaxed">
                      {successMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#075B3D] hover:bg-[#13834D] disabled:opacity-60 text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Official Footer */}
      <footer className="bg-[#053b23] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-white p-0.5 flex items-center justify-center overflow-hidden shrink-0">
                {!logoError ? (
                  <img
                    src={
                      settings.logoUrl && !settings.logoUrl.includes('foundation_emblem_logo_')
                        ? settings.logoUrl
                        : OFFICIAL_ASSETS.logo
                    }
                    alt={settings.orgNameBn}
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-sm font-bold text-[#075B3D]">আম</span>
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{settings.orgNameBn}</h3>
                <p className="text-xs text-[#D4AF37] font-medium">{settings.tagline}</p>
              </div>
            </div>
            <p className="text-sm text-white/80 leading-relaxed max-w-md">
              গরিব, অসহায় ও সুবিধাবঞ্চিত মানুষের পাশে দাঁড়ানোই আমাদের লক্ষ্য।
            </p>
            <div className="text-xs text-white/75 space-y-1 pt-1">
              <p>Established: 23 October 2026</p>
              <p>Location: {settings.addressEn || 'Singaboruna, Sreebardi, Sherpur, Bangladesh.'}</p>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-sm font-bold text-[#D4AF37]">দ্রুত লিংক</h4>
            <ul className="grid grid-cols-2 gap-2 text-sm text-white/80">
              <li>
                <button type="button" onClick={() => onScrollTo('about')} className="hover:text-white cursor-pointer">
                  আমাদের সম্পর্কে
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onScrollTo('members')} className="hover:text-white cursor-pointer">
                  সদস্যবৃন্দ
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onScrollTo('activities')} className="hover:text-white cursor-pointer">
                  কার্যক্রম
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onScrollTo('monthly-fund')} className="hover:text-white cursor-pointer">
                  মাসিক ফান্ড
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onScrollTo('notices')} className="hover:text-white cursor-pointer">
                  নোটিশ বোর্ড
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onScrollTo('gallery')} className="hover:text-white cursor-pointer">
                  ফটো গ্যালারি
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onScrollTo('contact')} className="hover:text-white cursor-pointer">
                  যোগাযোগ
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAdmin} className="text-[#D4AF37] hover:underline cursor-pointer font-medium">
                  অ্যাডমিন প্যানেল
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-[#D4AF37]">সামাজিক মাধ্যম</h4>
            <p className="text-xs text-white/75 leading-relaxed">
              আমাদের সর্বশেষ মানবিক কার্যক্রম ও ঘোষণার আপডেট পেতে ফেসবুক পেজে যুক্ত থাকুন।
            </p>
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-medium text-white transition-colors"
            >
              <Facebook className="w-4 h-4 text-[#D4AF37]" />
              <span>Facebook Page</span>
            </a>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#042d1b]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/70">
            <p>© 2026 Al-Mubashshir Foundation. All Rights Reserved.</p>
            <p>সিংগাবরুনা, শ্রীবরদী, শেরপুর-২১৩০, বাংলাদেশ</p>
          </div>
        </div>
      </footer>
    </>
  );
};
