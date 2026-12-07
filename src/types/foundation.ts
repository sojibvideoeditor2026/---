export type MemberStatus = 'active' | 'founding' | 'inactive';
export type RecordStatus = 'pending' | 'verified' | 'rejected';
export type NoticeCategory = 'general' | 'monthly_fund' | 'meeting' | 'emergency';
export type ContactStatus = 'unread' | 'read' | 'replied';

export type GalleryCategory =
  | 'মানবসেবা'
  | 'বৃক্ষরোপণ'
  | 'শীতবস্ত্র বিতরণ'
  | 'রক্তদান'
  | 'সামাজিক কার্যক্রম'
  | 'অন্যান্য';

export interface FoundingMember {
  id: string;
  name: string;
  joiningDate: string;
  status: MemberStatus;
  roleLabel?: string;
  photoUrl?: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommitteeMember {
  id: string;
  name: string;
  designation: string;
  responsibility: string;
  photoUrl?: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MonthlyFund {
  id: string;
  monthKey: string;
  monthLabel: string;
  contributionAmount: number;
  bkashNumber: string;
  paymentType: string;
  instructionText: string;
  treasurerName: string;
  treasurerTitle: string;
  isActive: boolean;
  totalCollected: number;
  verifiedCount: number;
  targetMembersCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  id: string;
  memberId?: string;
  memberName: string;
  monthKey: string;
  monthLabel: string;
  amount: number;
  paymentDate: string;
  trxId: string;
  status: RecordStatus;
  notes?: string;
  submittedByUid?: string;
  verifiedByUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DonationRecord {
  id: string;
  donorName: string;
  phone?: string;
  amount: number;
  method: string;
  trxId?: string;
  donationDate: string;
  purpose?: string;
  status: RecordStatus;
  notes?: string;
  submittedByUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Activity {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  imageUrl?: string;
  location?: string;
  dateLabel?: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: NoticeCategory;
  noticeDate: string;
  isPinned: boolean;
  publishedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption?: string;
  dateLabel?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  message: string;
  status: ContactStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WebsiteSettings {
  id: string;
  orgNameBn: string;
  orgNameEn: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  establishedDate: string;
  addressBn: string;
  addressEn?: string;
  postalCode: string;
  facebookUrl: string;
  bkashNumber: string;
  logoUrl?: string;
  seeded?: boolean;
  updatedAt?: unknown;
}

export interface AdminUserRecord {
  id: string;
  uid: string;
  email: string;
  displayName?: string;
  role: 'super_admin' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}
