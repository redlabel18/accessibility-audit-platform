const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const helmet = require('helmet');

// Ensure env validation succeeds without reading real secrets.
process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017/test';
process.env.JWT_SECRET ||= 'test-secret-not-for-production';
process.env.SCANNER_WORKER_URL ||= 'http://127.0.0.1:5100';
process.env.SCANNER_WORKER_TOKEN ||= 'test-worker-token';

const { createRateLimiter } = require('./rateLimit.middleware');

const withServer = async (app, fn) => {
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    return await fn(baseUrl);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
};

test('rate limiter returns 429 JSON after max requests and leaves GET routes unlimited', async () => {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({ contentSecurityPolicy: false, hsts: false }));
  app.use(express.json({ limit: '100kb' }));

  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 2,
    message: 'Too many test requests.',
  });

  app.post('/limited', limiter, (req, res) => {
    res.status(200).json({ ok: true });
  });
  app.get('/unlimited', (req, res) => {
    res.status(200).json({ ok: true });
  });

  await withServer(app, async (baseUrl) => {
    const r1 = await fetch(`${baseUrl}/limited`, { method: 'POST' });
    const r2 = await fetch(`${baseUrl}/limited`, { method: 'POST' });
    const r3 = await fetch(`${baseUrl}/limited`, { method: 'POST' });

    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(r3.status, 429);
    assert.equal(r1.headers.get('x-powered-by'), null);
    assert.equal(r1.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(r1.headers.get('content-security-policy'), null);
    assert.ok(r3.headers.get('ratelimit') || r3.headers.get('retry-after'));

    const body = await r3.json();
    assert.deepEqual(body, {
      success: false,
      message: 'Too many test requests.',
    });

    // Unrelated GET requests should not be throttled.
    for (let i = 0; i < 5; i += 1) {
      const g = await fetch(`${baseUrl}/unlimited`);
      assert.equal(g.status, 200);
    }
  });
});

test('per-user keyGenerator isolates limits across authenticated users', async () => {
  const app = express();
  const scanLimiter = createRateLimiter({
    windowMs: 60_000,
    max: 1,
    message: 'Too many scan requests.',
    keyGenerator: (req) => `user:${req.headers['x-test-user']}`,
  });

  app.post('/api/scans', scanLimiter, (req, res) => {
    res.status(202).json({ accepted: true });
  });

  await withServer(app, async (baseUrl) => {
    const a1 = await fetch(`${baseUrl}/api/scans`, {
      method: 'POST',
      headers: { 'x-test-user': 'user-a' },
    });
    const a2 = await fetch(`${baseUrl}/api/scans`, {
      method: 'POST',
      headers: { 'x-test-user': 'user-a' },
    });
    const b1 = await fetch(`${baseUrl}/api/scans`, {
      method: 'POST',
      headers: { 'x-test-user': 'user-b' },
    });

    assert.equal(a1.status, 202);
    assert.equal(a2.status, 429);
    assert.equal(b1.status, 202);
  });
});

test('malformed and oversized JSON bodies return 400 and 413 JSON responses', async () => {
  const app = express();
  app.use(express.json({ limit: '50b' }));
  app.post('/echo', (req, res) => res.json(req.body));
  app.use((err, req, res, next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({
        success: false,
        message: 'Invalid JSON request body',
      });
    }
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({
        success: false,
        message: 'Request body is too large',
      });
    }
    return next(err);
  });

  await withServer(app, async (baseUrl) => {
    const badJson = await fetch(`${baseUrl}/echo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"url":',
    });
    assert.equal(badJson.status, 400);
    assert.deepEqual(await badJson.json(), {
      success: false,
      message: 'Invalid JSON request body',
    });

    const tooLarge = await fetch(`${baseUrl}/echo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://example.com/' + 'a'.repeat(100) }),
    });
    assert.equal(tooLarge.status, 413);
    assert.deepEqual(await tooLarge.json(), {
      success: false,
      message: 'Request body is too large',
    });
  });
});
