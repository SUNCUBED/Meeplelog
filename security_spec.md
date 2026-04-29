# Security Specification

## Data Invariants
1. A session must belong to the authenticated user (`userId` match).
2. All strings must have size limits (e.g., game title < 200 chars).
3. Player scores list must be finite (e.g., < 20 players).
4. `userId` field in the document must match the path variable `{userId}`.

## The Dirty Dozen Payloads (Fail Cases)
1. **Identity Theft**: Creating a session in someone else's path (`/users/victimId/sessions/123`).
2. **Resource Poisoning**: Extremely long game title (1MB string).
3. **Invalid Player Data**: Setting score to a string instead of number.
4. **Spoofed Winner**: Multiple winners if the logic doesn't strictly check (though rules might not be able to enforce exactly one winner easily without loops, we can at least check type).
5. **Path ID Poisoning**: Using a 1MB string as `sessionId`.
6. **Self-Promotion**: Updating another user's profile.
7. **Time Travel**: Manually setting a `createdAt` in the future.
8. **Shadow Fields**: Adding `isVerified: true` to a session document.
9. **Orphaned Writes**: Creating a session without a valid `userId`.
10. **Query Scraping**: Listing sessions of another user.
11. **Immutability Breach**: Changing the `userId` of an existing session.
12. **Type Mismatch**: Sending an array for a field that should be a string.

## Test Strategy
All the above payloads should return `PERMISSION_DENIED`. I will enforce these via standard helpers and `isValidSession` logic.
