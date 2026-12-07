import React, { useState } from 'react';
import { Edit3, Pin, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { toBengaliDigits } from '../../lib/validation';
import {
  deleteActivity,
  deleteCommitteeMember,
  deleteFoundingMember,
  deleteGalleryItem,
  deleteNotice,
  saveActivity,
  saveCommitteeMember,
  saveFoundingMember,
  saveGalleryItem,
  saveNotice,
  syncOfficialFoundingMembers,
} from '../../services/foundationService';
import {
  Activity,
  CommitteeMember,
  FoundingMember,
  GalleryCategory,
  GalleryItem,
  MemberStatus,
  Notice,
  NoticeCategory,
} from '../../types/foundation';
import { ImageUploadField } from './ImageUploadField';

interface NotificationHelpers {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
  onRefresh: () => Promise<void>;
}

// 1. Founding Members Panel
export const FoundingMembersPanel: React.FC<{ members: FoundingMember[] } & NotificationHelpers> = ({
  members,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [joiningDate, setJoiningDate] = useState('২৩ অক্টোবর ২০২৬');
  const [status, setStatus] = useState<MemberStatus>('founding');
  const [roleLabel, setRoleLabel] = useState('প্রতিষ্ঠাকালীন সদস্য');
  const [photoUrl, setPhotoUrl] = useState('');
  const [order, setOrder] = useState(String(members.length + 1));
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const reset = () => {
    setEditingId(null);
    setName('');
    setJoiningDate('২৩ অক্টোবর ২০২৬');
    setStatus('founding');
    setRoleLabel('প্রতিষ্ঠাকালীন সদস্য');
    setPhotoUrl('');
    setOrder(String(members.length + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveFoundingMember(
        {
          name: name.trim(),
          joiningDate: joiningDate.trim(),
          status,
          roleLabel: roleLabel.trim() || undefined,
          photoUrl: photoUrl.trim() || undefined,
          order: Number(order) || 1,
        },
        editingId || undefined
      );
      await onRefresh();
      reset();
      onSuccess(editingId ? 'সদস্যের তথ্য হালনাগাদ হয়েছে।' : 'নতুন সদস্য যুক্ত হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 shadow-xs">
        <h3 className="text-lg font-bold text-[#075B3D] mb-4">
          {editingId ? 'সদস্যের তথ্য সম্পাদনা' : 'নতুন প্রতিষ্ঠাকালীন / সাধারণ সদস্য যোগ করুন'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">সদস্যের নাম *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">যোগদানের তারিখ *</label>
              <input
                type="text"
                required
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">সদস্যের ধরন *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MemberStatus)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              >
                <option value="founding">প্রতিষ্ঠাকালীন সদস্য</option>
                <option value="active">সক্রিয় সদস্য</option>
                <option value="inactive">অস্থায়ীভাবে নিষ্ক্রিয়</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">ক্রম নম্বর</label>
              <input
                type="number"
                min={1}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">পদবি / পরিচয়</label>
              <input
                type="text"
                value={roleLabel}
                onChange={(e) => setRoleLabel(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <ImageUploadField
              label="প্রোফাইল ছবি (ঐচ্ছিক)"
              value={photoUrl}
              onChange={setPhotoUrl}
              folder="members"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-60 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? 'সংরক্ষণ হচ্ছে...' : editingId ? 'হালনাগাদ করুন' : 'সদস্য যোগ করুন'}</span>
            </button>
            {editingId && (
              <button type="button" onClick={reset} className="text-sm text-[#747D76] hover:text-[#252B27] hover:underline cursor-pointer">
                বাতিল
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#D9E4DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#075B3D]">
            সদস্য তালিকা ({toBengaliDigits(members.length)} জন)
          </h3>
          <button
            type="button"
            disabled={syncing}
            onClick={async () => {
              setSyncing(true);
              try {
                await syncOfficialFoundingMembers();
                await onRefresh();
                onSuccess('১৯ জন প্রতিষ্ঠাকালীন সদস্যের অফিশিয়াল তালিকা ডাটাবেসে আপডেট হয়েছে।');
              } catch (err) {
                onError(err instanceof Error ? err.message : 'তালিকা আপডেট করা যায়নি।');
              } finally {
                setSyncing(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#E8F0E9] hover:bg-[#E2EDE3] border border-[#D9E4DA] text-[#075B3D] text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60 whitespace-nowrap transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{syncing ? 'আপডেট হচ্ছে...' : '১৯ জন প্রতিষ্ঠাকালীন সদস্য সিঙ্ক করুন'}</span>
          </button>
        </div>
        <div className="divide-y divide-[#D9E4DA]">
          {members.map((m, idx) => (
            <div key={m.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#E2EDE3]/60 transition-colors">
              <div>
                <p className="font-bold text-[#252B27]">
                  {toBengaliDigits(m.order || idx + 1)}. {m.name}
                </p>
                <p className="text-xs text-[#747D76]">
                  {m.roleLabel || m.status} · যোগদান: {toBengaliDigits(m.joiningDate)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(m.id);
                    setName(m.name);
                    setJoiningDate(m.joiningDate);
                    setStatus(m.status);
                    setRoleLabel(m.roleLabel || '');
                    setPhotoUrl(m.photoUrl || '');
                    setOrder(String(m.order));
                  }}
                  className="p-1.5 text-[#075B3D] hover:bg-[#E2EDE3] rounded cursor-pointer transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteFoundingMember(m.id);
                    await onRefresh();
                    onSuccess('সদস্য মুছে ফেলা হয়েছে।');
                  }}
                  className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// 2. Executive Committee Panel
export const CommitteePanel: React.FC<{ committee: CommitteeMember[] } & NotificationHelpers> = ({
  committee,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [responsibility, setResponsibility] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [order, setOrder] = useState(String(committee.length + 1));
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setName('');
    setDesignation('');
    setResponsibility('');
    setPhotoUrl('');
    setOrder(String(committee.length + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCommitteeMember(
        {
          name: name.trim(),
          designation: designation.trim(),
          responsibility: responsibility.trim(),
          photoUrl: photoUrl.trim() || undefined,
          order: Number(order) || 1,
        },
        editingId || undefined
      );
      await onRefresh();
      reset();
      onSuccess(editingId ? 'কার্যনির্বাহী সদস্য হালনাগাদ হয়েছে।' : 'নতুন কার্যনির্বাহী সদস্য যুক্ত হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 shadow-xs">
        <h3 className="text-lg font-bold text-[#075B3D] mb-4">
          {editingId ? 'কার্যনির্বাহী সদস্য সম্পাদনা' : 'কার্যনির্বাহী পরিষদে নতুন সদস্য যুক্ত করুন'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">নাম *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">পদবি *</label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">ক্রম</label>
              <input
                type="number"
                min={1}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">দায়িত্বের বিবরণ *</label>
            <textarea
              rows={2}
              required
              value={responsibility}
              onChange={(e) => setResponsibility(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>

          <ImageUploadField
            label="সদস্যের ছবি (ঐচ্ছিক)"
            value={photoUrl}
            onChange={setPhotoUrl}
            folder="committee"
          />

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors"
            >
              {saving ? 'সংরক্ষণ হচ্ছে...' : editingId ? 'হালনাগাদ করুন' : 'যুক্ত করুন'}
            </button>
            {editingId && (
              <button type="button" onClick={reset} className="text-sm text-[#747D76] hover:text-[#252B27] hover:underline cursor-pointer">
                বাতিল
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl divide-y divide-[#D9E4DA] shadow-xs overflow-hidden">
        {committee.map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#E2EDE3]/60 transition-colors">
            <div>
              <p className="text-xs font-bold text-[#9c7b14]">{c.designation}</p>
              <p className="font-bold text-[#252B27]">{c.name}</p>
              <p className="text-xs text-[#747D76] mt-0.5">{c.responsibility}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(c.id);
                  setName(c.name);
                  setDesignation(c.designation);
                  setResponsibility(c.responsibility);
                  setPhotoUrl(c.photoUrl || '');
                  setOrder(String(c.order));
                }}
                className="p-1.5 text-[#075B3D] hover:bg-[#E2EDE3] rounded cursor-pointer transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteCommitteeMember(c.id);
                  await onRefresh();
                  onSuccess('কার্যনির্বাহী সদস্য মুছে ফেলা হয়েছে।');
                }}
                className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. Activities Panel
export const ActivitiesPanel: React.FC<{ activities: Activity[] } & NotificationHelpers> = ({
  activities,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('মানবসেবা');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [location, setLocation] = useState('সিংগাবরুনা, শ্রীবরদী, শেরপুর');
  const [dateLabel, setDateLabel] = useState('');
  const [order, setOrder] = useState(String(activities.length + 1));
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setCategory('মানবসেবা');
    setShortDescription('');
    setFullDescription('');
    setImageUrl('');
    setLocation('সিংগাবরুনা, শ্রীবরদী, শেরপুর');
    setDateLabel('');
    setOrder(String(activities.length + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveActivity(
        {
          title: title.trim(),
          category: category.trim(),
          shortDescription: shortDescription.trim(),
          fullDescription: fullDescription.trim() || shortDescription.trim(),
          imageUrl: imageUrl.trim() || undefined,
          location: location.trim() || undefined,
          dateLabel: dateLabel.trim() || undefined,
          order: Number(order) || 1,
        },
        editingId || undefined
      );
      await onRefresh();
      reset();
      onSuccess(editingId ? 'কার্যক্রম হালনাগাদ হয়েছে।' : 'নতুন কার্যক্রম যুক্ত হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 shadow-xs">
        <h3 className="text-lg font-bold text-[#075B3D] mb-4">
          {editingId ? 'কার্যক্রম সম্পাদনা করুন' : 'নতুন কার্যক্রম যোগ করুন'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">শিরোনাম *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">বিভাগ *</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">ক্রম</label>
              <input
                type="number"
                min={1}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">স্থান</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">সময়কাল / ধরন</label>
              <input
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                placeholder="যেমন: শীতকালীন কর্মসূচি"
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">সংক্ষিপ্ত বিবরণ *</label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">বিস্তারিত বিবরণ *</label>
            <textarea
              rows={3}
              required
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>

          <ImageUploadField
            label="কার্যক্রমের ছবি (URL বা আপলোড)"
            value={imageUrl}
            onChange={setImageUrl}
            folder="activities"
          />

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors"
            >
              {saving ? 'সংরক্ষণ হচ্ছে...' : editingId ? 'হালনাগাদ করুন' : 'কার্যক্রম যোগ করুন'}
            </button>
            {editingId && (
              <button type="button" onClick={reset} className="text-sm text-[#747D76] hover:text-[#252B27] hover:underline cursor-pointer">
                বাতিল
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl divide-y divide-[#D9E4DA] shadow-xs overflow-hidden">
        {activities.map((a) => (
          <div key={a.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#E2EDE3]/60 transition-colors">
            <div>
              <p className="text-xs text-[#075B3D] font-semibold">{a.category}</p>
              <p className="font-bold text-[#252B27]">{a.title}</p>
              <p className="text-xs text-[#747D76] line-clamp-1">{a.shortDescription}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(a.id);
                  setTitle(a.title);
                  setCategory(a.category);
                  setShortDescription(a.shortDescription);
                  setFullDescription(a.fullDescription);
                  setImageUrl(a.imageUrl || '');
                  setLocation(a.location || '');
                  setDateLabel(a.dateLabel || '');
                  setOrder(String(a.order));
                }}
                className="p-1.5 text-[#075B3D] hover:bg-[#E2EDE3] rounded cursor-pointer transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteActivity(a.id);
                  await onRefresh();
                  onSuccess('কার্যক্রম মুছে ফেলা হয়েছে।');
                }}
                className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 4. Notices Panel
export const NoticesPanel: React.FC<{ notices: Notice[] } & NotificationHelpers> = ({
  notices,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('general');
  const [noticeDate, setNoticeDate] = useState(() => new Date().toLocaleDateString('bn-BD'));
  const [publishedBy, setPublishedBy] = useState('আল-মুবাশশির ফাউন্ডেশন');
  const [isPinned, setIsPinned] = useState(false);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setCategory('general');
    setNoticeDate(new Date().toLocaleDateString('bn-BD'));
    setPublishedBy('আল-মুবাশশির ফাউন্ডেশন');
    setIsPinned(false);
    setContent('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveNotice(
        {
          title: title.trim(),
          category,
          noticeDate: noticeDate.trim(),
          publishedBy: publishedBy.trim() || undefined,
          isPinned,
          content: content.trim(),
        },
        editingId || undefined
      );
      await onRefresh();
      reset();
      onSuccess(editingId ? 'নোটিশ হালনাগাদ হয়েছে।' : 'নতুন নোটিশ প্রকাশিত হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 shadow-xs">
        <h3 className="text-lg font-bold text-[#075B3D] mb-4">
          {editingId ? 'নোটিশ সম্পাদনা করুন' : 'নতুন নোটিশ প্রকাশ করুন'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#252B27] mb-1">নোটিশ শিরোনাম *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">বিভাগ *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              >
                <option value="general">সাধারণ বিজ্ঞপ্তি</option>
                <option value="monthly_fund">মাসিক ফান্ড ঘোষণা</option>
                <option value="meeting">সভা ও মিটিং</option>
                <option value="emergency">জরুরি বিজ্ঞপ্তি</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">তারিখ *</label>
              <input
                type="text"
                required
                value={noticeDate}
                onChange={(e) => setNoticeDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">প্রকাশক</label>
              <input
                type="text"
                value={publishedBy}
                onChange={(e) => setPublishedBy(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">নোটিশের বিস্তারিত *</label>
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#252B27] cursor-pointer">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="rounded border-[#075B3D]"
            />
            <span>গুরুত্বপূর্ণ নোটিশ হিসেবে পিন করুন</span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors"
            >
              {saving ? 'প্রকাশ হচ্ছে...' : editingId ? 'হালনাগাদ করুন' : 'নোটিশ প্রকাশ করুন'}
            </button>
            {editingId && (
              <button type="button" onClick={reset} className="text-sm text-[#747D76] hover:text-[#252B27] hover:underline cursor-pointer">
                বাতিল
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl divide-y divide-[#D9E4DA] shadow-xs overflow-hidden">
        {notices.map((n) => (
          <div key={n.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#E2EDE3]/60 transition-colors">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#075B3D] font-semibold">
                {n.isPinned && <Pin className="w-3.5 h-3.5 text-[#D4AF37]" />}
                <span>{n.noticeDate}</span>
              </div>
              <p className="font-bold text-[#252B27]">{n.title}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(n.id);
                  setTitle(n.title);
                  setCategory(n.category);
                  setNoticeDate(n.noticeDate);
                  setPublishedBy(n.publishedBy || '');
                  setIsPinned(n.isPinned);
                  setContent(n.content);
                }}
                className="p-1.5 text-[#075B3D] hover:bg-[#E2EDE3] rounded cursor-pointer transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteNotice(n.id);
                  await onRefresh();
                  onSuccess('নোটিশ মুছে ফেলা হয়েছে।');
                }}
                className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 5. Photo Gallery Panel
export const GalleryPanel: React.FC<{ gallery: GalleryItem[] } & NotificationHelpers> = ({
  gallery,
  onSuccess,
  onError,
  onRefresh,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('মানবসেবা');
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [saving, setSaving] = useState(false);

  const categories: GalleryCategory[] = [
    'মানবসেবা',
    'বৃক্ষরোপণ',
    'শীতবস্ত্র বিতরণ',
    'রক্তদান',
    'সামাজিক কার্যক্রম',
    'অন্যান্য',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) {
      onError('ছবির লিংক দিন অথবা ফাইল আপলোড করুন।');
      return;
    }
    setSaving(true);
    try {
      await saveGalleryItem({
        title: title.trim(),
        category,
        imageUrl: imageUrl.trim(),
        caption: caption.trim() || undefined,
        dateLabel: dateLabel.trim() || undefined,
      });
      await onRefresh();
      setTitle('');
      setImageUrl('');
      setCaption('');
      setDateLabel('');
      onSuccess('গ্যালারিতে নতুন ছবি যুক্ত হয়েছে।');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 shadow-xs">
        <h3 className="text-lg font-bold text-[#075B3D] mb-4">ফটো গ্যালারিতে ছবি যোগ করুন</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">ছবির শিরোনাম *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">বিভাগ *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#252B27] mb-1">তারিখ / মাস</label>
              <input
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                placeholder="ডিসেম্বর ২০২৬"
                className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          <ImageUploadField
            label="ছবি আপলোড বা URL *"
            value={imageUrl}
            onChange={setImageUrl}
            folder="gallery"
          />

          <div>
            <label className="block text-xs font-semibold text-[#252B27] mb-1">ক্যাপশন</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full px-3 py-2 bg-[#E8F0E9]/80 border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg cursor-pointer transition-colors"
          >
            {saving ? 'আপলোড হচ্ছে...' : 'গ্যালারিতে যুক্ত করুন'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.map((g) => (
          <div
            key={g.id}
            className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-xl overflow-hidden flex flex-col shadow-xs transition-colors duration-200"
          >
            <div className="aspect-[4/3] bg-[#E8F0E9] overflow-hidden">
              <img
                src={g.imageUrl}
                alt={g.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-[#075B3D] font-semibold">{g.category}</p>
                <p className="text-sm font-bold text-[#252B27] truncate">{g.title}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteGalleryItem(g.id);
                  await onRefresh();
                  onSuccess('ছবি মুছে ফেলা হয়েছে।');
                }}
                className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer shrink-0 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
