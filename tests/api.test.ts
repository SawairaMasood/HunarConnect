import http from 'http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seedDatabaseIfEmpty } from '../prisma/seed.js';
import { createApiApp } from '../server/src/app.js';
import { prisma } from '../server/src/config/prisma.js';
import { hashPassword, verifyPassword } from '../server/src/utils/password.js';
import { registerSchema, serviceCreateSchema } from '../server/src/validators/schemas.js';

describe('HunarConnect Core Security & Validation', () => {
  it('hashes and verifies passwords with scrypt and rejects mismatches', async () => {
    const hash = await hashPassword('HunarSkill2026!');
    expect(hash).toContain(':');
    expect(await verifyPassword('HunarSkill2026!', hash)).toBe(true);
    expect(await verifyPassword('WrongPass123!', hash)).toBe(false);
  });

  it('validates registration fields and rejects mismatched passwords', () => {
    const ok = registerSchema.safeParse({
      fullName: 'Fatima Noor',
      email: 'fatima@example.com',
      phone: '+92-300-5551234',
      password: 'StrongPassword1',
      confirmPassword: 'StrongPassword1',
      province: 'Punjab',
      district: 'Lahore',
      cityVillage: 'Model Town',
      preferredLanguage: 'ur',
      role: 'WORKER',
    });
    expect(ok.success).toBe(true);

    const bad = registerSchema.safeParse({
      fullName: 'Fatima Noor',
      email: 'fatima@example.com',
      phone: '+92-300-5551234',
      password: 'StrongPassword1',
      confirmPassword: 'DifferentPassword',
      province: 'Punjab',
      district: 'Lahore',
      cityVillage: 'Model Town',
      preferredLanguage: 'en',
      role: 'WORKER',
    });
    expect(bad.success).toBe(false);
  });

  it('validates service creation payloads', () => {
    const valid = serviceCreateSchema.safeParse({
      categoryId: 'cat_1',
      title: 'Custom Phulkari Embroidery',
      description: 'Traditional hand-stitched cotton dupatta with neat finishing.',
      pricingType: 'FIXED',
      priceMin: 3500,
      serviceLocation: 'Lahore',
      workMode: 'HOME_BASED',
    });
    expect(valid.success).toBe(true);
  });
});

describe('HunarConnect HTTP API & RBAC Integration', () => {
  let server: http.Server;
  let baseUrl = '';
  let createdWorkerEmail = '';
  let createdAlertEmail = '';

  beforeAll(async () => {
    await seedDatabaseIfEmpty();
    const app = createApiApp();
    server = await new Promise<http.Server>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const addr = server.address();
    if (addr && typeof addr !== 'string') {
      baseUrl = `http://127.0.0.1:${addr.port}`;
    }
  });

  afterAll(async () => {
    if (createdWorkerEmail) {
      await prisma.user.deleteMany({ where: { email: createdWorkerEmail } });
    }
    if (createdAlertEmail) {
      await prisma.contactInquiry.deleteMany({ where: { email: createdAlertEmail } });
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('serves /api/health, 12 seeded categories, and clean non-fabricated public endpoints', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    expect(healthRes.status).toBe(200);
    const health = await healthRes.json();
    expect(health.status).toBe('ok');

    const catsRes = await fetch(`${baseUrl}/api/marketplace/categories`);
    expect(catsRes.status).toBe(200);
    const catsData = await catsRes.json();
    expect(Array.isArray(catsData.categories)).toBe(true);
    expect(catsData.categories.length).toBe(12);

    const workersRes = await fetch(`${baseUrl}/api/marketplace/workers`);
    expect(workersRes.status).toBe(200);
    const workersData = await workersRes.json();
    expect(Array.isArray(workersData.items)).toBe(true);

    const oppRes = await fetch(`${baseUrl}/api/opportunities`);
    expect(oppRes.status).toBe(200);
    const oppData = await oppRes.json();
    expect(Array.isArray(oppData.items)).toBe(true);

    const trainRes = await fetch(`${baseUrl}/api/training`);
    expect(trainRes.status).toBe(200);
    const trainData = await trainRes.json();
    expect(Array.isArray(trainData.programs)).toBe(true);
  });

  it('registers opportunity alert subscriptions cleanly', async () => {
    createdAlertEmail = `alert.${Date.now()}@example.com`;
    const alertRes = await fetch(`${baseUrl}/api/opportunity-alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: createdAlertEmail,
        district: 'Lahore',
        interest: 'Technology',
      }),
    });
    expect(alertRes.status).toBe(201);
    const alertBody = await alertRes.json();
    expect(alertBody.message).toBeTruthy();
  });

  it('registers a worker, updates account settings, creates a service, and denies /api/admin/overview', async () => {
    createdWorkerEmail = `test.worker.${Date.now()}@example.com`;
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test Artisan',
        email: createdWorkerEmail,
        phone: '+92-300-1112233',
        password: 'TestPassword123',
        confirmPassword: 'TestPassword123',
        province: 'Punjab',
        district: 'Lahore',
        tehsil: 'Lahore City',
        cityVillage: 'Gulberg',
        preferredLanguage: 'en',
        role: 'WORKER',
      }),
    });
    expect(regRes.status).toBe(201);
    const regBody = await regRes.json();
    expect(regBody.token).toBeTruthy();
    expect(regBody.user.role).toBe('WORKER');

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${regBody.token}` },
    });
    expect(meRes.status).toBe(200);
    const meBody = await meRes.json();
    expect(meBody.user.email).toBe(createdWorkerEmail);

    const accountRes = await fetch(`${baseUrl}/api/auth/account`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regBody.token}`,
      },
      body: JSON.stringify({
        preferredLanguage: 'ur',
        cityVillage: 'Model Town',
      }),
    });
    expect(accountRes.status).toBe(200);
    const accountBody = await accountRes.json();
    expect(accountBody.user.preferredLanguage).toBe('ur');

    const catsRes = await fetch(`${baseUrl}/api/marketplace/categories`);
    const catsBody = await catsRes.json();
    const firstCatId = catsBody.categories[0].id;

    const svcRes = await fetch(`${baseUrl}/api/worker/services`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regBody.token}`,
      },
      body: JSON.stringify({
        categoryId: firstCatId,
        title: 'Custom Craft Embroidery',
        description: 'Traditional hand-stitched embroidery with clean cotton finishing.',
        pricingType: 'FIXED',
        priceMin: 3200,
        serviceLocation: 'Lahore',
        workMode: 'HOME_BASED',
      }),
    });
    expect(svcRes.status).toBe(201);

    const adminDeniedRes = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${regBody.token}` },
    });
    expect(adminDeniedRes.status).toBe(403);
  });
});
