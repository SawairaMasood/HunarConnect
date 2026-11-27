# HunarConnect System Architecture

## Overview
HunarConnect is a full-stack, mobile-first Progressive Web Application designed for rural and semi-urban communities in Pakistan, starting with a pilot focused on District Chakwal and architected for nationwide expansion.

## Layers
1. **Client (`src/`)**: React 19 + TypeScript + Vite + Tailwind CSS v4 + TanStack Query + React Hook Form + Zod + Motion + Three.js (`HeroNetworkCanvas`) + `vite-plugin-pwa`.
2. **REST API (`server/src/`)**: Express.js + TypeScript + Zod validation + Helmet + CORS + Rate Limiting + Multer file validation (`2MB`, strict image/PDF whitelist) + Scrypt password hashing + JWT / HttpOnly cookie auth + Role-Based Access Control (`WORKER`, `CUSTOMER`, `PROVIDER`, `ADMIN`).
3. **Repository & Adapter Layer (`server/src/repositories/`)**: Clean interfaces (`IAuthAdapter`, `marketplaceRepository`, `opportunityRepository`, `trainingRepository`) decoupling Express controllers from SQLite/Prisma so Cloud Firestore & Firebase Authentication can replace local adapters in Phase 2.
4. **AI Service Abstraction (`src/services/aiService.ts`)**: Prepared for Firebase AI Logic (`#BuildHybridAI 2026` hybrid on-device Gemini Nano + cloud fallback). Displays an honest integration-pending state until Firebase AI Logic credentials are configured.
