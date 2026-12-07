import React, { useMemo, useState } from 'react';
import {
  Activity as ActivityIcon,
  ArrowLeft,
  Award,
  Bell,
  Calendar,
  CreditCard,
  Database,
  Heart,
  Image as ImageIcon,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Settings,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { toBengaliDigits } from '../lib/validation';
import { seedInitialFoundationData } from '../services/foundationService';
import {
  ActivitiesPanel,
  CommitteePanel,
  FoundingMembersPanel,
  GalleryPanel,
  NoticesPanel,
} from './admin/AdminContentPanels';
import {
  ContactMessagesPanel,
  DonationsPanel,
  MonthlyFundsPanel,
  PaymentsPanel,
  WebsiteSettingsPanel,
} from './admin/AdminRecordsPanels';

type AdminTab =
  | 'overview'
  | 'members'
  | 'committee'
  | 'monthly_funds'
  | 'payments'
  | 'donations'
  | 'activities'
  | 'notices'
  | 'gallery'
  | 'messages'
  | 'settings';

interface AdminDashboardProps {
  onBackToSite: () => void;
}

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'সারসংক্ষেপ (Overview)', icon: LayoutDashboard },
  { id: 'members', label: 'প্রতিষ্ঠাকালীন সদস্য', icon: Users },
  { id: 'committee', label: 'কার্যনির্বাহী পরিষদ', icon: Award },
  { id: 'monthly_funds', label: 'মাসিক ফান্ড সংগ্রহ', icon: Calendar },
  { id: 'payments', label: 'পেমেন্ট রেকর্ড', icon: CreditCard },
  { id: 'donations', label: 'অনুদান রেকর্ড', icon: Heart },
  { id: 'activities', label: 'কার্যক্রমসমূহ', icon: ActivityIcon },
  { id: 'notices', label: 'নোটিশ বোর্ড', icon: Bell },
  { id: 'gallery', label: 'ফটো গ্যালারি', icon: ImageIcon },
  { id: 'messages', label: 'যোগাযোগের বার্তা', icon: Mail },
  { id: 'settings', label: 'ওয়েবসাইট সেটিংস', icon: Settings },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite }) => {
  const {
    user,
    authReady,
    isAdmin,
    fromFirestore,
    loadingAdmin,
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
    signInWithGoogle,
    logout,
    refreshPublicData,
    refreshAdminData,
  } = useFirebase();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [seeding, setSeeding] = useState(false);

  const showSuccess = (text: string) => {
    setToast({ type: 'success', text });
    setTimeout(() => setToast(null), 4000);
  };

  const showError = (text: string) => {
    setToast({ type: 'error', text });
    setTimeout(() => setToast(null), 5000);
  };

  const refreshAll = async () => {
    await Promise.all([refreshPublicData(), refreshAdminData()]);
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      await seedInitialFoundationData();
      await refreshAll();
      showSuccess('ফাউন্ডেশনের প্রাথমিক তথ্য সফলভাবে Firestore ডাটাবেসে সংরক্ষণ করা হয়েছে।');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'ডাটাবেস সেটআপ ব্যর্থ হয়েছে।');
    } finally {
      setSeeding(false);
    }
  };

  const stats = useMemo(() => {
    const verifiedPaymentsTotal = payments
      .filter((p) => p.status === 'verified')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const verifiedDonationsTotal = donations
      .filter((d) => d.status === 'verified')
      .reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const activeFund = monthlyFunds.find((f) => f.isActive) || monthlyFunds[0];
    const pendingPaymentsCount = payments.filter((p) => p.status === 'pending').length;

    return {
      totalMembers: members.length,
      totalCollectedFunds: verifiedPaymentsTotal + verifiedDonationsTotal,
      currentMonthCollection: activeFund?.totalCollected || 0,
      pendingPayments: pendingPaymentsCount,
      totalActivities: activities.length,
      publishedNotices: notices.length,
    };
  }, [members, payments, donations, monthlyFunds, activities, notices]);

  // Auth loading state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#E8F0E9] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#075B3D] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#747D76]">প্রমাণীকরণ যাচাই করা হচ্ছে...</p>
        </div>
      </div>
    );
  }

  // Not signed in
  if (!user) {
    return (
      <div className="min-h-screen bg-[#E8F0E9] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl overflow-hidden shadow-sm text-center">
          <div className="h-1 bg-gradient-to-r from-[#075B3D] via-[#13834D] to-[#D4AF37]" />
          <div className="p-8 space-y-6">
            <div className="w-14 h-14 rounded-xl bg-[#075B3D] text-[#D4AF37] flex items-center justify-center mx-auto">
              <LogIn className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-[#075B3D]">অ্যাডমিন ড্যাশবোর্ড লগইন</h1>
              <p className="text-sm text-[#747D76] leading-relaxed">
                আল-মুবাশশির ফাউন্ডেশনের তথ্য, সদস্য তালিকা ও মাসিক ফান্ড ব্যবস্থাপনার জন্য অনুমোদিত গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।
              </p>
            </div>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="w-full py-3 px-5 bg-[#075B3D] hover:bg-[#13834D] text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer"
              >
                গুগল দিয়ে সাইন-ইন করুন
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                className="w-full py-2.5 px-4 bg-[#E8F0E9] hover:bg-[#E2EDE3] border border-[#D9E4DA] text-[#075B3D] font-semibold text-sm rounded-lg transition-colors cursor-pointer"
              >
                মূল ওয়েবসাইটে ফিরে যান
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but not authorized admin
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#E8F0E9] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#F0F5EF] border border-red-200 rounded-xl p-8 space-y-5 text-center shadow-sm">
          <div className="w-14 h-14 rounded-xl bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[#252B27]">অ্যাডমিন অনুমতি নেই</h1>
            <p className="text-sm text-[#747D76] leading-relaxed">
              আপনি বর্তমানে <span className="font-mono font-semibold text-[#252B27]">{user.email}</span> অ্যাকাউন্টে লগইন আছেন, যা অ্যাডমিন হিসেবে অনুমোদিত নয়।
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => logout()}
              className="flex-1 py-2.5 px-4 bg-red-700 hover:bg-red-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              লগআউট করুন
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="flex-1 py-2.5 px-4 bg-[#E8F0E9] hover:bg-[#E2EDE3] border border-[#D9E4DA] text-[#075B3D] text-sm font-semibold rounded-lg cursor-pointer"
            >
              হোমপেজে ফিরুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentTabTitle = SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label || 'অ্যাডমিন প্যানেল';

  return (
    <div className="min-h-screen bg-[#E8F0E9] flex flex-col lg:flex-row text-[#252B27]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-[#053b23] text-white border-r border-white/10">
        <div className="p-5 border-b border-white/10 space-y-1">
          <p className="text-xs font-semibold text-[#D4AF37]">অ্যাডমিন প্যানেল</p>
          <h2 className="text-base font-bold text-white truncate">{settings.orgNameBn}</h2>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${
                  active
                    ? 'bg-[#D4AF37] text-[#1a221a] font-bold'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <p className="text-white/65 truncate">{user.email}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/20 rounded-lg text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>সাইট</span>
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="py-2 px-3 bg-red-600/80 hover:bg-red-600 rounded-lg text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>লগআউট</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-[#F0F5EF] border-b border-[#D9E4DA] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="মেনু খুলুন"
              className="lg:hidden p-2 rounded-lg border border-[#D9E4DA] text-[#075B3D] hover:bg-[#E2EDE3] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-[#075B3D] truncate">{currentTabTitle}</h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="px-3.5 py-2 text-xs font-semibold text-[#075B3D] bg-[#E8F0E9] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-lg cursor-pointer whitespace-nowrap transition-colors"
            >
              ওয়েবসাইট দেখুন
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative w-72 bg-[#053b23] text-white h-full flex flex-col p-4 z-10 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                <span className="font-bold text-sm text-[#D4AF37]">অ্যাডমিন নেভিগেশন</span>
                <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-1.5 text-white cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1 flex-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left cursor-pointer ${
                        activeTab === item.id ? 'bg-[#D4AF37] text-[#1a221a] font-bold' : 'text-white/85'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => logout()}
                className="mt-4 py-2.5 bg-red-600 rounded-lg text-sm font-semibold text-white cursor-pointer"
              >
                লগআউট
              </button>
            </div>
          </div>
        )}

        {/* Toast Banner */}
        {toast && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div
              role="status"
              className={`p-3.5 rounded-lg border text-sm font-medium ${
                toast.type === 'success'
                  ? 'bg-[#F0F5EF] border-[#075B3D]/30 text-[#075B3D]'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {toast.text}
            </div>
          </div>
        )}

        {/* Main Panel Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full">
          {loadingAdmin && activeTab === 'overview' && (
            <p className="text-xs text-[#747D76] mb-4">সর্বশেষ তথ্য লোড হচ্ছে...</p>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-8">
              {(!fromFirestore || !settings.seeded) && (
                <div className="bg-[#F0F5EF] border border-[#D4AF37] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#075B3D] flex items-center gap-2">
                      <Database className="w-4 h-4 text-[#D4AF37]" />
                      <span>ডাটাবেস প্রাথমিক সেটআপ</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#747D76]">
                      ফাউন্ডেশনের প্রাথমিক তথ্য (কার্যনির্বাহী পরিষদ, কার্যক্রম, ডিসেম্বর ২০২৬ ফান্ড, নোটিশ ও গ্যালারি) এক ক্লিকে Firestore-এ সংরক্ষণ করুন।
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedDatabase}
                    className="px-5 py-2.5 bg-[#075B3D] hover:bg-[#13834D] text-white text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {seeding ? 'সংরক্ষণ হচ্ছে...' : 'প্রাথমিক তথ্য ডাটাবেসে সংরক্ষণ করুন'}
                  </button>
                </div>
              )}

              {/* 6 Required Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                <div className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-xl p-5 shadow-xs transition-colors duration-200">
                  <p className="text-xs font-medium text-[#747D76]">মোট সদস্য</p>
                  <p className="text-2xl font-bold text-[#075B3D] mt-1 tabular-nums">
                    {toBengaliDigits(stats.totalMembers)} জন
                  </p>
                </div>
                <div className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-xl p-5 shadow-xs transition-colors duration-200">
                  <p className="text-xs font-medium text-[#747D76]">মোট সংগৃহীত ফান্ড</p>
                  <p className="text-2xl font-bold text-[#075B3D] mt-1 tabular-nums">
                    {toBengaliDigits(stats.totalCollectedFunds)} ৳
                  </p>
                </div>
                <div className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-xl p-5 shadow-xs transition-colors duration-200">
                  <p className="text-xs font-medium text-[#747D76]">চলতি মাসের সংগ্রহ</p>
                  <p className="text-2xl font-bold text-[#13834D] mt-1 tabular-nums">
                    {toBengaliDigits(stats.currentMonthCollection)} ৳
                  </p>
                </div>
                <div className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-xl p-5 shadow-xs transition-colors duration-200">
                  <p className="text-xs font-medium text-[#747D76]">অপেক্ষমাণ পেমেন্ট</p>
                  <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
                    {toBengaliDigits(stats.pendingPayments)} টি
                  </p>
                </div>
                <div className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-xl p-5 shadow-xs transition-colors duration-200">
                  <p className="text-xs font-medium text-[#747D76]">মোট কার্যক্রম</p>
                  <p className="text-2xl font-bold text-[#075B3D] mt-1 tabular-nums">
                    {toBengaliDigits(stats.totalActivities)} টি
                  </p>
                </div>
                <div className="bg-[#F0F5EF] hover:bg-[#E2EDE3] border border-[#D9E4DA] rounded-xl p-5 shadow-xs transition-colors duration-200">
                  <p className="text-xs font-medium text-[#747D76]">প্রকাশিত নোটিশ</p>
                  <p className="text-2xl font-bold text-[#075B3D] mt-1 tabular-nums">
                    {toBengaliDigits(stats.publishedNotices)} টি
                  </p>
                </div>
              </div>

              {/* Quick Pending Reviews */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#075B3D]">সাম্প্রতিক অপেক্ষমাণ পেমেন্ট</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('payments')}
                      className="text-xs font-semibold text-[#075B3D] hover:underline cursor-pointer"
                    >
                      সব দেখুন
                    </button>
                  </div>
                  {payments.filter((p) => p.status === 'pending').length === 0 ? (
                    <p className="text-xs text-[#747D76]">কোনো অপেক্ষমাণ পেমেন্ট নেই।</p>
                  ) : (
                    <div className="divide-y divide-[#D9E4DA]">
                      {payments
                        .filter((p) => p.status === 'pending')
                        .slice(0, 5)
                        .map((p) => (
                          <div key={p.id} className="py-2.5 flex items-center justify-between text-sm">
                            <div>
                              <p className="font-semibold text-[#252B27]">{p.memberName}</p>
                              <p className="text-xs font-mono text-[#747D76]">
                                {p.monthLabel} · {p.trxId}
                              </p>
                            </div>
                            <span className="font-bold text-[#075B3D] tabular-nums">
                              {toBengaliDigits(p.amount)} ৳
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#F0F5EF] border border-[#D9E4DA] rounded-xl p-6 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#075B3D]">অপঠিত যোগাযোগ বার্তা</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('messages')}
                      className="text-xs font-semibold text-[#075B3D] hover:underline cursor-pointer"
                    >
                      সব দেখুন
                    </button>
                  </div>
                  {messages.filter((m) => m.status === 'unread').length === 0 ? (
                    <p className="text-xs text-[#747D76]">কোনো অপঠিত বার্তা নেই।</p>
                  ) : (
                    <div className="divide-y divide-[#D9E4DA]">
                      {messages
                        .filter((m) => m.status === 'unread')
                        .slice(0, 5)
                        .map((m) => (
                          <div key={m.id} className="py-2.5">
                            <p className="text-sm font-semibold text-[#252B27]">
                              {m.name} <span className="font-mono text-xs text-[#747D76]">({m.phone})</span>
                            </p>
                            <p className="text-xs text-[#747D76] line-clamp-1">{m.message}</p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <FoundingMembersPanel
              members={members}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'committee' && (
            <CommitteePanel
              committee={committee}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'monthly_funds' && (
            <MonthlyFundsPanel
              monthlyFunds={monthlyFunds}
              payments={payments}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentsPanel
              payments={payments}
              monthlyFunds={monthlyFunds}
              members={members}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'donations' && (
            <DonationsPanel
              donations={donations}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'activities' && (
            <ActivitiesPanel
              activities={activities}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'notices' && (
            <NoticesPanel
              notices={notices}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'gallery' && (
            <GalleryPanel
              gallery={gallery}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'messages' && (
            <ContactMessagesPanel
              messages={messages}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'settings' && (
            <WebsiteSettingsPanel
              settings={settings}
              onSuccess={showSuccess}
              onError={showError}
              onRefresh={refreshAll}
            />
          )}
        </main>
      </div>
    </div>
  );
};
