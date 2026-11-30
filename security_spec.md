# Security Specification — RRB NTPC UG 2026 GK & GS Mastery Studio

## 1. Data Invariants
1. **Owner-Only Profile & Study State**: A user authenticated via Firebase Google Auth (`request.auth != null && request.auth.token.email_verified == true`) may only read, create, update, or delete documents under `/users/{userId}/...` where `userId == request.auth.uid`.
2. **Path Variable Hardening**: Every single-document operation (`get`, `create`, `update`, `delete`) validates `isValidId(userId)` and `isValidId(docId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
3. **Immutable Ownership & Timestamps**: `ownerId` / `uid` must match `request.auth.uid` on creation and never change on update; `createdAt` is validated against `request.time` on create and remains immutable on update; `updatedAt` must equal `request.time`.
4. **No Shadow Fields / Ghost Keys**: Every create enforces `.keys().hasAll(...) && .keys().hasOnly(...)`; every update checks `isValidEntity(incoming())` first and uses `affectedKeys().hasOnly(...)`.
5. **No Blanket List Scraping**: Cross-user `list` queries are denied (`allow list: if false` at root and only owner-matched `resource.data.ownerId == request.auth.uid` inside `/users/{userId}/...`).

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/study/state`
2. Unauthenticated write to `/users/u1/profile/private`
3. Authenticated user `u2` reading `u1`'s `/users/u1/profile/private` (PII cross-tenant read)
4. Authenticated user `u2` writing `u1`'s `/users/u1/study/state` (cross-tenant overwrite)
5. Unverified email (`email_verified: false`) writing `/users/u1/study/state`
6. User `u1` creating `/users/u1/study/state` with `ownerId: "u2"` (Identity spoofing)
7. User `u1` injecting a ghost field `{ isAdmin: true }` into `/users/u1/profile/private` (Shadow update)
8. User `u1` supplying a spoofed future `createdAt` instead of `request.time`
9. User `u1` mutating `createdAt` or `ownerId` during an update
10. User `u1` injecting a >128-char invalid docId `/users/u1/study/aaaa...` (ID poisoning)
11. User `u1` sending wrong primitive types (`schemaVersion: "one"` instead of int, or `highRoiOrder: "yes"`)
12. User `u1` performing a collection-group or cross-user `list` query outside their UID
