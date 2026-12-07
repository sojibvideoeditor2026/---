import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  INITIAL_ACTIVITIES,
  INITIAL_COMMITTEE,
  INITIAL_FOUNDING_MEMBERS,
  INITIAL_GALLERY,
  INITIAL_MONTHLY_FUNDS,
  INITIAL_NOTICES,
  INITIAL_WEBSITE_SETTINGS,
} from '../data/initialFoundationData';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import {
  checkIsAdmin,
  fetchAdminPrivateData,
  fetchPublicFoundationData,
  syncSignedInUserProfile,
} from '../services/foundationService';
import {
  Activity,
  AdminUserRecord,
  CommitteeMember,
  ContactMessage,
  DonationRecord,
  FoundingMember,
  GalleryItem,
  MonthlyFund,
  Notice,
  PaymentRecord,
  WebsiteSettings,
} from '../types/foundation';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  dbConnected: boolean;
  loadingPublic: boolean;
  loadingAdmin: boolean;
  fromFirestore: boolean;
  settings: WebsiteSettings;
  members: FoundingMember[];
  committee: CommitteeMember[];
  monthlyFunds: MonthlyFund[];
  activities: Activity[];
  notices: Notice[];
  gallery: GalleryItem[];
  payments: PaymentRecord[];
  donations: DonationRecord[];
  messages: ContactMessage[];
  admins: AdminUserRecord[];
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [fromFirestore, setFromFirestore] = useState(false);

  const [settings, setSettings] = useState<WebsiteSettings>(INITIAL_WEBSITE_SETTINGS);
  const [members, setMembers] = useState<FoundingMember[]>(INITIAL_FOUNDING_MEMBERS);
  const [committee, setCommittee] = useState<CommitteeMember[]>(INITIAL_COMMITTEE);
  const [monthlyFunds, setMonthlyFunds] = useState<MonthlyFund[]>(INITIAL_MONTHLY_FUNDS);
  const [activities, setActivities] = useState<Activity[]>(INITIAL_ACTIVITIES);
  const [notices, setNotices] = useState<Notice[]>(INITIAL_NOTICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const data = await fetchPublicFoundationData();
      setSettings(data.settings);
      setMembers(data.members);
      setCommittee(data.committee);
      setMonthlyFunds(data.monthlyFunds);
      setActivities(data.activities);
      setNotices(data.notices);
      setGallery(data.gallery);
      setFromFirestore(data.fromFirestore);
    } catch (err) {
      console.error('Failed to load public data:', err);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdmin(true);
    try {
      const data = await fetchAdminPrivateData();
      setPayments(data.payments);
      setDonations(data.donations);
      setMessages(data.messages);
      setAdmins(data.admins);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoadingAdmin(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    testConnection().then((ok) => setDbConnected(ok));
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        try {
          await syncSignedInUserProfile();
          const adminStatus = await checkIsAdmin(
            currentUser.uid,
            currentUser.email,
            currentUser.emailVerified
          );
          setIsAdmin(adminStatus);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
        setPayments([]);
        setDonations([]);
        setMessages([]);
        setAdmins([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (authReady && isAdmin) {
      refreshAdminData();
    }
  }, [authReady, isAdmin, refreshAdminData]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        dbConnected,
        loadingPublic,
        loadingAdmin,
        fromFirestore,
        settings,
        members,
        committee,
        monthlyFunds,
        activities,
        notices,
        gallery,
        payments,
        donations,
        messages,
        admins,
        signInWithGoogle,
        logout,
        refreshPublicData,
        refreshAdminData,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}
