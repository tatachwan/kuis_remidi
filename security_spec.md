# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Single-Attempt Enforcement**: Each authenticated participant (`request.auth.uid`) may create at most ONE document at `/attempts/{userId}` where `userId == request.auth.uid`.
2. **Terminal State Locking**: Once an attempt transitions from `status: "in_progress"` to `status: "submitted"`, it is permanently immutable for the participant (`allow update` and `allow delete` denied).
3. **Identity & Email Integrity**: `uid` must equal `request.auth.uid`, `email` must equal `request.auth.token.email`, and `request.auth.token.email_verified == true` is required on all writes.
4. **Temporal Integrity**: `startedAt` on create and `submittedAt` on submit must strictly equal `request.time`. `startedAt` and `uid` and `email` are immutable after creation.
5. **Score & Array Bounds**: `answers` must always be a list of length 20 with valid integer bounds (`-1..3` checked at index 0). `correctCount` must be `0..20`, `score` must be `0..78`, and `correctCount` must equal the sum of `topicScores` (`computational + scrapingConcept + scrapingModules`).
6. **PII Isolation**: Participants can only `get` their own `/attempts/{userId}` document or `list` where `resource.data.uid == request.auth.uid`. Only verified admins (`tfj031501@gmail.com` or `/admins/{uid}`) may list or read all participants' attempts.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous request creating `/attempts/user1`.
2. **UID Spoofing**: Authenticated `user1` creating `/attempts/user2` with `uid: "user2"`.
3. **Mismatched UID Field**: Authenticated `user1` creating `/attempts/user1` with `uid: "user2"`.
4. **Email Spoofing**: Authenticated `user1` creating `/attempts/user1` with `email: "other@school.id"`.
5. **Unverified Email Write**: Authenticated user with `email_verified: false` creating `/attempts/user1`.
6. **Ghost / Shadow Field Injection**: Authenticated `user1` creating `/attempts/user1` with extra key `isAdmin: true` or `bypassLimit: true`.
7. **Pre-Submitted Create Shortcut**: Authenticated `user1` creating `/attempts/user1` directly with `status: "submitted"` and `score: 78`.
8. **Client-Forged Timestamp**: Creating `/attempts/user1` with backdated `startedAt` != `request.time`.
9. **Re-attempt After Submission (Terminal Lock Bypass)**: Updating `/attempts/user1` when existing `status == "submitted"` back to `"in_progress"` or changing `score`.
10. **Score Inflation > 78**: Submitting `/attempts/user1` with `score: 100` or `correctCount: 25`.
11. **Topic Score Mismatch**: Submitting `/attempts/user1` with `correctCount: 20` while `topicScores` sum to `5`.
12. **PII / Cross-Student List**: Authenticated `user1` running a blanket `list` query on `/attempts` without `where("uid", "==", "user1")`, or reading `/attempts/user2`.
