# HunarConnect REST API Documentation

All API routes are mounted under `/api`. Protected routes require either a valid `hc_session` HttpOnly cookie or `Authorization: Bearer <token>` header.

## Authentication
- `POST /api/auth/register` — Register a new user (`WORKER`, `CUSTOMER`, `PROVIDER`).
- `POST /api/auth/login` — Authenticate with email and password.
- `POST /api/auth/logout` — Clear session cookie.
- `GET /api/auth/me` — Fetch authenticated user and worker profile.
- `POST /api/auth/forgot-password` — Generate password reset token.
- `POST /api/auth/reset-password` — Reset password using token.
- `GET /api/auth/admin-status` — Check whether initial admin claim is available.
- `POST /api/auth/admin-bootstrap` — Claim first-run admin or sign in with `ADMIN_PASSCODE`.

## Public Marketplace & Discovery
- `GET /api/marketplace/categories` — List active skill categories with counts.
- `GET /api/marketplace/locations` — List Pakistan provinces, districts, and tehsils.
- `GET /api/marketplace/stats` — Live database counts (explicitly flagging demo records).
- `GET /api/marketplace/workers` — Search & filter workers (`q`, `category`, `province`, `district`, `workType`, `availability`, `verifiedOnly`, `womenOnly`, `minPrice`, `maxPrice`, `page`, `limit`, `sort`).
- `GET /api/marketplace/workers/:id` — Public worker profile respecting privacy toggles.

## Worker Dashboard (`WORKER`)
- `GET /api/worker/dashboard` — KPIs, profile, services, portfolio, inquiries, applications, notifications.
- `PUT /api/worker/profile` — Update onboarding step, bio, skills, experience, and privacy settings.
- `POST /api/worker/services`, `PUT /api/worker/services/:id`, `DELETE /api/worker/services/:id`
- `POST /api/worker/portfolio`, `DELETE /api/worker/portfolio/:id`
- `POST /api/worker/verification` — Submit verification documents.
- `PATCH /api/worker/requests/:id` — Accept/complete/cancel customer service requests.

## Customer, Opportunities, Training & Messaging
- `GET /api/customer/requests`, `POST /api/customer/requests`, `PATCH /api/customer/requests/:id`
- `POST /api/customer/reviews`, `GET /api/customer/saved`, `POST /api/customer/saved`
- `GET /api/opportunities`, `GET /api/opportunities/:id`, `POST /api/opportunities` (`PROVIDER`/`ADMIN`), `POST /api/opportunities/:id/apply`, `PATCH /api/opportunities/applications/:id/withdraw`
- `GET /api/training`, `POST /api/training/:id/enroll`, `GET /api/training/enrollments/mine`, `PATCH /api/training/enrollments/:id`
- `GET /api/messages/conversations`, `GET /api/messages/conversations/:id`, `POST /api/messages/send`, `POST /api/messages/conversations/:id/block`
- `GET /api/messages/notifications`, `PATCH /api/messages/notifications/:id/read`, `PATCH /api/messages/notifications/read-all`
- `POST /api/uploads`, `POST /api/reports`, `POST /api/contact`

## Admin Panel (`ADMIN` only)
- `GET /api/admin/overview` — Platform KPIs, district breakdown, category distribution.
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`
- `GET /api/admin/verifications`, `PATCH /api/admin/verifications/:id`
- `GET /api/admin/opportunities`, `PATCH /api/admin/opportunities/:id/moderate`
- `GET /api/admin/reports`, `PATCH /api/admin/reports/:id`
- `POST /api/admin/categories`, `GET /api/admin/audit-logs`
