# Firebase & Firebase AI Logic Migration Guide

HunarConnect's local SQLite + Express architecture is intentionally structured behind repository and auth adapter interfaces for clean Phase 2 migration to Firebase.

## 1. Authentication Migration (`IAuthAdapter`)
- Replace `localAuthAdapter` (`server/src/middleware/auth.ts`) with Firebase Admin SDK `getAuth().verifyIdToken(token)` on protected routes, and Firebase Auth Web SDK (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, phone OTP) on the client (`src/contexts/AuthContext.tsx`).
- Sync user roles (`WORKER`, `CUSTOMER`, `PROVIDER`, `ADMIN`) via Firebase Custom Claims + Firestore `/users/{uid}`.

## 2. SQLite to Cloud Firestore Mapping
| Prisma Model | Firestore Collection Path | Notes |
|---|---|---|
| `User` | `/users/{userId}` | Public display subset vs private PII subcollection |
| `WorkerProfile` | `/workerProfiles/{userId}` | Indexed by `district`, `workType`, `isVerified` |
| `Category` | `/categories/{categoryId}` | Static/admin-managed reference collection |
| `Service` | `/services/{serviceId}` | Indexed by `categoryId`, `workerId`, `isActive` |
| `PortfolioItem` | `/workerProfiles/{userId}/portfolio/{itemId}` | Images stored in Firebase Storage |
| `Opportunity` | `/opportunities/{opportunityId}` | Indexed by `status`, `district`, `type` |
| `Application` | `/opportunities/{oppId}/applications/{appId}` | Enforce applicant ownership in `firestore.rules` |
| `TrainingProgram` | `/trainingPrograms/{programId}` | Enrollments in subcollection |
| `Conversation` / `Message` | `/conversations/{convoId}/messages/{msgId}` | Real-time `onSnapshot` listeners |
| `Notification` | `/users/{userId}/notifications/{notifId}` | User-scoped real-time listener |
| `VerificationRequest` | `/verificationRequests/{reqId}` | Admin-only read/approve via Custom Claims |
| `Report` & `AdminAuditLog` | `/reports/{id}`, `/adminAuditLogs/{id}` | Immutable admin audit trail |

## 3. Firebase Storage & App Check
- Replace `/api/uploads` (`uploads/`) with `firebase/storage` (`workers/{uid}/portfolio/...` and protected `verifications/{uid}/...`).
- Enable Firebase App Check (`ReCaptchaEnterpriseProvider`) before activating Firebase AI Logic.

## 4. Firebase AI Logic (#BuildHybridAI 2026)
- Update `src/services/aiService.ts` to initialize `getAI(app, { backend: new GoogleAIBackend() })` with `InferenceMode.PREFER_ON_DEVICE` (Gemini Nano on supported browsers) and automatic cloud Gemini fallback.
