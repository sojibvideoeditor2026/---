import React, { useState } from 'react';
import { Check, Copy, Heart, Send } from 'lucide-react';
import { toBengaliDigits } from '../lib/validation';
import { submitDonationNotification } from '../services/foundationService';
import { WebsiteSettings } from '../types/foundation';

interface DonationSectionProps {
  settings: WebsiteSettings;
}

export const DonationSection: React.FC<DonationSectionProps> = ({ settings }) => {
  const [copied, setCopied] = useState(false);
  const [donorName, setDonorName] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [trxId, setTrxId] = useState('');
  const [purpose, setPurpose] = useState('মানবসেবা ও সাধারণ কল্যাণ তহবিল');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(settings.bkashNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleDonationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const parsedAmount = Number(amount);
    if (!donorName.trim()) {
      setErrorMsg('অনুগ্রহ করে দাতার নাম লিখুন।');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('সঠিক অনুদানের পরিমাণ (টাকা) লিখুন।');
      return;
    }

    setSubmitting(true);
    try {
      await submitDonationNotification({
        donorName: donorName.trim(),
        phone: phone.trim() || undefined,
        amount: parsedAmount,
        method: 'bKash (Send Money)',
        trxId: trxId.trim() || undefined,
        donationDate: new Date().toISOString().slice(0, 10),
        purpose,
      });
      setDonorName('');
      setPhone('');
      setAmount('');
      setTrxId('');
      setSuccessMsg(
        'আপনার অনুদানের তথ্য কৃতজ্ঞতার সাথে গ্রহণ করা হয়েছে। ফাউন্ডেশনের কোষাধ্যক্ষ/অ্যাডমিন তা যাচাই করে নথিভুক্ত করবেন।'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'তথ্য পাঠাতে সমস্যা হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="donation" className="py-16 lg:py-24 bg-[#075B3D] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Appeal & Bkash Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
              <Heart className="w-4 h-4" />
              <span>বিকাশ অনুদান · মানবতার কল্যাণে</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold leading-snug text-white">
              আপনার সামান্য সহযোগিতা, কারো মুখে হাসি ফোটাতে পারে।
            </h2>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed">
              মানবতার কল্যাণে আপনার সহযোগিতা আমাদের কার্যক্রমকে আরও এগিয়ে নিতে সাহায্য করবে।
            </p>

            <div className="bg-[#054529] border border-white/15 rounded-xl p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#D4AF37] mb-1">
                    বিকাশ অনুদান নম্বর (Send Money)
                  </p>
                  <p className="text-2xl sm:text-3xl font-mono font-bold tracking-wider text-white tabular-nums">
                    {settings.bkashNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D4AF37] hover:bg-[#c59f2a] text-[#1a221a] font-bold text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>বিকাশ নম্বর কপি করুন</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-4 border-t border-white/15 space-y-2 text-sm text-white/85 leading-relaxed">
                <p className="font-semibold text-white">অনুদান প্রেরণের নিয়মাবলি:</p>
                <ol className="list-decimal list-inside space-y-1.5 text-white/80">
                  <li>আপনার বিকাশ অ্যাপ থেকে <span className="text-white font-semibold">Send Money</span> অপশনে যান।</li>
                  <li>প্রাপক নম্বরে <span className="font-mono text-white font-semibold">{settings.bkashNumber}</span> লিখুন।</li>
                  <li>অনুদানের পরিমাণ ও রেফারেন্সে আপনার নাম বা খাত উল্লেখ করে সেন্ড করুন।</li>
                  <li>পাশের ফর্মের মাধ্যমে অনুদানের তথ্য ও TrxID জানিয়ে দিন যাতে হিসাব সংরক্ষণ সহজ হয়।</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Right: Donation Notification Form (Soft Sage Green Card) */}
          <div className="lg:col-span-6 bg-[#F0F5EF] text-[#252B27] rounded-xl overflow-hidden border border-[#D9E4DA] shadow-sm">
            <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
            <div className="p-6 sm:p-8">
              <div className="mb-5">
                <h3 className="text-xl font-bold text-[#075B3D]">অনুদানের তথ্য জানান</h3>
                <p className="text-xs sm:text-sm text-[#747D76] mt-1">
                  বিকাশে অনুদান পাঠানোর পর নিচের ফর্মে তথ্য জমা দিলে অ্যাডমিন তা যাচাই করে নথিভুক্ত করবেন।
                </p>
              </div>

              <form onSubmit={handleDonationSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="don-name" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                      দাতার নাম *
                    </label>
                    <input
                      id="don-name"
                      type="text"
                      required
                      maxLength={120}
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="আপনার নাম"
                      className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="don-phone" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                      মোবাইল নম্বর (ঐচ্ছিক)
                    </label>
                    <input
                      id="don-phone"
                      type="tel"
                      maxLength={24}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="don-amount" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                      অনুদানের পরিমাণ (টাকা) *
                    </label>
                    <input
                      id="don-amount"
                      type="number"
                      min={1}
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="যেমন: ৫০০"
                      className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="don-trx" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                      বিকাশ TrxID (ঐচ্ছিক)
                    </label>
                    <input
                      id="don-trx"
                      type="text"
                      maxLength={64}
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="ট্রানজেকশন আইডি"
                      className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="don-purpose" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                    অনুদানের খাত
                  </label>
                  <select
                    id="don-purpose"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                  >
                    <option value="মানবসেবা ও সাধারণ কল্যাণ তহবিল">মানবসেবা ও সাধারণ কল্যাণ তহবিল</option>
                    <option value="শীতবস্ত্র বিতরণ কর্মসূচি">শীতবস্ত্র বিতরণ কর্মসূচি</option>
                    <option value="শিক্ষা সহায়তা তহবিল">শিক্ষা সহায়তা তহবিল</option>
                    <option value="চিকিৎসা সহায়তা তহবিল">চিকিৎসা সহায়তা তহবিল</option>
                    <option value="দুর্যোগকালীন ত্রাণ তহবিল">দুর্যোগকালীন ত্রাণ তহবিল</option>
                  </select>
                </div>

                {amount && Number(amount) > 0 && (
                  <p className="text-xs text-[#075B3D] font-medium tabular-nums">
                    উল্লেখিত পরিমাণ: {toBengaliDigits(Number(amount))} টাকা (বিকাশ Send Money)
                  </p>
                )}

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
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#075B3D] hover:bg-[#13834D] disabled:opacity-60 text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'পাঠানো হচ্ছে...' : 'অনুদানের তথ্য জমা দিন'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
