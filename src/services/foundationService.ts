import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_ACTIVITIES,
  INITIAL_COMMITTEE,
  INITIAL_FOUNDING_MEMBERS,
  INITIAL_GALLERY,
  INITIAL_MONTHLY_FUNDS,
  INITIAL_NOVEMBER_FUND,
  INITIAL_NOTICES,
  INITIAL_WEBSITE_SETTINGS,
} from '../data/initialFoundationData';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { BLUEPRINT_LIMITS, generateSafeDocId, sanitizeText } from '../lib/validation';
import {
  Activity,
  AdminUserRecord,
  CommitteeMember,
  ContactMessage,
  ContactStatus,
  DonationRecord,
  FoundingMember,
  GalleryItem,
  MonthlyFund,
  Notice,
  PaymentRecord,
  RecordStatus,
  WebsiteSettings,
} from '../types/foundation';

export interface PublicFoundationData {
  settings: WebsiteSettings;
  members: FoundingMember[];
  committee: CommitteeMember[];
  monthlyFunds: MonthlyFund[];
  activities: Activity[];
  notices: Notice[];
  gallery: GalleryItem[];
  fromFirestore: boolean;
}

export async function checkIsAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncSignedInUserProfile(): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: sanitizeText(user.displayName || 'সদস্য', BLUEPRINT_LIMITS.MAX_NAME),
        email: sanitizeText(user.email || '', BLUEPRINT_LIMITS.MAX_EMAIL),
        photoUrl: sanitizeText(user.photoURL || '', BLUEPRINT_LIMITS.MAX_URL),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublicFoundationData(): Promise<PublicFoundationData> {
  try {
    const [
      settingsSnap,
      membersSnap,
      committeeSnap,
      fundsSnap,
      activitiesSnap,
      noticesSnap,
      gallerySnap,
    ] = await Promise.all([
      getDoc(doc(db, 'website_settings', 'default')).catch((e) =>
        handleFirestoreError(e, OperationType.GET, 'website_settings/default')
      ),
      getDocs(query(collection(db, 'members'), orderBy('order', 'asc'), limit(100))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'members')
      ),
      getDocs(query(collection(db, 'committee'), orderBy('order', 'asc'), limit(50))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'committee')
      ),
      getDocs(query(collection(db, 'monthly_funds'), orderBy('monthKey', 'desc'), limit(36))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'monthly_funds')
      ),
      getDocs(query(collection(db, 'activities'), orderBy('order', 'asc'), limit(50))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'activities')
      ),
      getDocs(query(collection(db, 'notices'), orderBy('createdAt', 'desc'), limit(50))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'notices')
      ),
      getDocs(query(collection(db, 'gallery'), orderBy('createdAt', 'desc'), limit(60))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'gallery')
      ),
    ]);

    const settings: WebsiteSettings = settingsSnap.exists()
      ? ({ id: settingsSnap.id, ...settingsSnap.data() } as WebsiteSettings)
      : INITIAL_WEBSITE_SETTINGS;

    let members: FoundingMember[] = membersSnap.empty
      ? INITIAL_FOUNDING_MEMBERS
      : membersSnap.docs.map((d) => ({ id: d.id, ...d.data() } as FoundingMember));

    if (!membersSnap.empty) {
      const existingIds = new Set(members.map((m) => m.id));
      const existingNames = new Set(members.map((m) => m.name.trim()));
      const missingNewFounders = INITIAL_FOUNDING_MEMBERS.filter(
        (m) =>
          m.order >= 17 &&
          !existingIds.has(m.id) &&
          !existingNames.has(m.name.trim())
      );
      if (missingNewFounders.length > 0) {
        members = [...members, ...missingNewFounders].sort(
          (a, b) => (a.order ?? 999) - (b.order ?? 999)
        );
      }
    }

    const committee: CommitteeMember[] = committeeSnap.empty
      ? INITIAL_COMMITTEE
      : committeeSnap.docs.map((d) => ({ id: d.id, ...d.data() } as CommitteeMember));

    let monthlyFunds: MonthlyFund[] = fundsSnap.empty
      ? INITIAL_MONTHLY_FUNDS
      : fundsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as MonthlyFund));

    if (!fundsSnap.empty && !monthlyFunds.some((f) => f.monthKey === '2026-11')) {
      monthlyFunds = [...monthlyFunds, INITIAL_NOVEMBER_FUND];
    }

    const activities: Activity[] = activitiesSnap.empty
      ? INITIAL_ACTIVITIES
      : activitiesSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Activity));

    const notices: Notice[] = noticesSnap.empty
      ? INITIAL_NOTICES
      : noticesSnap.docs
          .map((d) => ({ id: d.id, ...d.data() } as Notice))
          .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));

    const gallery: GalleryItem[] = gallerySnap.empty
      ? INITIAL_GALLERY
      : gallerySnap.docs.map((d) => ({ id: d.id, ...d.data() } as GalleryItem));

    const fromFirestore =
      settingsSnap.exists() ||
      !membersSnap.empty ||
      !committeeSnap.empty ||
      !fundsSnap.empty ||
      !activitiesSnap.empty ||
      !noticesSnap.empty ||
      !gallerySnap.empty;

    return {
      settings,
      members,
      committee,
      monthlyFunds,
      activities,
      notices,
      gallery,
      fromFirestore,
    };
  } catch (error) {
    throw error;
  }
}

export async function seedInitialFoundationData(): Promise<void> {
  const path = 'website_settings/default';
  try {
    const settingsSnap = await getDoc(doc(db, 'website_settings', 'default'));
    if (settingsSnap.exists() && settingsSnap.data()?.seeded === true) {
      return;
    }

    const batch = writeBatch(db);
    const now = serverTimestamp();

    const { id: _settingsId, ...settingsPayload } = INITIAL_WEBSITE_SETTINGS;
    batch.set(doc(db, 'website_settings', 'default'), {
      ...settingsPayload,
      seeded: true,
      updatedAt: now,
    });

    for (const item of INITIAL_COMMITTEE) {
      const { id, ...data } = item;
      batch.set(doc(db, 'committee', id), { ...data, createdAt: now, updatedAt: now });
    }

    for (const item of INITIAL_FOUNDING_MEMBERS) {
      const { id, ...data } = item;
      batch.set(doc(db, 'members', id), { ...data, createdAt: now, updatedAt: now });
    }

    for (const item of INITIAL_ACTIVITIES) {
      const { id, ...data } = item;
      batch.set(doc(db, 'activities', id), { ...data, createdAt: now, updatedAt: now });
    }

    for (const item of INITIAL_MONTHLY_FUNDS) {
      const { id, ...data } = item;
      batch.set(doc(db, 'monthly_funds', id), { ...data, createdAt: now, updatedAt: now });
    }

    for (const item of INITIAL_NOTICES) {
      const { id, ...data } = item;
      batch.set(doc(db, 'notices', id), { ...data, createdAt: now, updatedAt: now });
    }

    for (const item of INITIAL_GALLERY) {
      const { id, ...data } = item;
      batch.set(doc(db, 'gallery', id), { ...data, createdAt: now, updatedAt: now });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncOfficialFoundingMembers(): Promise<void> {
  const path = 'members';
  try {
    const existingSnap = await getDocs(query(collection(db, 'members'), limit(100)));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    const existingNames = new Set(
      existingSnap.docs.map((d) => String(d.data().name || '').trim())
    );
    const batch = writeBatch(db);
    const now = serverTimestamp();

    for (const item of INITIAL_FOUNDING_MEMBERS) {
      const { id, ...data } = item;
      const docRef = doc(db, 'members', id);
      if (existingIds.has(id)) {
        batch.update(docRef, { ...data, updatedAt: now });
      } else if (!existingNames.has(item.name.trim())) {
        batch.set(docRef, { ...data, createdAt: now, updatedAt: now });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Public submissions (Contact Form & Non-Admin Payment / Donation Reporting)
export async function submitContactMessage(input: {
  name: string;
  phone: string;
  message: string;
}): Promise<void> {
  const id = generateSafeDocId('msg');
  const path = `contact_messages/${id}`;
  try {
    await setDoc(doc(db, 'contact_messages', id), {
      name: sanitizeText(input.name, BLUEPRINT_LIMITS.MAX_NAME),
      phone: sanitizeText(input.phone, 24),
      message: sanitizeText(input.message, BLUEPRINT_LIMITS.MAX_MESSAGE),
      status: 'unread',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitMemberPaymentReport(input: {
  memberName: string;
  monthKey: string;
  monthLabel: string;
  amount: number;
  paymentDate: string;
  trxId: string;
  notes?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('পেমেন্ট তথ্য জমা দিতে অনুগ্রহ করে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।');
  }
  const id = generateSafeDocId('pay');
  const path = `payments/${id}`;
  try {
    const payload: Record<string, unknown> = {
      memberName: sanitizeText(input.memberName, BLUEPRINT_LIMITS.MAX_NAME),
      monthKey: sanitizeText(input.monthKey, 20),
      monthLabel: sanitizeText(input.monthLabel, 80),
      amount: Number(input.amount),
      paymentDate: sanitizeText(input.paymentDate, 40),
      trxId: sanitizeText(input.trxId, BLUEPRINT_LIMITS.MAX_TRX_ID),
      status: 'pending',
      submittedByUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.notes?.trim()) {
      payload.notes = sanitizeText(input.notes, BLUEPRINT_LIMITS.MAX_SHORT_TEXT);
    }
    await setDoc(doc(db, 'payments', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMySubmittedPayments(): Promise<PaymentRecord[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];
  const path = 'payments';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('submittedByUid', '==', user.uid), limit(25))
    );
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as PaymentRecord));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitDonationNotification(input: {
  donorName: string;
  phone?: string;
  amount: number;
  method: string;
  trxId?: string;
  donationDate: string;
  purpose?: string;
  notes?: string;
}): Promise<void> {
  const id = generateSafeDocId('don');
  const path = `donations/${id}`;
  const user = auth.currentUser;
  try {
    const payload: Record<string, unknown> = {
      donorName: sanitizeText(input.donorName, BLUEPRINT_LIMITS.MAX_NAME),
      amount: Number(input.amount),
      method: sanitizeText(input.method, 40),
      donationDate: sanitizeText(input.donationDate, 40),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.phone?.trim()) payload.phone = sanitizeText(input.phone, 24);
    if (input.trxId?.trim()) payload.trxId = sanitizeText(input.trxId, BLUEPRINT_LIMITS.MAX_TRX_ID);
    if (input.purpose?.trim()) payload.purpose = sanitizeText(input.purpose, 200);
    if (input.notes?.trim()) payload.notes = sanitizeText(input.notes, BLUEPRINT_LIMITS.MAX_SHORT_TEXT);
    if (user?.uid && user.emailVerified) payload.submittedByUid = user.uid;

    await setDoc(doc(db, 'donations', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Admin-Only Queries
export async function fetchAdminPrivateData(): Promise<{
  payments: PaymentRecord[];
  donations: DonationRecord[];
  messages: ContactMessage[];
  admins: AdminUserRecord[];
}> {
  try {
    const [paymentsSnap, donationsSnap, messagesSnap, adminsSnap] = await Promise.all([
      getDocs(query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(250))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'payments')
      ),
      getDocs(query(collection(db, 'donations'), orderBy('createdAt', 'desc'), limit(200))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'donations')
      ),
      getDocs(query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'), limit(150))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'contact_messages')
      ),
      getDocs(query(collection(db, 'admins'), limit(50))).catch((e) =>
        handleFirestoreError(e, OperationType.LIST, 'admins')
      ),
    ]);

    return {
      payments: paymentsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as PaymentRecord)),
      donations: donationsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as DonationRecord)),
      messages: messagesSnap.docs.map((d) => ({ id: d.id, ...d.data() } as ContactMessage)),
      admins: adminsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as AdminUserRecord)),
    };
  } catch (error) {
    throw error;
  }
}

// Admin CRUD: Founding Members
export async function saveFoundingMember(
  input: Omit<FoundingMember, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateSafeDocId('member');
  const path = `members/${id}`;
  try {
    const baseData: Record<string, unknown> = {
      name: sanitizeText(input.name, BLUEPRINT_LIMITS.MAX_NAME),
      joiningDate: sanitizeText(input.joiningDate, 60),
      status: input.status,
      order: Number.isFinite(input.order) ? Math.max(0, Math.round(input.order)) : 0,
      updatedAt: serverTimestamp(),
    };
    if (input.roleLabel?.trim()) baseData.roleLabel = sanitizeText(input.roleLabel, 100);
    if (input.photoUrl?.trim()) baseData.photoUrl = sanitizeText(input.photoUrl, BLUEPRINT_LIMITS.MAX_URL);

    const memberRef = doc(db, 'members', id);
    if (existingId) {
      const existingSnap = await getDoc(memberRef);
      if (existingSnap.exists()) {
        await updateDoc(memberRef, baseData);
      } else {
        await setDoc(memberRef, { ...baseData, createdAt: serverTimestamp() });
      }
    } else {
      await setDoc(memberRef, { ...baseData, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteFoundingMember(id: string): Promise<void> {
  const path = `members/${id}`;
  try {
    await deleteDoc(doc(db, 'members', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin CRUD: Executive Committee
export async function saveCommitteeMember(
  input: Omit<CommitteeMember, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateSafeDocId('comm');
  const path = `committee/${id}`;
  try {
    const baseData: Record<string, unknown> = {
      name: sanitizeText(input.name, BLUEPRINT_LIMITS.MAX_NAME),
      designation: sanitizeText(input.designation, BLUEPRINT_LIMITS.MAX_NAME),
      responsibility: sanitizeText(input.responsibility, 600),
      order: Number.isFinite(input.order) ? Math.max(0, Math.round(input.order)) : 0,
      updatedAt: serverTimestamp(),
    };
    if (input.photoUrl?.trim()) baseData.photoUrl = sanitizeText(input.photoUrl, BLUEPRINT_LIMITS.MAX_URL);

    if (existingId) {
      await updateDoc(doc(db, 'committee', id), baseData);
    } else {
      await setDoc(doc(db, 'committee', id), { ...baseData, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteCommitteeMember(id: string): Promise<void> {
  const path = `committee/${id}`;
  try {
    await deleteDoc(doc(db, 'committee', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin CRUD: Monthly Funds
export async function saveMonthlyFund(
  input: Omit<MonthlyFund, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || `fund_${input.monthKey.replace(/[^0-9]/g, '_')}`;
  const path = `monthly_funds/${id}`;
  try {
    const baseData = {
      monthKey: sanitizeText(input.monthKey, 20),
      monthLabel: sanitizeText(input.monthLabel, 80),
      contributionAmount: Number(input.contributionAmount),
      bkashNumber: sanitizeText(input.bkashNumber, 20),
      paymentType: sanitizeText(input.paymentType, 40),
      instructionText: sanitizeText(input.instructionText, 2000),
      treasurerName: sanitizeText(input.treasurerName, BLUEPRINT_LIMITS.MAX_NAME),
      treasurerTitle: sanitizeText(input.treasurerTitle, BLUEPRINT_LIMITS.MAX_NAME),
      isActive: Boolean(input.isActive),
      totalCollected: Number(input.totalCollected || 0),
      verifiedCount: Math.max(0, Math.round(Number(input.verifiedCount || 0))),
      targetMembersCount: Math.max(0, Math.round(Number(input.targetMembersCount || 0))),
      updatedAt: serverTimestamp(),
    };

    const fundRef = doc(db, 'monthly_funds', id);
    if (existingId) {
      const existingSnap = await getDoc(fundRef);
      if (existingSnap.exists()) {
        await updateDoc(fundRef, baseData);
      } else {
        await setDoc(fundRef, { ...baseData, createdAt: serverTimestamp() });
      }
    } else {
      await setDoc(fundRef, { ...baseData, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function recalculateMonthlyFundTotals(monthKey: string): Promise<void> {
  try {
    const [paymentsSnap, fundsSnap] = await Promise.all([
      getDocs(query(collection(db, 'payments'), where('monthKey', '==', monthKey), limit(500))),
      getDocs(query(collection(db, 'monthly_funds'), where('monthKey', '==', monthKey), limit(5))),
    ]);

    if (fundsSnap.empty) return;
    let totalCollected = 0;
    let verifiedCount = 0;
    paymentsSnap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.status === 'verified') {
        totalCollected += Number(data.amount || 0);
        verifiedCount += 1;
      }
    });

    const targetDoc = fundsSnap.docs[0];
    await updateDoc(doc(db, 'monthly_funds', targetDoc.id), {
      totalCollected,
      verifiedCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `monthly_funds/${monthKey}`);
  }
}

// Admin CRUD: Payment Records
export async function savePaymentRecord(
  input: Omit<PaymentRecord, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateSafeDocId('pay');
  const path = `payments/${id}`;
  const uid = auth.currentUser?.uid;
  try {
    const baseData: Record<string, unknown> = {
      memberName: sanitizeText(input.memberName, BLUEPRINT_LIMITS.MAX_NAME),
      monthKey: sanitizeText(input.monthKey, 20),
      monthLabel: sanitizeText(input.monthLabel, 80),
      amount: Number(input.amount),
      paymentDate: sanitizeText(input.paymentDate, 40),
      trxId: sanitizeText(input.trxId, BLUEPRINT_LIMITS.MAX_TRX_ID),
      status: input.status,
      updatedAt: serverTimestamp(),
    };
    if (input.memberId?.trim()) baseData.memberId = sanitizeText(input.memberId, BLUEPRINT_LIMITS.MAX_ID);
    if (input.notes?.trim()) baseData.notes = sanitizeText(input.notes, BLUEPRINT_LIMITS.MAX_SHORT_TEXT);
    if (input.status === 'verified' && uid) baseData.verifiedByUid = uid;

    if (existingId) {
      await updateDoc(doc(db, 'payments', id), baseData);
    } else {
      await setDoc(doc(db, 'payments', id), { ...baseData, createdAt: serverTimestamp() });
    }
    await recalculateMonthlyFundTotals(input.monthKey);
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function updatePaymentStatus(
  payment: PaymentRecord,
  status: RecordStatus
): Promise<void> {
  const path = `payments/${payment.id}`;
  const uid = auth.currentUser?.uid;
  try {
    const updates: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (status === 'verified' && uid) {
      updates.verifiedByUid = uid;
    }
    await updateDoc(doc(db, 'payments', payment.id), updates);
    await recalculateMonthlyFundTotals(payment.monthKey);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePaymentRecord(payment: PaymentRecord): Promise<void> {
  const path = `payments/${payment.id}`;
  try {
    await deleteDoc(doc(db, 'payments', payment.id));
    await recalculateMonthlyFundTotals(payment.monthKey);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin CRUD: Donation Records
export async function saveDonationRecord(
  input: Omit<DonationRecord, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateSafeDocId('don');
  const path = `donations/${id}`;
  try {
    const baseData: Record<string, unknown> = {
      donorName: sanitizeText(input.donorName, BLUEPRINT_LIMITS.MAX_NAME),
      amount: Number(input.amount),
      method: sanitizeText(input.method, 40),
      donationDate: sanitizeText(input.donationDate, 40),
      status: input.status,
      updatedAt: serverTimestamp(),
    };
    if (input.phone?.trim()) baseData.phone = sanitizeText(input.phone, 24);
    if (input.trxId?.trim()) baseData.trxId = sanitizeText(input.trxId, BLUEPRINT_LIMITS.MAX_TRX_ID);
    if (input.purpose?.trim()) baseData.purpose = sanitizeText(input.purpose, 200);
    if (input.notes?.trim()) baseData.notes = sanitizeText(input.notes, BLUEPRINT_LIMITS.MAX_SHORT_TEXT);

    if (existingId) {
      await updateDoc(doc(db, 'donations', id), baseData);
    } else {
      await setDoc(doc(db, 'donations', id), { ...baseData, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function updateDonationStatus(id: string, status: RecordStatus): Promise<void> {
  const path = `donations/${id}`;
  try {
    await updateDoc(doc(db, 'donations', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDonationRecord(id: string): Promise<void> {
  const path = `donations/${id}`;
  try {
    await deleteDoc(doc(db, 'donations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin CRUD: Activities
export async function saveActivity(
  input: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateSafeDocId('act');
  const path = `activities/${id}`;
  try {
    const baseData: Record<string, unknown> = {
      title: sanitizeText(input.title, 140),
      shortDescription: sanitizeText(input.shortDescription, BLUEPRINT_LIMITS.MAX_SHORT_TEXT),
      fullDescription: sanitizeText(input.fullDescription, BLUEPRINT_LIMITS.MAX_LONG_TEXT),
      category: sanitizeText(input.category, 80),
      order: Number.isFinite(input.order) ? Math.max(0, Math.round(input.order)) : 0,
      updatedAt: serverTimestamp(),
    };
    if (input.imageUrl?.trim()) baseData.imageUrl = sanitizeText(input.imageUrl, BLUEPRINT_LIMITS.MAX_URL);
    if (input.location?.trim()) baseData.location = sanitizeText(input.location, 160);
    if (input.dateLabel?.trim()) baseData.dateLabel = sanitizeText(input.dateLabel, 80);

    if (existingId) {
      await updateDoc(doc(db, 'activities', id), baseData);
    } else {
      await setDoc(doc(db, 'activities', id), { ...baseData, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteActivity(id: string): Promise<void> {
  const path = `activities/${id}`;
  try {
    await deleteDoc(doc(db, 'activities', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin CRUD: Notices
export async function saveNotice(
  input: Omit<Notice, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateSafeDocId('notice');
  const path = `notices/${id}`;
  try {
    const baseData: Record<string, unknown> = {
      title: sanitizeText(input.title, 180),
      content: sanitizeText(input.content, BLUEPRINT_LIMITS.MAX_NOTICE_CONTENT),
      category: input.category,
      noticeDate: sanitizeText(input.noticeDate, 60),
      isPinned: Boolean(input.isPinned),
      updatedAt: serverTimestamp(),
    };
    if (input.publishedBy?.trim()) baseData.publishedBy = sanitizeText(input.publishedBy, BLUEPRINT_LIMITS.MAX_NAME);

    if (existingId) {
      await updateDoc(doc(db, 'notices', id), baseData);
    } else {
      await setDoc(doc(db, 'notices', id), { ...baseData, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteNotice(id: string): Promise<void> {
  const path = `notices/${id}`;
  try {
    await deleteDoc(doc(db, 'notices', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin CRUD: Gallery
export async function saveGalleryItem(
  input: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<void> {
  const id = existingId || generateSafeDocId('gal');
  const path = `gallery/${id}`;
  try {
    const baseData: Record<string, unknown> = {
      title: sanitizeText(input.title, 140),
      category: input.category,
      imageUrl: sanitizeText(input.imageUrl, BLUEPRINT_LIMITS.MAX_URL),
      updatedAt: serverTimestamp(),
    };
    if (input.caption?.trim()) baseData.caption = sanitizeText(input.caption, 300);
    if (input.dateLabel?.trim()) baseData.dateLabel = sanitizeText(input.dateLabel, 60);

    if (existingId) {
      await updateDoc(doc(db, 'gallery', id), baseData);
    } else {
      await setDoc(doc(db, 'gallery', id), { ...baseData, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin CRUD: Contact Messages
export async function updateContactMessageStatus(id: string, status: ContactStatus): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin CRUD: Website Settings
export async function saveWebsiteSettings(settings: Omit<WebsiteSettings, 'id' | 'updatedAt'>): Promise<void> {
  const path = 'website_settings/default';
  try {
    const payload: Record<string, unknown> = {
      orgNameBn: sanitizeText(settings.orgNameBn, 140),
      orgNameEn: sanitizeText(settings.orgNameEn, 140),
      tagline: sanitizeText(settings.tagline, 200),
      heroTitle: sanitizeText(settings.heroTitle, 220),
      heroSubtitle: sanitizeText(settings.heroSubtitle, 500),
      aboutText: sanitizeText(settings.aboutText, BLUEPRINT_LIMITS.MAX_LONG_TEXT),
      establishedDate: sanitizeText(settings.establishedDate, 80),
      addressBn: sanitizeText(settings.addressBn, 240),
      postalCode: sanitizeText(settings.postalCode, 20),
      facebookUrl: sanitizeText(settings.facebookUrl, 300),
      bkashNumber: sanitizeText(settings.bkashNumber, 20),
      seeded: Boolean(settings.seeded),
      updatedAt: serverTimestamp(),
    };
    if (settings.addressEn?.trim()) payload.addressEn = sanitizeText(settings.addressEn, 240);
    if (settings.logoUrl?.trim()) payload.logoUrl = sanitizeText(settings.logoUrl, BLUEPRINT_LIMITS.MAX_URL);

    await setDoc(doc(db, 'website_settings', 'default'), payload, { merge: false });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
