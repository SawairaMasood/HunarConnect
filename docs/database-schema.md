# HunarConnect Database Schema (`prisma/schema.prisma`)

Local development uses SQLite via Prisma ORM (`prisma/dev.db`), covering all core entities:

1. `User` — Accounts with roles (`WORKER`, `CUSTOMER`, `PROVIDER`, `ADMIN`), scrypt password hashes, language preference (`en`/`ur`), and Pakistan location fields.
2. `WorkerProfile` — Headline, bilingual bio, years of experience, privacy toggles (`showExactLocality`, `allowDirectPhone`), verification status, onboarding step, and completion percentage.
3. `Category` & `Skill` & `WorkerSkill` — 14 core skill categories and worker proficiency mappings.
4. `Service` — Worker service listings with PKR pricing (`FIXED`, `HOURLY`, `QUOTE`) and work mode.
5. `PortfolioItem` — Visual work samples with image URLs, dates, and skills used.
6. `Organization` & `Opportunity` — Employment, apprenticeships, remote work, grants, and scholarships.
7. `Application` — Worker applications with cover notes, attachments, and status tracking.
8. `TrainingProgram` & `TrainingEnrollment` — Vocational workshops and learning progress tracking.
9. `ServiceRequest` & `Review` — Customer bookings and verified post-completion reviews.
10. `Conversation` & `Message` & `Notification` — Direct messaging with block controls and notifications.
11. `SavedItem`, `VerificationRequest`, `Report`, `AdminAuditLog`, `PasswordResetToken`, `ContactInquiry`.
