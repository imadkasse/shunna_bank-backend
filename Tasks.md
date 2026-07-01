# Tasks

> **Backend Execution Plan for Sunnah Bank**  
> Derived from PRD requirements & current codebase audit.  
> Phases align with the PRD milestones. Tasks are grouped by module.

---

## Phase 1: Auth & Account Setup

### 1.1 - Fix existing Registration Request flow

- [ ] **BUG**: `registration-request.service.ts` - on approval, hard-deletes the request after creating the user. Change to `update status = 'approved'` instead of delete (audit trail).
- [ ] **BUG**: After approval, the created user has `status: 'INVERIFIED'` but the user has not verified email yet. Add a verification step.
- [ ] Send a welcome email to the approved user after admin approves their request.

### 1.2 - Email Verification

- [ ] Add an `email_verified` field to the `User` model (or use the existing `status` enum properly).
- [ ] Generate a verification token when user is created / request approved.
- [ ] Create `POST /auth/verify-email?token=...` endpoint.
- [ ] Send verification email with token link.
- [ ] Mark user as `VERIFIED` when token is validated.

### 1.3 - Password Reset

- [ ] Create `POST /auth/forgot-password` - accepts email, generates reset token, sends email.
- [ ] Create `POST /auth/reset-password` - accepts token + new password, resets passkey_hash.
- [ ] Add `password_reset_token` and `password_reset_expires` fields to `User` model.

### 1.4 - KYC Document Upload

- [ ] Add a `KycDocument` model to Prisma schema (user_id, document_type, file_url, status, uploaded_at, reviewed_at).
- [ ] Create KYC endpoints: `POST /kyc/upload`, `GET /kyc/status`, `PATCH /kyc/:id/review` (admin).
- [ ] Integrate a file storage solution (Minio from ) for document uploads.
- [ ] Wire up KYC status into the user registration flow.

### 1.5 - Profile Management enhancements

- [ ] Add `avatar_url` (profile photo) field to `Customer` model.
- [ ] Create `POST /customers/photo` endpoint to upload profile picture.
- [ ] Add notification preferences (email, push) - could be a `NotificationPreference` model or fields on Customer.

### 1.6 - Fix Auth Guard issues

- [ ] **BUG**: `accounts.controller.ts` - `chargeBalance` uses Roles but only `CustomerGuard`, so admin role is blocked.
- [ ] **BUG**: `users.controller.ts` - Roles decorator is used twice (lines 18 & 20), second one overwrites first.

---

## Phase 2: Send / Receive Money

### 2.1 - External Transfers

- [ ] Create `ExternalAccount` model (id, user_id, bank_name, account_number, routing_number, etc.).
- [ ] Create CRUD for external accounts.
- [ ] Extend the `sendToAnotherAccount` service to support external transfers.

### 2.2 - Receive Money (Payment Links)

- [ ] Create `PaymentLink` model (id, account_id, amount?, description, code, expires_at, is_active).
- [ ] Create `POST /payment-links` - generate a payment link.
- [ ] Create `GET /payment-links/:code` - public resolve endpoint.
- [ ] Create `POST /payment-links/:code/pay` - pay into linked account.
- [ ] Add endpoint to share/copy account number for direct deposits.

### 2.3 - Frequent Recipients

- [ ] Create `FrequentRecipient` model.
- [ ] Automatically save recipients after successful transfers.
- [ ] Create `GET /recipients` endpoint.

### 2.4 - Real-time Notifications

- [ ] Integrate a push notification provider.
- [ ] Send push notification on transfers and card changes.
- [ ] Create `GET /notifications` endpoint.

### 2.5 - Transfer Confirmation Screen Enhancements

- [ ] Make fee calculation configurable (currently hardcoded 500).
- [ ] Display fee to user before confirmation.
- [ ] Add Sharia compliance note to transfer response.
- [ ] Show confirmation receipt after successful transfer.

---

## Phase 3: Card & Transaction Management

### 3.1 - Card Freeze / Unfreeze

- [ ] Add `is_frozen` boolean field (default false) to `Card` model.
- [ ] Add `frozen_at` datetime field to `Card` model.
- [ ] Create freeze/unfreeze endpoints.
- [ ] Reject transactions on frozen cards.
- [ ] Add migration for new fields.

### 3.2 - Card Spend Limits

- [ ] Add `spend_limit`, `spend_limit_period`, `current_spend` fields to `Card` model.
- [ ] Create `PATCH /cards/:id/limit` endpoint.
- [ ] Enforce spend limit during transaction creation.

### 3.3 - Transaction History Filters & Search

- [ ] Enhance `GET /transactions/me/:id` with:
  - Date range filter (`from`, `to` query params)
  - Full-text search on description
  - Proper pagination (page + limit with total count)
  - Sort direction (asc/desc)
- [ ] Include total pages and count metadata in response.

### 3.4 - Transaction Details / Receipts

- [ ] Create `GET /transactions/:id/receipt` endpoint.
- [ ] Create `GET /transactions/:id/receipt/pdf` for PDF download.
- [ ] Create `POST /transactions/:id/share` to email receipt.

### 3.5 - Dashboard Summary Endpoint

- [ ] Create `GET /dashboard` returning:
  - Current balance (sum of all accounts)
  - Recent transactions (last 5)
  - Card status summary (active/frozen count)
  - Pending KYC status

---

## Phase 4: QA, Polish & Launch

### 4.1 - Error Handling

- [ ] **BUG**: `errors.interceptor.ts` is empty. Implement a global exception filter.
- [ ] Add proper HTTP status codes for all endpoints.

### 4.2 - Input Validation

- [ ] Add missing validation decorators to `login-auth.dto.ts` and `create-user.dto.ts`.

### 4.3 - API Documentation

- [ ] Install and configure Swagger.
- [ ] Add Swagger decorators to all DTOs and controllers.
- [ ] Expose Swagger UI at `GET /api/docs`.

### 4.4 - Security Hardening

- [ ] Add rate limiting to auth endpoints.
- [ ] Add Helmet middleware for security headers.
- [ ] Add request body size limiting.
- [ ] Add input sanitization.

### 4.5 - Testing

- [ ] Write unit tests for all services.
- [ ] Write e2e tests for critical flows.
- [ ] Add test database configuration.

### 4.6 - Performance & Scalability

- [ ] Add database indexing for frequently queried fields.
- [ ] Implement Redis caching for balances and sessions.
- [ ] Add pagination to all listing endpoints.
- [ ] Fix N+1 query problems.

### 4.7 - Cleanup Technical Debt

- [ ] Remove hardcoded fee values - move to config.
- [ ] Delete unused files (e.g., `update-auth.dto.ts`).
- [ ] Remove unused imports.
- [ ] Standardize response format across all services.
- [ ] Replace `console.log` with NestJS `Logger`.
- [ ] Fix card controller guard logic.

---

## Bugs Summary (to fix immediately)

| # | File | Bug | Priority |
|---|------|-----|----------|
| 1 | `errors.interceptor.ts` | Empty file - global error handler missing | P0 |
| 2 | `accounts.controller.ts:76-79` | chargeBalance admin blocked by wrong guard | P0 |
| 3 | `users.controller.ts:18-20` | Roles decorator applied twice | P1 |
| 4 | `registration-request.service.ts:123` | Hard-deletes request on approval | P1 |
| 5 | `cards.controller.ts:83-84` | Multiple guards combined incorrectly | P1 |
| 6 | `accounts.service.ts:133` | Hardcoded fee of 500 | P2 |
| 7 | `transactions.service.ts:154` | Hardcoded fee of 500 | P2 |
| 8 | `cards.service.ts:119-124` | remove uses include inside delete | P2 |
| 9 | `login-auth.dto.ts` | Missing validation decorators | P2 |
| 10 | `create-user.dto.ts` | Missing validation decorators | P2 |

---

## Legend

- `[ ]` - Open task (not started)
- `[x]` - Completed task
- **P0** - Critical (blocks launch)
- **P1** - Important (should complete before launch)
- **P2** - Nice to have (enhancement)

---

> **How to update**: When a task is completed, mark it as `[x]` and update the checklist.
