import React, { useEffect, useState } from 'react';
import { Check, Copy, FileText, Lock, Send, ShieldCheck } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { formatBengaliAmount, isValidTrxId, maskTrxId, toBengaliDigits } from '../lib/validation';
import { fetchMySubmittedPayments, submitMemberPaymentReport } from '../services/foundationService';
import { MonthlyFund, PaymentRecord } from '../types/foundation';

interface MonthlyFundSectionProps {
  monthlyFunds: MonthlyFund[];
}

export const MonthlyFundSection: React.FC<MonthlyFundSectionProps> = ({ monthlyFunds }) => {
  const { user, authReady, signInWithGoogle } = useFirebase();
  const [selectedFundId, setSelectedFundId] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Member payment submission state
  const [memberName, setMemberName] = useState('');
  const [trxId, setTrxId] = useState('');
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [myPayments, setMyPayments] = useState<PaymentRecord[]>([]);

  const activeCollections = monthlyFunds.filter((f) => f.isActive);
  const reportFunds = monthlyFunds.filter((f) => !f.isActive);

  const activeFund =
    activeCollections.find((f) => f.id === selectedFundId) ||
    activeCollections[0] ||
    monthlyFunds[0];

  useEffect(() => {
    if (authReady && user?.emailVerified) {
      fetchMySubmittedPayments()
        .then((rows) => setMyPayments(rows))
        .catch(() => setMyPayments([]));
    } else {
      setMyPayments([]);
    }
  }, [authReady, user]);

  if (!activeFund) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFund.bkashNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!memberName.trim()) {
      setSubmitError('অনুগ্রহ করে সদস্যের নাম লিখুন।');
      return;
    }
    if (!isValidTrxId(trxId)) {
      setSubmitError('সঠিক ট্রানজেকশন আইডি (TrxID) প্রদান করুন (সর্বনিম্ন ৪ অক্ষর)।');
      return;
    }

    setSubmitting(true);
    try {
      await submitMemberPaymentReport({
        memberName: memberName.trim(),
        monthKey: activeFund.monthKey,
        monthLabel: activeFund.monthLabel,
        amount: activeFund.contributionAmount,
        paymentDate,
        trxId: trxId.trim(),
        notes: notes.trim() || undefined,
      });
      setMemberName('');
      setTrxId('');
      setNotes('');
      setSubmitSuccess(
        'আপনার পেমেন্ট তথ্য জমা হয়েছে (অপেক্ষমাণ অবস্থায় আছে)। অ্যাডমিন যাচাই করার পর এটি নিশ্চিত হিসেবে গণ্য হবে।'
      );
      const updated = await fetchMySubmittedPayments();
      setMyPayments(updated);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'পেমেন্ট তথ্য জমা দেওয়া যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  const statusText = (status: PaymentRecord['status']) => {
    if (status === 'verified') return 'যাচাইকৃত';
    if (status === 'rejected') return 'বাতিল';
    return 'অপেক্ষমাণ (অ্যাডমিন যাচাইয়ের অধীন)';
  };

  return (
    <section id="monthly-fund" className="py-16 lg:py-24 bg-[#E8F0E9] border-b border-[#D9E4DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-2">
              স্বচ্ছ আর্থিক ব্যবস্থাপনা · Send Money
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#075B3D]">
              মাসিক ফান্ড সংগ্রহ
            </h2>
          </div>

          {activeCollections.length > 1 && (
            <div className="flex items-center gap-2">
              <label htmlFor="fund-cycle-select" className="text-xs font-semibold text-[#747D76]">
                মাস নির্বাচন:
              </label>
              <select
                id="fund-cycle-select"
                value={activeFund.id}
                onChange={(e) => setSelectedFundId(e.target.value)}
                className="px-3 py-2 bg-[#F0F5EF] border border-[#D9E4DA] rounded-lg text-sm font-semibold text-[#075B3D] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30"
              >
                {activeCollections.map((fund) => (
                  <option key={fund.id} value={fund.id}>
                    {fund.monthLabel}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Current Month Info & bKash Box + Instructions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-xs">
              <div className="bg-[#075B3D] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#D4AF37]">চলতি ফান্ড সংগ্রহ</p>
                  <h3 className="text-2xl sm:text-3xl font-bold">{activeFund.monthLabel}</h3>
                  <p className="text-sm text-white/85">
                    প্রতি সদস্যের মাসিক চাঁদা:{' '}
                    <span className="font-bold text-white tabular-nums">
                      {toBengaliDigits(activeFund.contributionAmount)} টাকা
                    </span>
                  </p>
                </div>

                <div className="bg-white/10 border border-white/20 rounded-xl p-4 sm:min-w-[230px]">
                  <p className="text-xs text-[#D4AF37] font-semibold mb-1">
                    বিকাশ নম্বর ({activeFund.paymentType})
                  </p>
                  <p className="text-xl font-mono font-bold tracking-wider text-white tabular-nums">
                    {activeFund.bkashNumber}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#D4AF37] hover:bg-[#c59f2a] text-[#1a221a] font-bold text-xs sm:text-sm rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>নম্বর কপি হয়েছে!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>বিকাশ নম্বর কপি করুন</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Financial Summary Strip (Public Aggregates Only - Zero Private TrxIDs) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#D9E4DA] bg-[#E8F0E9]/65">
                <div className="p-5">
                  <p className="text-xs text-[#747D76] font-medium">যাচাইকৃত মোট সংগ্রহ</p>
                  <p className="text-xl font-bold text-[#075B3D] mt-1 tabular-nums">
                    {toBengaliDigits(activeFund.totalCollected)} টাকা
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#747D76] font-medium">যাচাইকৃত সদস্য পেমেন্ট</p>
                  <p className="text-xl font-bold text-[#075B3D] mt-1 tabular-nums">
                    {toBengaliDigits(activeFund.verifiedCount)} জন
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#747D76] font-medium">কোষাধ্যক্ষ</p>
                  <p className="text-base font-bold text-[#252B27] mt-1">{activeFund.treasurerName}</p>
                </div>
              </div>

              {/* Official Payment Instructions */}
              <div className="p-6 sm:p-8 border-t border-[#D9E4DA] space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-[#075B3D]">
                    ফান্ড প্রেরণের নির্দেশনা
                  </h4>
                  <span className="text-xs text-[#747D76]">অফিশিয়াল বিজ্ঞপ্তি</span>
                </div>
                <div className="bg-[#E8F0E9] border border-[#D9E4DA] rounded-xl p-5 text-sm sm:text-base text-[#252B27] leading-[1.85] whitespace-pre-line">
                  {activeFund.instructionText}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Submit Payment Notification (Pending Until Admin Verifies) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 sm:p-8 space-y-5 shadow-xs">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#075B3D]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>অ্যাডমিন যাচাই-ভিত্তিক হিসাব</span>
                </div>
                <h3 className="text-xl font-bold text-[#075B3D]">
                  টাকা পাঠানোর তথ্য জমা দিন
                </h3>
                <p className="text-xs sm:text-sm text-[#747D76] leading-relaxed">
                  বিকাশে Send Money করার পর আপনার নাম ও ট্রানজেকশন আইডি (TrxID) জমা দিন। কোষাধ্যক্ষ ও অ্যাডমিন যাচাই করার পর পেমেন্টটি নিশ্চিত হবে।
                </p>
              </div>

              {!user ? (
                <div className="bg-[#E8F0E9] border border-[#D9E4DA] rounded-xl p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 text-[#075B3D] shrink-0 mt-0.5" />
                    <p className="text-sm text-[#252B27] leading-relaxed">
                      সদস্যদের আর্থিক তথ্যের নিরাপত্তা নিশ্চিত করতে অনুগ্রহ করে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করে TrxID জমা দিন।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => signInWithGoogle()}
                    className="w-full py-2.5 px-4 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    গুগল দিয়ে সাইন-ইন করুন
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="pay-member-name" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                      সদস্যের নাম *
                    </label>
                    <input
                      id="pay-member-name"
                      type="text"
                      required
                      maxLength={120}
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="আপনার পূর্ণ নাম লিখুন"
                      className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pay-trx-id" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                        ট্রানজেকশন আইডি (TrxID) *
                      </label>
                      <input
                        id="pay-trx-id"
                        type="text"
                        required
                        maxLength={64}
                        value={trxId}
                        onChange={(e) => setTrxId(e.target.value)}
                        placeholder="যেমন: BKX982..."
                        className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pay-date" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                        পেমেন্টের তারিখ *
                      </label>
                      <input
                        id="pay-date"
                        type="date"
                        required
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pay-notes" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                      মন্তব্য (ঐচ্ছিক)
                    </label>
                    <input
                      id="pay-notes"
                      type="text"
                      maxLength={300}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="যেকোনো প্রাসঙ্গিক তথ্য"
                      className="w-full px-3.5 py-2.5 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
                    />
                  </div>

                  {submitError && (
                    <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                      {submitError}
                    </p>
                  )}
                  {submitSuccess && (
                    <p role="status" className="text-xs font-medium text-[#075B3D] bg-[#E8F0E9] border border-[#075B3D]/25 rounded-lg p-3 leading-relaxed">
                      {submitSuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#075B3D] hover:bg-[#13834D] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'জমা হচ্ছে...' : 'পেমেন্ট তথ্য জমা দিন'}</span>
                  </button>
                </form>
              )}

              {myPayments.length > 0 && (
                <div className="pt-4 border-t border-[#D9E4DA] space-y-2.5">
                  <h4 className="text-xs font-bold text-[#075B3D]">আপনার জমাকৃত পেমেন্টসমূহ</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {myPayments.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 bg-[#E8F0E9] border border-[#D9E4DA] rounded-lg text-xs flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#252B27] truncate">
                            {p.monthLabel} · {toBengaliDigits(p.amount)} টাকা
                          </p>
                          <p className="text-[#747D76] font-mono mt-0.5">
                            TrxID: {maskTrxId(p.trxId)}
                          </p>
                        </div>
                        <span
                          className={`font-semibold shrink-0 ${
                            p.status === 'verified'
                              ? 'text-[#075B3D]'
                              : p.status === 'rejected'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {statusText(p.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Monthly Fund Reports (Completed Months) */}
        {reportFunds.length > 0 && (
          <div className="mt-12 pt-10 border-t border-[#D9E4DA]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-1">
                  বিগত মাসের আর্থিক প্রতিবেদন
                </p>
                <h3 className="text-2xl font-bold text-[#075B3D]">
                  মাসিক ফান্ড রিপোর্ট
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reportFunds.map((report) => (
                <article
                  key={report.id}
                  className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] hover:border-[#D4AF37] rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="h-1.5 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
                  <div className="p-6 sm:p-7 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-[#9c7b14]">
                          মাস: {report.monthLabel}
                        </p>
                        <h4 className="text-lg sm:text-xl font-bold text-[#075B3D] leading-snug">
                          {report.monthLabel} – মাসিক ফান্ড রিপোর্ট
                        </h4>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-[#E8F0E9] border border-[#D9E4DA] flex items-center justify-center text-[#075B3D] shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                    </div>

                    <div className="bg-[#E8F0E9] border border-[#D9E4DA] rounded-xl p-5 space-y-1">
                      <p className="text-3xl sm:text-4xl font-bold text-[#075B3D] tabular-nums tracking-tight">
                        ৳ {formatBengaliAmount(report.totalCollected)}
                      </p>
                      <p className="text-sm font-semibold text-[#747D76]">
                        মোট সংগৃহীত অনুদান
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
