# Security Specification — Zuya Football Manager

## 1. Data Invariants

1. **Identity Integrity**: A `ManagerProfile` at `/users/{userId}` can only be read or written by `request.auth.uid == userId` or a verified Owner/Admin.
2. **Parent Ownership (Master Gate)**: A `CareerSave` at `/users/{userId}/careers/{careerId}` requires the parent `/users/{userId}` document to exist, `ownerId == userId == request.auth.uid`, and verified email status.
3. **Privilege Separation (RBAC)**: Only verified Owner/Admin (`anugerahuggah3@gmail.com` with `email_verified == true` or existing `/admins/{uid}`) may register in `/admins/{uid}` or set `infiniteEuro`, `ownerFreeTransfers`, or `ownerVictoryBoost` to `true`, or exceed standard starting/career Euro limits arbitrarily.
4. **Immutable Fields**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation; timestamps (`createdAt` / `updatedAt`) must equal `request.time`.
5. **Path & Size Guards**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string/map field enforces bounded sizes.

## 2. The "Dirty Dozen" Payloads

1. Unauthenticated write to `/users/u1/careers/c1` -> `PERMISSION_DENIED`.
2. Unverified email (`email_verified: false`) claiming `anugerahuggah3@gmail.com` creating `/admins/u2` -> `PERMISSION_DENIED`.
3. Non-admin user creating `/admins/u2` -> `PERMISSION_DENIED`.
4. User `u2` reading `/users/u1` or `/users/u1/careers/c1` -> `PERMISSION_DENIED`.
5. User `u1` setting `infiniteEuro: true` on `CareerSave` -> `PERMISSION_DENIED`.
6. User `u1` setting `ownerVictoryBoost: true` or `ownerFreeTransfers: true` -> `PERMISSION_DENIED`.
7. Shadow update injecting ghost field `isAdmin: true` on `/users/u1` -> `PERMISSION_DENIED`.
8. Modifying immutable `ownerId` or `createdAt` on `CareerSave` update -> `PERMISSION_DENIED`.
9. Client-forged timestamp (`updatedAt: "2020-01-01T00:00:00Z"`) instead of `request.time` -> `PERMISSION_DENIED`.
10. Oversized `clubName` (> 64 chars) or invalid `formation: "9-9-9"` -> `PERMISSION_DENIED`.
11. Invalid path variable ID containing slashes or > 128 chars -> `PERMISSION_DENIED`.
12. Blanket `list` query on `/users` or `/admins` by non-admin -> `PERMISSION_DENIED`.
