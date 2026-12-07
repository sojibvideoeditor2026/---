import React, { useMemo, useState } from 'react';
import { CheckCircle2, Edit3, Plus, Trash2, XCircle } from 'lucide-react';
import { formatBengaliAmount, toBengaliDigits } from '../../lib/validation';
import {
  deleteContactMessage,
  deleteDonationRecord,
  deletePaymentRecord,
  saveDonationRecord,
  saveMonthlyFund,
  savePaymentRecord,
  saveWebsiteSettings,
  updateContactMessageStatus,
  updateDonationStatus,
  updatePaymentStatus,
} from '../../services/foundationService';
import {
  ContactMessage,
  ContactStatus,
  DonationRecord,
  FoundingMember,
  MonthlyFund,
  PaymentRecord,
  RecordStatus,
  WebsiteSettings,
} from '../../types/foundation';
import { ImageUploadField } from './ImageUploadField';

interface NotificationHelpers {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onRefresh: () => Promise<void>;
}

// 1. Monthly Funds Panel
export const MonthlyFundsPanel: React.FC<
  { monthlyFunds: MonthlyFund[]; payments: PaymentRecord[] } & NotificationHelpers
> = ({ monthlyFunds, payments, onSuccess, onError, onRefresh }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [monthKey, setMonthKey] = useState('2027-01');
  const [monthLabel, setMonthLabel] = useState('');
  const [contributionAmount, setContributionAmount] = useState('100');
  const [bkashNumber, setBkashNumber] = useState('01997311344');
  const [paymentType, setPaymentType] = useState('Send Money');
  const [treasurerName, setTreasurerName] = useState('মোহাম্মদ রোপন');
  const [treasurerTitle, setTreasurerTitle] = useState('কোষাধ্যক্ষ, আল-মুবাশশির ফাউন্ডেশন');
  const [instructionText, setInstructionText] = useState('');
  const [targetMembersCount, setTargetMembersCount] = useState('0');
  const [totalCollected, setTotalCollected] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadForEdit = (fund: MonthlyFund) => {
    setEditingId(fund.id);
    setMonthKey(fund.monthKey);
    setMonthLabel(fund.monthLabel);
    setContributionAmount(String(fund.contributionAmount));
    setBkashNumber(fund.bkashNumber);
    setPaymentType(fund.paymentType);
    setTreasurerName(fund.treasurerName);
    setTreasurerTitle(fund.treasurerTitle);
    setInstructionText(fund.instructionText);
    setTargetMembersCount(String(fund.targetMembersCount));
    setTotalCollected(String(fund.totalCollected));
    setIsActive(fund.isActive);
  };

  const resetForm = () => {
    setEditingId(null);
    setMonthKey('2027-01');
    setMonthLabel('');
    setContributionAmount('100');
    setBkashNumber('01997311344');
    setPaymentType('Send Money');
    setTreasurerName('মোহাম্মদ রোপন');
    setTreasurerTitle('কোষাধ্যক্ষ, আল-মুবাশশির ফাউন্ডেশন');
    setInstructionText('');
    setTargetMembersCount('0');
    setTotalCollected('0');
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[0-9]{4}-[0-9]{2}$/.test(monthKey.trim())) {
      onError('সঠিক Month Key লিখুন (যেমন: 2026-12)।');
      return;
    }
    setSaving(true);
    try {
      const existingFund = monthlyFunds.find((f) => f.id === editingId);
      await saveMonthlyFund(
        {
          monthKey: monthKey.trim(),
          monthLabel: monthLabel.trim(),
          contributionAmount: Number(contributionAmount),
          bkashNumber: bkashNumber.trim(),
          paymentType: paymentType.trim(),
          instructionText:
            instructionText.trim() ||
            `আসসালামু আলাইকুম।\nআল-মুবাশশির ফাউন্ডেশনের ${monthLabel.trim()}-এর মাসিক ফান্ড সংগ্রহ করা হচ্ছে। মাসিক চাঁদা: ${contributionAmount} টাকা। বিকাশ নম্বর: ${bkashNumber.trim()} (${paymentType.trim()})।`,
          treasurerName: treasurerName.trim(),
          treasurerTitle: treasurerTitle.trim(),
          isActive,
          totalCollected: Number(totalCollected) || 0,
          verifiedCount: existingFund?.verifiedCount ?? 0,
          targetMembersCount: Number(targetMembersCount) || 0,
        },
        editingId || undefined
      );
      await onRefresh();
      resetForm();
      onSuccess(editingId ? 'মাসিক ফান্ড তথ্য আপডেট হয়েছে।' : 'নতুন মাসিক ফান্ড তৈরি হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-[#075B3D]">
            {editingId ? 'মাসিক ফান্ড সম্পাদনা করুন' : 'নতুন মাসিক ফান্ড সংগ্রহ তৈরি করুন'}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-semibold text-[#075B3D] hover:underline cursor-pointer">
              নতুন ফর্ম খুলুন
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">Month Key (YYYY-MM) *</label>
              <input
                type="text"
                required
                value={monthKey}
                onChange={(e) => setMonthKey(e.target.value)}
                placeholder="2026-12"
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">মাসের নাম (বাংলায়) *</label>
              <input
                type="text"
                required
                value={monthLabel}
                onChange={(e) => setMonthLabel(e.target.value)}
                placeholder="জানুয়ারি ২০২৭"
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">মাসিক চাঁদা (টাকা) *</label>
              <input
                type="number"
                required
                min={1}
                value={contributionAmount}
                onChange={(e) => setContributionAmount(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">বিকাশ নম্বর *</label>
              <input
                type="text"
                required
                value={bkashNumber}
                onChange={(e) => setBkashNumber(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">পেমেন্ট ধরন</label>
              <input
                type="text"
                required
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">কোষাধ্যক্ষের নাম *</label>
              <input
                type="text"
                required
                value={treasurerName}
                onChange={(e) => setTreasurerName(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">মোট সংগৃহীত অনুদান (৳)</label>
              <input
                type="number"
                min={0}
                value={totalCollected}
                onChange={(e) => setTotalCollected(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">লক্ষ্যমাত্রা (সদস্য সংখ্যা)</label>
              <input
                type="number"
                min={0}
                value={targetMembersCount}
                onChange={(e) => setTargetMembersCount(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">ফান্ড প্রেরণের নির্দেশনা *</label>
            <textarea
              rows={4}
              value={instructionText}
              onChange={(e) => setInstructionText(e.target.value)}
              placeholder="সদস্যদের জন্য ফান্ড প্রেরণের বিস্তারিত বার্তা..."
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#252B27] cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-[#075B3D]"
            />
            <span>সক্রিয় মাসিক ফান্ড হিসেবে প্রদর্শন করুন</span>
          </label>

          <div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? 'সংরক্ষণ হচ্ছে...' : editingId ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Monthly Financial Report Table */}
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#D9E4DA]">
          <h3 className="text-base font-bold text-[#075B3D]">মাসিক ফান্ড সংগ্রহ প্রতিবেদন</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#E8F0E9] text-xs text-[#747D76] border-b border-[#D9E4DA]">
              <tr>
                <th className="py-3 px-4">মাস</th>
                <th className="py-3 px-4 text-right">নির্ধারিত চাঁদা</th>
                <th className="py-3 px-4 text-right">যাচাইকৃত সংগ্রহ</th>
                <th className="py-3 px-4 text-right">যাচাইকৃত সদস্য</th>
                <th className="py-3 px-4 text-right">অপেক্ষমাণ</th>
                <th className="py-3 px-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9E4DA]">
              {monthlyFunds.map((fund) => {
                const pendingCount = payments.filter(
                  (p) => p.monthKey === fund.monthKey && p.status === 'pending'
                ).length;
                return (
                  <tr key={fund.id} className="hover:bg-[#E2EDE3]/60 transition-colors">
                    <td className="py-3 px-4 font-semibold text-[#252B27]">
                      {fund.monthLabel}
                      {fund.isActive && <span className="ml-2 text-xs text-[#075B3D]">(সক্রিয়)</span>}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#252B27]">
                      {toBengaliDigits(fund.contributionAmount)} ৳
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#075B3D] tabular-nums">
                      ৳ {formatBengaliAmount(fund.totalCollected)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#252B27]">
                      {toBengaliDigits(fund.verifiedCount)} জন
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-amber-700 font-semibold">
                      {toBengaliDigits(pendingCount)} টি
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => loadForEdit(fund)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#075B3D] hover:underline cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>সম্পাদনা</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// 2. Payment Records Panel
export const PaymentsPanel: React.FC<
  {
    payments: PaymentRecord[];
    monthlyFunds: MonthlyFund[];
    members: FoundingMember[];
  } & NotificationHelpers
> = ({ payments, monthlyFunds, members, onSuccess, onError, onRefresh }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState('');
  const [monthKey, setMonthKey] = useState(monthlyFunds[0]?.monthKey || '2026-12');
  const [amount, setAmount] = useState(String(monthlyFunds[0]?.contributionAmount || 100));
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [trxId, setTrxId] = useState('');
  const [status, setStatus] = useState<RecordStatus>('verified');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [filterMonth, setFilterMonth] = useState('all');
  const [filterMember, setFilterMember] = useState('');

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      if (filterMonth !== 'all' && p.monthKey !== filterMonth) return false;
      if (filterMember.trim() && !p.memberName.toLowerCase().includes(filterMember.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [payments, filterMonth, filterMember]);

  const totalFilteredVerified = useMemo(
    () =>
      filteredPayments
        .filter((p) => p.status === 'verified')
        .reduce((acc, p) => acc + Number(p.amount || 0), 0),
    [filteredPayments]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedFund = monthlyFunds.find((f) => f.monthKey === monthKey);
    const matchedMember = members.find((m) => m.name === memberName.trim());
    setSaving(true);
    try {
      await savePaymentRecord(
        {
          memberId: matchedMember?.id,
          memberName: memberName.trim(),
          monthKey,
          monthLabel: selectedFund?.monthLabel || monthKey,
          amount: Number(amount),
          paymentDate,
          trxId: trxId.trim(),
          status,
          notes: notes.trim() || undefined,
        },
        editingId || undefined
      );
      await onRefresh();
      setEditingId(null);
      setMemberName('');
      setTrxId('');
      setNotes('');
      onSuccess(editingId ? 'পেমেন্ট রেকর্ড আপডেট হয়েছে।' : 'নতুন পেমেন্ট রেকর্ড যুক্ত হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'পেমেন্ট সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (payment: PaymentRecord, nextStatus: RecordStatus) => {
    try {
      await updatePaymentStatus(payment, nextStatus);
      await onRefresh();
      onSuccess('পেমেন্টের অবস্থা হালনাগাদ করা হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'অবস্থা পরিবর্তন করা যায়নি।');
    }
  };

  const handleDelete = async (payment: PaymentRecord) => {
    try {
      await deletePaymentRecord(payment);
      await onRefresh();
      onSuccess('পেমেন্ট রেকর্ড মুছে ফেলা হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'মুছে ফেলা যায়নি।');
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 shadow-xs">
        <h3 className="text-lg font-bold text-[#075B3D] mb-4">
          {editingId ? 'পেমেন্ট রেকর্ড সম্পাদনা' : 'নতুন সদস্য পেমেন্ট রেকর্ড যোগ করুন'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">সদস্যের নাম *</label>
              <input
                type="text"
                required
                list="member-suggestions"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="সদস্যের নাম লিখুন বা বাছাই করুন"
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
              <datalist id="member-suggestions">
                {members.map((m) => (
                  <option key={m.id} value={m.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">মাস *</label>
              <select
                value={monthKey}
                onChange={(e) => setMonthKey(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              >
                {monthlyFunds.map((f) => (
                  <option key={f.id} value={f.monthKey}>
                    {f.monthLabel}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">পরিমাণ (টাকা) *</label>
              <input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">ট্রানজেকশন আইডি (TrxID) *</label>
              <input
                type="text"
                required
                minLength={4}
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">পেমেন্ট তারিখ *</label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">অবস্থা *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RecordStatus)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              >
                <option value="verified">যাচাইকৃত (গৃহীত)</option>
                <option value="pending">অপেক্ষমাণ</option>
                <option value="rejected">বাতিল</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60 transition-colors"
            >
              {saving ? 'সংরক্ষণ হচ্ছে...' : editingId ? 'আপডেট করুন' : 'পেমেন্ট সংরক্ষণ করুন'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setMemberName('');
                  setTrxId('');
                }}
                className="px-4 py-2 text-sm text-[#747D76] hover:text-[#252B27] cursor-pointer"
              >
                বাতিল
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Filters & Table */}
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#D9E4DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#075B3D]">পেমেন্ট রেকর্ড তালিকা</h3>
            <p className="text-xs text-[#747D76] mt-0.5 tabular-nums">
              ফিল্টারকৃত যাচাইকৃত মোট: {toBengaliDigits(totalFilteredVerified)} ৳
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-xs font-semibold text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30"
            >
              <option value="all">সকল মাস</option>
              {monthlyFunds.map((f) => (
                <option key={f.id} value={f.monthKey}>
                  {f.monthLabel}
                </option>
              ))}
            </select>
            <input
              type="search"
              value={filterMember}
              onChange={(e) => setFilterMember(e.target.value)}
              placeholder="সদস্যের নাম ফিল্টার..."
              className="px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-xs text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30"
            />
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#747D76]">
            কোনো পেমেন্ট রেকর্ড পাওয়া যায়নি।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#E8F0E9] text-xs text-[#747D76] border-b border-[#D9E4DA]">
                <tr>
                  <th className="py-3 px-4">সদস্য</th>
                  <th className="py-3 px-4">মাস</th>
                  <th className="py-3 px-4">TrxID</th>
                  <th className="py-3 px-4">তারিখ</th>
                  <th className="py-3 px-4 text-right">পরিমাণ</th>
                  <th className="py-3 px-4">অবস্থা</th>
                  <th className="py-3 px-4 text-right">ব্যবস্থাপনা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E4DA]">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#E2EDE3]/60 transition-colors">
                    <td className="py-3 px-4 font-semibold text-[#252B27]">{p.memberName}</td>
                    <td className="py-3 px-4 text-[#747D76]">{p.monthLabel}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#252B27]">{p.trxId}</td>
                    <td className="py-3 px-4 text-xs tabular-nums text-[#747D76]">{p.paymentDate}</td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#252B27]">
                      {toBengaliDigits(p.amount)} ৳
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      {p.status === 'verified' && <span className="text-[#075B3D]">যাচাইকৃত</span>}
                      {p.status === 'pending' && <span className="text-amber-700">অপেক্ষমাণ</span>}
                      {p.status === 'rejected' && <span className="text-red-700">বাতিল</span>}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {p.status !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(p, 'verified')}
                            title="যাচাইকৃত হিসেবে চিহ্নিত করুন"
                            className="p-1.5 text-[#075B3D] hover:bg-[#E2EDE3] rounded cursor-pointer transition-colors"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {p.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(p, 'rejected')}
                            title="বাতিল করুন"
                            className="p-1.5 text-amber-700 hover:bg-amber-50 rounded cursor-pointer transition-colors"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(p.id);
                            setMemberName(p.memberName);
                            setMonthKey(p.monthKey);
                            setAmount(String(p.amount));
                            setPaymentDate(p.paymentDate);
                            setTrxId(p.trxId);
                            setStatus(p.status);
                            setNotes(p.notes || '');
                          }}
                          title="সম্পাদনা"
                          className="p-1.5 text-[#747D76] hover:text-[#252B27] hover:bg-[#E2EDE3] rounded cursor-pointer transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          title="মুছে ফেলুন"
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// 3. Donation Records Panel
export const DonationsPanel: React.FC<{ donations: DonationRecord[] } & NotificationHelpers> = ({
  donations,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [donorName, setDonorName] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bKash (Send Money)');
  const [trxId, setTrxId] = useState('');
  const [purpose, setPurpose] = useState('মানবসেবা তহবিল');
  const [donationDate, setDonationDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveDonationRecord({
        donorName: donorName.trim(),
        amount: Number(amount),
        method,
        trxId: trxId.trim() || undefined,
        purpose,
        donationDate,
        status: 'verified',
      });
      await onRefresh();
      setDonorName('');
      setAmount('');
      setTrxId('');
      onSuccess('অনুদান রেকর্ড যুক্ত হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 shadow-xs">
        <h3 className="text-lg font-bold text-[#075B3D] mb-4">নতুন অনুদান নথিভুক্ত করুন</h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">দাতার নাম *</label>
            <input
              type="text"
              required
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">পরিমাণ (৳) *</label>
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">TrxID</label>
            <input
              type="text"
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">তারিখ *</label>
            <input
              type="date"
              required
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm tabular-nums text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors"
          >
            {saving ? 'সংরক্ষণ...' : 'যুক্ত করুন'}
          </button>
        </form>
      </div>

      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#D9E4DA]">
          <h3 className="text-base font-bold text-[#075B3D]">অনুদান তালিকা</h3>
        </div>
        {donations.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#747D76]">কোনো অনুদান রেকর্ড নেই।</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#E8F0E9] text-xs text-[#747D76] border-b border-[#D9E4DA]">
                <tr>
                  <th className="py-3 px-4">দাতা</th>
                  <th className="py-3 px-4">খাত ও মাধ্যম</th>
                  <th className="py-3 px-4">TrxID / ফোন</th>
                  <th className="py-3 px-4 text-right">পরিমাণ</th>
                  <th className="py-3 px-4">অবস্থা</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E4DA]">
                {donations.map((d) => (
                  <tr key={d.id} className="hover:bg-[#E2EDE3]/60 transition-colors">
                    <td className="py-3 px-4 font-semibold text-[#252B27]">{d.donorName}</td>
                    <td className="py-3 px-4 text-xs text-[#747D76]">
                      {d.purpose || 'মানবসেবা'} · {d.method}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#252B27]">
                      {d.trxId || '—'} {d.phone ? `(${d.phone})` : ''}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#252B27]">
                      {toBengaliDigits(d.amount)} ৳
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      {d.status === 'verified' ? (
                        <span className="text-[#075B3D]">যাচাইকৃত</span>
                      ) : d.status === 'rejected' ? (
                        <span className="text-red-700">বাতিল</span>
                      ) : (
                        <span className="text-amber-700">অপেক্ষমাণ</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {d.status !== 'verified' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await updateDonationStatus(d.id, 'verified');
                            await onRefresh();
                            onSuccess('অনুদান যাচাইকৃত হয়েছে।');
                          }}
                          className="text-xs font-semibold text-[#075B3D] hover:underline cursor-pointer"
                        >
                          নিশ্চিত করুন
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDonationRecord(d.id);
                          await onRefresh();
                          onSuccess('অনুদান রেকর্ড মুছে ফেলা হয়েছে।');
                        }}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        মুছুন
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// 4. Contact Messages Panel
export const ContactMessagesPanel: React.FC<{ messages: ContactMessage[] } & NotificationHelpers> = ({
  messages,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const handleStatus = async (id: string, status: ContactStatus) => {
    try {
      await updateContactMessageStatus(id, status);
      await onRefresh();
      onSuccess('বার্তার অবস্থা হালনাগাদ হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'হালনাগাদ করা যায়নি।');
    }
  };

  return (
    <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-xs">
      <div className="p-5 border-b border-[#D9E4DA]">
        <h3 className="text-base font-bold text-[#075B3D]">ভিজিটরদের পাঠানো বার্তা</h3>
      </div>
      {messages.length === 0 ? (
        <div className="p-10 text-center text-sm text-[#747D76]">এখনো কোনো বার্তা আসেনি।</div>
      ) : (
        <div className="divide-y divide-[#D9E4DA]">
          {messages.map((m) => (
            <div key={m.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#E2EDE3]/60 transition-colors">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#075B3D] text-sm">{m.name}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#747D76]">{m.phone}</span>
                  <span aria-hidden="true">·</span>
                  <span className={m.status === 'unread' ? 'text-amber-700 font-semibold' : 'text-[#075B3D]'}>
                    {m.status === 'unread' ? 'অপঠিত' : m.status === 'replied' ? 'উত্তর দেওয়া হয়েছে' : 'পঠিত'}
                  </span>
                </div>
                <p className="text-sm text-[#252B27] whitespace-pre-line">{m.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs">
                {m.status === 'unread' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(m.id, 'read')}
                    className="px-3 py-1.5 bg-[#E8F0E9] hover:bg-[#E2EDE3] border border-[#D9E4DA] text-[#075B3D] font-semibold rounded-lg cursor-pointer transition-colors"
                  >
                    পঠিত চিহ্নিত করুন
                  </button>
                )}
                {m.status !== 'replied' && (
                  <button
                    type="button"
                    onClick={() => handleStatus(m.id, 'replied')}
                    className="px-3 py-1.5 bg-[#075B3D] hover:bg-[#13834D] text-white font-semibold rounded-lg cursor-pointer transition-colors"
                  >
                    উত্তর সম্পন্ন
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await deleteContactMessage(m.id);
                    await onRefresh();
                    onSuccess('বার্তা মুছে ফেলা হয়েছে।');
                  }}
                  className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 5. Website Settings Panel
export const WebsiteSettingsPanel: React.FC<{ settings: WebsiteSettings } & NotificationHelpers> = ({
  settings,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveWebsiteSettings({
        orgNameBn: form.orgNameBn,
        orgNameEn: form.orgNameEn,
        tagline: form.tagline,
        heroTitle: form.heroTitle,
        heroSubtitle: form.heroSubtitle,
        aboutText: form.aboutText,
        establishedDate: form.establishedDate,
        addressBn: form.addressBn,
        addressEn: form.addressEn,
        postalCode: form.postalCode,
        facebookUrl: form.facebookUrl,
        bkashNumber: form.bkashNumber,
        logoUrl: form.logoUrl,
        seeded: true,
      });
      await onRefresh();
      onSuccess('ওয়েবসাইট সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'সেটিংস সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 space-y-5 shadow-xs">
      <h3 className="text-lg font-bold text-[#075B3D]">ওয়েবসাইট ও ব্র্যান্ডিং সেটিংস</h3>

      <ImageUploadField
        label="ফাউন্ডেশনের লোগো (URL বা ফাইল আপলোড)"
        value={form.logoUrl || ''}
        onChange={(url) => setForm((f) => ({ ...f, logoUrl: url }))}
        folder="branding"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#252B27] mb-1">সংগঠনের নাম (বাংলা)</label>
          <input
            type="text"
            required
            value={form.orgNameBn}
            onChange={(e) => setForm((f) => ({ ...f, orgNameBn: e.target.value }))}
            className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#252B27] mb-1">Organization Name (English)</label>
          <input
            type="text"
            required
            value={form.orgNameEn}
            onChange={(e) => setForm((f) => ({ ...f, orgNameEn: e.target.value }))}
            className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#252B27] mb-1">ট্যাগলাইন</label>
          <input
            type="text"
            required
            value={form.tagline}
            onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
            className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#252B27] mb-1">অফিশিয়াল বিকাশ নম্বর</label>
          <input
            type="text"
            required
            value={form.bkashNumber}
            onChange={(e) => setForm((f) => ({ ...f, bkashNumber: e.target.value }))}
            className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#252B27] mb-1">হিরো শিরোনাম</label>
        <input
          type="text"
          required
          value={form.heroTitle}
          onChange={(e) => setForm((f) => ({ ...f, heroTitle: e.target.value }))}
          className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#252B27] mb-1">হিরো উপ-শিরোনাম</label>
        <textarea
          rows={2}
          required
          value={form.heroSubtitle}
          onChange={(e) => setForm((f) => ({ ...f, heroSubtitle: e.target.value }))}
          className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#252B27] mb-1">আমাদের সম্পর্কে বিবরণ</label>
        <textarea
          rows={5}
          required
          value={form.aboutText}
          onChange={(e) => setForm((f) => ({ ...f, aboutText: e.target.value }))}
          className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#252B27] mb-1">ঠিকানা (বাংলা)</label>
          <input
            type="text"
            required
            value={form.addressBn}
            onChange={(e) => setForm((f) => ({ ...f, addressBn: e.target.value }))}
            className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#252B27] mb-1">পোস্টাল কোড</label>
          <input
            type="text"
            required
            value={form.postalCode}
            onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
            className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm font-mono text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#252B27] mb-1">ফেসবুক পেজ URL</label>
          <input
            type="url"
            required
            value={form.facebookUrl}
            onChange={(e) => setForm((f) => ({ ...f, facebookUrl: e.target.value }))}
            className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60 transition-colors"
      >
        {saving ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সংরক্ষণ করুন'}
      </button>
    </form>
  );
};
