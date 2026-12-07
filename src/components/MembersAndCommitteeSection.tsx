import React, { useMemo, useState } from 'react';
import { Award, Search, UserCheck } from 'lucide-react';
import { toBengaliDigits } from '../lib/validation';
import { CommitteeMember, FoundingMember, MemberStatus } from '../types/foundation';

interface MembersAndCommitteeSectionProps {
  committee: CommitteeMember[];
  members: FoundingMember[];
}

const STATUS_LABELS: Record<MemberStatus, string> = {
  founding: 'প্রতিষ্ঠাকালীন সদস্য',
  active: 'সক্রিয় সদস্য',
  inactive: 'অস্থায়ীভাবে নিষ্ক্রিয়',
};

export const MembersAndCommitteeSection: React.FC<MembersAndCommitteeSectionProps> = ({
  committee,
  members,
}) => {
  const [memberQuery, setMemberQuery] = useState('');
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.roleLabel && m.roleLabel.toLowerCase().includes(q)) ||
        m.joiningDate.toLowerCase().includes(q)
    );
  }, [members, memberQuery]);

  return (
    <div id="members">
      {/* Executive Committee */}
      <section className="py-16 lg:py-24 bg-[#E8F0E9] border-b border-[#D9E4DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-2">
              নেতৃত্ব ও পরিচালনা পরিষদ
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#075B3D]">
              আল-মুবাশশির ফাউন্ডেশনের কার্যনির্বাহী পরিষদ
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {committee.map((person, index) => {
              const showPhoto = person.photoUrl && !failedPhotos[`comm_${person.id}`];
              return (
                <article
                  key={person.id}
                  className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] hover:border-[#D4AF37] rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all duration-200 flex flex-col"
                >
                  <div className="h-1.5 bg-gradient-to-r from-[#075B3D] to-[#D4AF37]" />
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-xl bg-[#075B3D] text-white flex items-center justify-center shrink-0 overflow-hidden border border-[#D4AF37]/40">
                        {showPhoto ? (
                          <img
                            src={person.photoUrl}
                            alt={person.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedPhotos((prev) => ({ ...prev, [`comm_${person.id}`]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xl font-bold text-[#D4AF37]">
                            {person.name.slice(0, 1)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#9c7b14] tracking-wide mb-1">
                          {person.designation}
                        </p>
                        <h3 className="text-xl font-bold text-[#252B27] truncate">
                          {person.name}
                        </h3>
                        <p className="text-xs text-[#747D76] mt-0.5 tabular-nums">
                          পদক্রম {toBengaliDigits(index + 1)}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#D9E4DA]">
                      <p className="text-xs font-semibold text-[#075B3D] mb-1">দায়িত্ব</p>
                      <p className="text-sm text-[#747D76] leading-relaxed">
                        {person.responsibility}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Founding Members */}
      <section className="py-16 lg:py-24 bg-[#E8F0E9] border-b border-[#D9E4DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#075B3D] mb-2">
                যাঁদের হাত ধরে যাত্রা শুরু · মোট সদস্য: {toBengaliDigits(members.length)} জন
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#075B3D]">
                প্রতিষ্ঠাকালীন সদস্যবৃন্দ
              </h2>
              <p className="text-sm text-[#747D76] mt-2 max-w-xl">
                সদস্যদের ব্যক্তিগত গোপনীয়তা ও নিরাপত্তা রক্ষার্থে এখানে কেবল নাম, যোগদানের তারিখ ও সদস্যপদ প্রদর্শিত হয়।
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#747D76] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                placeholder="সদস্যের নাম খুঁজুন..."
                aria-label="সদস্য খুঁজুন"
                className="w-full pl-10 pr-4 py-2.5 bg-[#F0F5EF] border border-[#D9E4DA] rounded-lg text-sm text-[#252B27] placeholder:text-[#747D76] focus:outline-none focus:ring-2 focus:ring-[#075B3D]/30 focus:border-[#075B3D]"
              />
            </div>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-10 text-center shadow-xs">
              <UserCheck className="w-8 h-8 text-[#075B3D]/50 mx-auto mb-3" />
              <p className="text-sm font-medium text-[#747D76]">
                খোঁজার সাথে কোনো সদস্যের তথ্য মেলেনি।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredMembers.map((member, idx) => {
                const showPhoto = member.photoUrl && !failedPhotos[`mem_${member.id}`];
                const serialBn = toBengaliDigits(member.order || idx + 1);
                return (
                  <article
                    key={member.id}
                    className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] hover:border-[#D4AF37] rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all duration-200 flex flex-col"
                  >
                    <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
                    <div className="p-5 flex items-start gap-4 flex-1">
                      <div className="w-14 h-14 rounded-full bg-[#E8F0E9] border-2 border-[#D4AF37]/60 flex items-center justify-center shrink-0 overflow-hidden">
                        {showPhoto ? (
                          <img
                            src={member.photoUrl}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedPhotos((prev) => ({ ...prev, [`mem_${member.id}`]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-lg font-bold text-[#075B3D]">
                            {serialBn}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                          <span className="inline-flex items-center gap-1 text-[#075B3D] truncate">
                            <Award className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                            <span className="truncate">
                              {member.roleLabel || STATUS_LABELS[member.status]}
                            </span>
                          </span>
                          <span className="text-[#9c7b14] tabular-nums shrink-0">
                            নং {serialBn}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#252B27] leading-snug">
                          {member.name}
                        </h3>
                        <p className="text-xs text-[#747D76] pt-0.5 tabular-nums">
                          যোগদান: {toBengaliDigits(member.joiningDate)}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
