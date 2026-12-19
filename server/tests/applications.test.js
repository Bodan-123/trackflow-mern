import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  createApplicationSchema,
  updateApplicationSchema,
  listQuerySchema,
} from '../src/validators/applicationValidator.js';

const app = createApp();

describe('Health & Error Handling', () => {
  it('GET /api/health returns 200 and service metadata', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.ok(res.body.timestamp);
    assert.ok('database' in res.body);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Route not found/);
  });

  it('returns 400 JSON for malformed JSON payloads', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{"company": "Broken');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Invalid JSON/);
  });
});

describe('API Request Validation', () => {
  it('POST /api/applications rejects missing required fields', async () => {
    const res = await request(app).post('/api/applications').send({});
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.details));
    const fields = res.body.details.map((d) => d.field);
    assert.ok(fields.includes('company'));
    assert.ok(fields.includes('role'));
  });

  it('POST /api/applications rejects invalid jobUrl and status enum', async () => {
    const res = await request(app).post('/api/applications').send({
      company: 'Acme Corp',
      role: 'Intern',
      status: 'Ghosting',
      jobUrl: 'not-a-url',
    });
    assert.equal(res.status, 400);
    const fields = res.body.details.map((d) => d.field);
    assert.ok(fields.includes('status'));
    assert.ok(fields.includes('jobUrl'));
  });

  it('PATCH /api/applications/:id rejects empty update body', async () => {
    const res = await request(app)
      .patch('/api/applications/507f1f77bcf86cd799439011')
      .send({});
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('PATCH /api/applications/:id rejects an invalid ObjectId', async () => {
    const res = await request(app)
      .patch('/api/applications/not-an-id')
      .send({ status: 'Interview' });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Invalid application ID/);
  });

  it('POST /api/applications rejects notes longer than 2000 characters', async () => {
    const res = await request(app).post('/api/applications').send({
      company: 'Acme Corp',
      role: 'Engineer',
      notes: 'a'.repeat(2001),
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('GET /api/applications/:id rejects invalid ObjectId', async () => {
    const res = await request(app).get('/api/applications/not-an-id');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Invalid application ID/);
  });

  it('DELETE /api/applications/:id rejects invalid ObjectId', async () => {
    const res = await request(app).delete('/api/applications/123');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('GET /api/applications rejects invalid query status', async () => {
    const res = await request(app).get('/api/applications?status=InvalidStatus');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });
});

describe('Validator Unit Tests', () => {
  it('trims strings and applies defaults for valid creation payload', () => {
    const parsed = createApplicationSchema.parse({
      company: '  Frigga Cloud  ',
      role: '  Software Developer Intern ',
      appliedDate: '2026-12-19',
    });
    assert.equal(parsed.company, 'Frigga Cloud');
    assert.equal(parsed.role, 'Software Developer Intern');
    assert.equal(parsed.status, 'Applied');
    assert.equal(parsed.priority, 'Medium');
    assert.equal(parsed.workMode, 'Remote');
    assert.ok(parsed.appliedDate instanceof Date);
  });

  it('rejects invalid date strings', () => {
    const result = createApplicationSchema.safeParse({
      company: 'Acme',
      role: 'Engineer',
      followUpDate: 'not-a-date',
    });
    assert.equal(result.success, false);
  });

  it('accepts partial updates with at least one valid field', () => {
    const result = updateApplicationSchema.safeParse({ status: 'Interview' });
    assert.equal(result.success, true);
  });

  it('updateApplicationSchema rejects an invalid jobUrl', () => {
    const result = updateApplicationSchema.safeParse({ jobUrl: 'not-a-url' });
    assert.equal(result.success, false);
  });

  it('defaults sort to newest in list query schema', () => {
    const parsed = listQuerySchema.parse({});
    assert.equal(parsed.sort, 'newest');
  });
});
