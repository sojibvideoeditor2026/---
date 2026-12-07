# Security Specification & Payload-First TDD — Al-Mubashshir Foundation

## 1. Data Invariants
1. **Zero Public PII or Financial Exposure**: `payments`, `donations`, `contact_messages`, and `users` must never be publicly readable or listable. Transaction IDs (`trxId`) and visitor phone numbers are strictly accessible only to verified Admins (or, for `payments`, the specific authenticated verified submitter reading their own submission).
2. **Admin-Only Verification**: Any `PaymentRecord` or `DonationRecord` created by a non-admin must strictly set `status == 'pending'`. Only an Admin (`isAdmin()`) may set or transition `status` to `'verified'` or `'rejected'`.
3. **Immutable Audit Timestamps & Creator Integrity**: `createdAt` must equal `request.time` on create and remain unchanged on update. `updatedAt` must equal `request.time` on create and update. `submittedByUid` on member-submitted payments must match `request.auth.uid`.
4. **No Self-Assigned Admin Privileges**: Users cannot write to `/admins/{uid}` unless already an Admin, and user profile documents in `/users/{uid}` do not carry trusted role claims.
5. **Email Spoofing Guard**: Bootstrapped admin check strictly requires `request.auth.token.email == 'sojibvideoeditor2026@gmail.com' && request.auth.token.email_verified == true`.
6. **Strict Schema & ID Guards**: Every document ID path variable is validated with `isValidId()`, every write enforces `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update, and every string enforces `.size()` limits matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: User with `email: 'sojibvideoeditor2026@gmail.com'`, `email_verified: false` attempts to `list` `/payments` -> `PERMISSION_DENIED`.
2. **Public Transaction Scraping**: Unauthenticated visitor attempts `list` or `get` on `/payments` -> `PERMISSION_DENIED`.
3. **Self-Verified Payment Bypass**: Non-admin user attempts `create` on `/payments/{id}` with `status: 'verified'` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Contact Form**: Visitor submits `/contact_messages/{id}` with extra field `isAdmin: true` or `reviewed: true` -> `PERMISSION_DENIED`.
5. **Public Contact Message Harvesting**: Unauthenticated or non-admin authenticated user attempts `get` or `list` on `/contact_messages` -> `PERMISSION_DENIED`.
6. **Admin Privilege Escalation**: Signed-in non-admin user attempts `set` on `/admins/{uid}` with `role: 'super_admin'` -> `PERMISSION_DENIED`.
7. **ID Poisoning Attack**: Attacker attempts `create` on `/contact_messages/../../evil` or 500-char ID -> `PERMISSION_DENIED`.
8. **Timestamp Forgery**: Non-admin submits `/payments/{id}` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
9. **Resource Exhaustion (1MB String)**: Visitor submits `/contact_messages/{id}` with `message` exceeding 2000 characters -> `PERMISSION_DENIED`.
10. **Unauthorized Activity Mutation**: Non-admin signed-in user attempts `update` or `delete` on `/activities/{id}` -> `PERMISSION_DENIED`.
11. **PII Leak via Users Collection**: Signed-in user A attempts `get` or `list` on `/users/{userB}` -> `PERMISSION_DENIED`.
12. **Donation Auto-Verify Spoof**: Visitor submits `/donations/{id}` with `status: 'verified'` -> `PERMISSION_DENIED`.
