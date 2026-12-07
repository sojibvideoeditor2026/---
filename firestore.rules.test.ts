/**
 * Security Rules Specification Verification Suite (Dirty Dozen Adversarial Payloads)
 * Maps to security_spec.md and firestore.rules for Al-Mubashshir Foundation.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const dirtyDozenTests: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unverified Admin Email Spoof',
    collection: 'payments',
    operation: 'list',
    auth: { uid: 'attacker1', email: 'sojibvideoeditor2026@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isBootstrappedAdmin() requires request.auth.token.email_verified == true'
  },
  {
    id: 2,
    name: 'Public Transaction Scraping',
    collection: 'payments',
    operation: 'list',
    auth: null,
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'payments allow list requires isAdmin() or submittedByUid == request.auth.uid'
  },
  {
    id: 3,
    name: 'Self-Verified Payment Bypass',
    collection: 'payments',
    operation: 'create',
    auth: { uid: 'user1', email: 'member@example.com', email_verified: true },
    payload: {
      memberName: 'Test Member',
      monthKey: '2026-12',
      monthLabel: 'ডিসেম্বর ২০২৬',
      amount: 100,
      paymentDate: '2026-12-07',
      trxId: 'TRX123456',
      status: 'verified',
      submittedByUid: 'user1'
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Non-admin payments create enforces incoming().status == "pending"'
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Contact Form',
    collection: 'contact_messages',
    operation: 'create',
    auth: null,
    payload: {
      name: 'Visitor',
      phone: '01700000000',
      message: 'Hello',
      status: 'unread',
      isAdmin: true
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidContactMessage enforces data.keys().hasOnly(...)'
  },
  {
    id: 5,
    name: 'Public Contact Message Harvesting',
    collection: 'contact_messages',
    operation: 'list',
    auth: { uid: 'user1', email: 'user@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'contact_messages allow get, list strictly requires isAdmin()'
  },
  {
    id: 6,
    name: 'Admin Privilege Escalation',
    collection: 'admins',
    operation: 'create',
    auth: { uid: 'attacker2', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker2', email: 'attacker@example.com', role: 'super_admin' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'admins allow create requires isAdmin()'
  },
  {
    id: 7,
    name: 'ID Poisoning Attack',
    collection: 'contact_messages',
    operation: 'create',
    auth: null,
    payload: { id: '../evil_path_' + 'a'.repeat(200) },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(messageId) enforces regex ^[a-zA-Z0-9_\\-]+$ and <= 128 chars'
  },
  {
    id: 8,
    name: 'Timestamp Forgery',
    collection: 'payments',
    operation: 'create',
    auth: { uid: 'user1', email: 'member@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time'
  },
  {
    id: 9,
    name: 'Resource Exhaustion (Oversized String)',
    collection: 'contact_messages',
    operation: 'create',
    auth: null,
    payload: { name: 'A', phone: '01711111111', message: 'x'.repeat(2500), status: 'unread' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isNonEmptyString(data.message, 2, 2000)'
  },
  {
    id: 10,
    name: 'Unauthorized Activity Mutation',
    collection: 'activities',
    operation: 'delete',
    auth: { uid: 'user1', email: 'member@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'activities allow create, update, delete requires isAdmin()'
  },
  {
    id: 11,
    name: 'PII Leak via Users Collection',
    collection: 'users',
    operation: 'get',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'users allow get requires isAdmin() || request.auth.uid == userId'
  },
  {
    id: 12,
    name: 'Donation Auto-Verify Spoof',
    collection: 'donations',
    operation: 'create',
    auth: null,
    payload: {
      donorName: 'Donor',
      amount: 500,
      method: 'bKash',
      donationDate: '2026-12-07',
      status: 'verified'
    },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'Non-admin donations create enforces incoming().status == "pending"'
  }
];
