# Security Specification — Pocket Portal Academy Firestore Rules

## 1. Data Invariants

1. **Default Deny**: Any unmatched path in `/databases/{database}/documents` is denied for all reads and writes.
2. **PII Isolation (`/inquiries/{inquiryId}`)**: Inquiries contain Personally Identifiable Information (`name`, `email`, `phone`, `organisation`). Public visitors may ONLY `create` new inquiries; `get`, `list`, `update`, and `delete` are strictly restricted to verified administrators (`isAdmin()`).
3. **Strict Key Allowlist & Size Bounds**: Every inquiry document must contain only the declared blueprint keys (`hasAll` + `hasOnly`), valid string bounds (`name` 2..120, `email` 5..254, `phone` 7..30, `organisation` 2..150, `program` 2..150, `source` 2..100), valid email and phone regex formats, `role in ['Student', 'Working Professional']`, and `consent == true`.
4. **Initial Status & Temporal Integrity**: Newly created inquiries must have `status == 'new'` and `createdAt == request.time` (server timestamp only).
5. **Immutable Audit Fields & Action-Based Updates**: Admins may only update `status` and `updatedAt` (where `updatedAt == request.time`). Core fields (`name`, `email`, `phone`, `organisation`, `role`, `program`, `consent`, `source`, `createdAt`) are immutable after creation.
6. **Verified Admin Gate**: Admin checks require `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped admin email (`sammohanty141@gmail.com`) or membership in `/admins/{uid}`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Ghost Field Injection on Create**: Valid inquiry plus `isAdmin: true`.
2. **Unauthenticated PII Read (`get`)**: Public user attempts `getDoc(doc(db, 'inquiries', id))`.
3. **Unauthenticated PII List (`list`)**: Public user attempts `getDocs(collection(db, 'inquiries'))`.
4. **Non-Admin Authenticated Read**: Signed-in non-admin user attempts to read `/inquiries/{id}`.
5. **Email Spoofing (Unverified Admin Email)**: Token with `email: 'sammohanty141@gmail.com'` and `email_verified: false` attempts to list inquiries.
6. **Consent Bypass**: Create payload with `consent: false`.
7. **Status Shortcutting on Create**: Public user creates inquiry with `status: 'resolved'`.
8. **Client-Forged Timestamp**: Create payload with backdated client timestamp instead of `request.time`.
9. **Resource Poisoning (Oversized Program)**: Create payload with 500-character `program` exceeding `maxLength: 150`.
10. **ID Poisoning**: Create attempt targeting an invalid 200-character document ID containing special characters.
11. **Invalid Role Enum**: Create payload with `role: 'Admin'` instead of `'Student'` or `'Working Professional'`.
12. **Immutable Field Tampering on Update**: Admin attempts to mutate `phone` or `createdAt` during an update instead of only `status` and `updatedAt`.
