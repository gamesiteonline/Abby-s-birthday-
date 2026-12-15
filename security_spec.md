# Security Specification — Abby's Birthday Wishes Universe

## 1. Data Invariants
1. Every document in `/wishes/{wishId}` MUST have a valid alphanumeric/hyphen/underscore `wishId` (`1..128` chars).
2. Every wish MUST contain strictly the 4 fields `from`, `role`, `message`, and `createdAt` (no extra shadow/ghost fields allowed).
3. `from` and `role` MUST be non-empty strings up to `40` characters; `message` MUST be a non-empty string up to `280` characters.
4. `createdAt` MUST strictly equal `request.time` (server timestamp, never client-forged).
5. Wishes are immutable once created (`update` is denied for all clients) to prevent tampering or defacement of other guests' wishes.
6. Only a verified administrator (`gamesiteonlinetz@gmail.com` with `email_verified == true`) may delete a wish.

## 2. Adversarial Payloads ("Dirty Dozen") Tested Against Rules
1. Ghost field injection: `{ from: "Guest", role: "Friend", message: "HBD!", createdAt: serverTimestamp(), isAdmin: true }` -> DENIED (`hasOnly` rejects).
2. Missing required field: `{ from: "Guest", message: "HBD!", createdAt: serverTimestamp() }` -> DENIED (`hasAll` rejects).
3. Oversized message (> 280 chars) -> DENIED (`size() <= 280` rejects).
4. Empty sender name `from: ""` -> DENIED (`size() >= 1` rejects).
5. Client-forged timestamp `createdAt: "2020-01-01"` -> DENIED (`createdAt == request.time` rejects).
6. Wrong field type `from: 12345` -> DENIED (`is string` rejects).
7. Poisoned document ID `/wishes/bad id with spaces` -> DENIED (`isValidId` rejects).
8. Oversized document ID (> 128 chars) -> DENIED (`id.size() <= 128` rejects).
9. Update attempt modifying another visitor's `message` -> DENIED (`allow update: if false`).
10. Unauthenticated delete attempt -> DENIED (`isAdmin()` rejects).
11. Unverified email admin spoof delete attempt (`email_verified: false`) -> DENIED (`email_verified == true` rejects).
12. Write to undeclared collection `/admins/attacker` -> DENIED (default-deny catch-all rejects).
