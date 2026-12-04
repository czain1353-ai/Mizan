# Security Specification — Mizan Islamic Daily Companion

## 1. Data Invariants
1. **User Profile Ownership (`/users/{userId}`)**: Only an authenticated, email-verified user whose `request.auth.uid == userId` may read, create, update, or delete their own profile. `uid` and `createdAt` are immutable after creation.
2. **Master Gate on Subcollections**: No `dailyRecords` or `customDhikr` document may exist without an existing parent `/users/{userId}` document whose `uid` matches `request.auth.uid`.
3. **Date Key & ID Integrity**: `dailyRecords/{dateKey}` document IDs must strictly match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` and `incoming().date == dateKey`. `customDhikr/{customId}` IDs must match `^[a-zA-Z0-9_\-]+$` (<= 64 chars) and `incoming().id == customId`.
4. **Strict Payload Keys & Bounds**: Every create/update validates exact required/allowed keys, string sizes, integer bounds (`quranPages` <= 5000, `dailyTarget` 1..10000, `completedJuz.size()` <= 30), and server timestamps (`request.time`).
5. **PII Isolation**: User email and display name live solely in owner-private `/users/{userId}`. Blanket `isSignedIn()` reads are strictly forbidden.

## 2. Adversarial "Dirty Dozen" Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated read or write to `/users/userA`.
2. Unverified email (`email_verified: false`) writing `/users/userA`.
3. Cross-user access: `userB` reading or writing `/users/userA/dailyRecords/2026-12-02`.
4. Identity spoofing: `userA` creating `/users/userA` with `uid: "userB"`.
5. Shadow field injection: `userA` creating `/users/userA` with an extra `{ isAdmin: true }` field.
6. Immutable field tampering: `userA` updating `/users/userA` while modifying `createdAt` or `uid`.
7. Client timestamp spoofing: `userA` sending a forged past `updatedAt` instead of `serverTimestamp()`.
8. Path-body mismatch: `userA` writing `/users/userA/dailyRecords/2026-12-02` with `{ date: "2026-12-03" }`.
9. Malformed ID / Resource poisoning: writing `/users/userA/dailyRecords/../../../evil` or 1MB `note`.
10. Unbounded array poisoning: setting `quranKhatam.completedJuz` to 31+ elements or non-int elements.
11. Orphaned subcollection write: creating `/users/userA/customDhikr/w1` when `/users/userA` does not exist.
12. Blanket collection query: `userB` attempting `list` on `/users/userA/dailyRecords`.
