const test = require('node:test');
const assert = require('node:assert/strict');
const dns = require('node:dns').promises;

const Scan = require('../models/scan.model');
const Finding = require('../models/findings.model');
const {
  createScan,
  getScanById,
  getScanFindings,
} = require('./scan.controller');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

test('createScan rejects missing, malformed, non-string, and empty url payloads with 400', async () => {
  const user = { _id: '507f1f77bcf86cd799439011' };
  const invalidBodies = [
    undefined,
    null,
    [],
    'not-an-object',
    {},
    { url: '' },
    { url: '   ' },
    { url: 12345 },
    { url: true },
    { url: ['https://example.com'] },
    { url: { href: 'https://example.com' } },
  ];

  for (const body of invalidBodies) {
    const req = { body, user };
    const res = createMockRes();
    await createScan(req, res);
    assert.equal(
      res.statusCode,
      400,
      `Expected 400 for body ${JSON.stringify(body)}, got ${res.statusCode}`
    );
    assert.equal(res.body?.message, 'Website URL must be a non-empty string');
  }
});

test('createScan accepts a valid public URL and returns 202', async () => {
  const originalLookup = dns.lookup;
  const originalCreate = Scan.create;

  dns.lookup = async () => [{ address: '93.184.216.34', family: 4 }];
  Scan.create = async (doc) => ({
    _id: '507f1f77bcf86cd799439022',
    ...doc,
  });

  try {
    const req = {
      body: { url: '  https://example.com  ' },
      user: { _id: '507f1f77bcf86cd799439011' },
    };
    const res = createMockRes();
    await createScan(req, res);

    assert.equal(res.statusCode, 202);
    assert.equal(res.body.scan.id, '507f1f77bcf86cd799439022');
    assert.equal(res.body.scan.targetUrl, 'https://example.com/');
    assert.equal(res.body.scan.status, 'pending');
  } finally {
    dns.lookup = originalLookup;
    Scan.create = originalCreate;
  }
});

test('getScanById and getScanFindings return 400 for malformed ObjectIds', async () => {
  let findOneCalled = false;
  const originalFindOne = Scan.findOne;
  Scan.findOne = async () => {
    findOneCalled = true;
    return null;
  };

  try {
    const user = { _id: '507f1f77bcf86cd799439011' };
    for (const badId of ['not-an-id', '12345', 'invalid-object-id']) {
      const res1 = createMockRes();
      await getScanById({ params: { id: badId }, user }, res1);
      assert.equal(res1.statusCode, 400);
      assert.equal(res1.body?.message, 'Invalid scan ID');

      const res2 = createMockRes();
      await getScanFindings({ params: { id: badId }, user }, res2);
      assert.equal(res2.statusCode, 400);
      assert.equal(res2.body?.message, 'Invalid scan ID');
    }
    assert.equal(findOneCalled, false);
  } finally {
    Scan.findOne = originalFindOne;
  }
});

test('getScanById and getScanFindings preserve cross-user 404 authorization', async () => {
  const originalFindOne = Scan.findOne;
  const originalFindingFind = Finding.find;
  const capturedQueries = [];

  Scan.findOne = async (query) => {
    capturedQueries.push(query);
    return null;
  };
  Finding.find = async () => {
    throw new Error('Should not query findings when scan is unauthorized/missing');
  };

  try {
    const req = {
      params: { id: '507f1f77bcf86cd799439099' },
      user: { _id: '507f1f77bcf86cd799439011' },
    };

    const res1 = createMockRes();
    await getScanById(req, res1);
    assert.equal(res1.statusCode, 404);
    assert.equal(res1.body?.message, 'Scan not found');

    const res2 = createMockRes();
    await getScanFindings(req, res2);
    assert.equal(res2.statusCode, 404);
    assert.equal(res2.body?.message, 'Scan not found');

    assert.deepEqual(capturedQueries, [
      { _id: '507f1f77bcf86cd799439099', userId: '507f1f77bcf86cd799439011' },
      { _id: '507f1f77bcf86cd799439099', userId: '507f1f77bcf86cd799439011' },
    ]);
  } finally {
    Scan.findOne = originalFindOne;
    Finding.find = originalFindingFind;
  }
});
