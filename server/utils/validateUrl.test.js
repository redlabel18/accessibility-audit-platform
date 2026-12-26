const test = require('node:test');
const assert = require('node:assert/strict');
const dns = require('node:dns').promises;

const validateUrl = require('./validateUrl');
const { isPublicAddress } = validateUrl;

const withMockLookup = async (addresses, fn) => {
  const originalLookup = dns.lookup;
  dns.lookup = async () => addresses;
  try {
    return await fn();
  } finally {
    dns.lookup = originalLookup;
  }
};

test('rejects Azure WireServer/metadata IP 168.63.129.16 and its NAT64 form', async () => {
  assert.equal(isPublicAddress('168.63.129.16'), false);
  assert.equal(isPublicAddress('64:ff9b::a83f:8110'), false);
  assert.equal(isPublicAddress('64:ff9b::168.63.129.16'), false);
  assert.equal(isPublicAddress('::ffff:168.63.129.16'), false);

  await withMockLookup([{ address: '168.63.129.16', family: 4 }], async () => {
    await assert.rejects(
      () => validateUrl('https://metadata-test.example/'),
      /Private or internal IP addresses are not allowed/
    );
  });

  await withMockLookup(
    [{ address: '64:ff9b::a83f:8110', family: 6 }],
    async () => {
      await assert.rejects(
        () => validateUrl('https://nat64-metadata-test.example/'),
        /Private or internal IP addresses are not allowed/
      );
    }
  );
});

test('continues rejecting private, loopback, link-local, mapped, and local NAT64 addresses', () => {
  const blocked = [
    '0.0.0.1',
    '10.0.0.1',
    '100.64.0.1',
    '127.0.0.1',
    '169.254.169.254',
    '172.16.0.1',
    '192.168.1.1',
    '224.0.0.1',
    '240.0.0.1',
    '::1',
    'fc00::1',
    'fe80::1',
    '::ffff:1.1.1.1',
    '::ffff:127.0.0.1',
    '64:ff9b::7f00:1',
    '64:ff9b::a9fe:a9fe',
    '64:ff9b::a00:1',
    '64:ff9b::c0a8:101',
    '64:ff9b:1::401d:1101',
  ];

  for (const addr of blocked) {
    assert.equal(isPublicAddress(addr), false, `Expected ${addr} to be blocked`);
  }
});

test('continues allowing public IPv4, public IPv6, and public NAT64 addresses', async () => {
  const allowed = [
    '1.1.1.1',
    '64.29.17.1',
    '216.198.79.1',
    '168.63.129.15',
    '168.63.129.17',
    '2606:4700:8d75:72db:f2d7:499:ef6b:ff98',
    '64:ff9b::401d:1101',
    '64:ff9b::d8c6:4f01',
  ];

  for (const addr of allowed) {
    assert.equal(isPublicAddress(addr), true, `Expected ${addr} to be allowed`);
  }

  await withMockLookup(
    [
      { address: '64.29.17.1', family: 4 },
      { address: '64:ff9b::401d:1101', family: 6 },
    ],
    async () => {
      const normalized = await validateUrl('https://public-nat64.example/path');
      assert.equal(normalized, 'https://public-nat64.example/path');
    }
  );
});

test('rejects URLs when any resolved address is 168.63.129.16 or 64:ff9b::a83f:8110', async () => {
  await withMockLookup(
    [
      { address: '216.198.79.1', family: 4 },
      { address: '64:ff9b::a83f:8110', family: 6 },
    ],
    async () => {
      await assert.rejects(
        () => validateUrl('https://mixed-nat64.example/'),
        /Private or internal IP addresses are not allowed/
      );
    }
  );
});

test('rejects disallowed schemes, credentials, and internal hostnames', async () => {
  await assert.rejects(() => validateUrl(''), /non-empty string/);
  await assert.rejects(() => validateUrl('   '), /non-empty string/);
  await assert.rejects(() => validateUrl(null), /non-empty string/);
  await assert.rejects(() => validateUrl({ url: 'https://example.com' }), /non-empty string/);
  await assert.rejects(() => validateUrl('ftp://example.com'), /Only HTTP and HTTPS/);
  await assert.rejects(() => validateUrl('https://user:pass@example.com'), /credentials/);
  await assert.rejects(() => validateUrl('http://localhost:5000'), /Private or internal URLs/);
  await assert.rejects(() => validateUrl('http://localhost./'), /Private or internal URLs/);
  await assert.rejects(() => validateUrl('http://localhost.../'), /Private or internal URLs/);
  await assert.rejects(() => validateUrl('http://sub.localhost./'), /Private or internal URLs/);
  await assert.rejects(() => validateUrl('http://service.local./'), /Private or internal URLs/);
  await assert.rejects(() => validateUrl('http://service.internal'), /Private or internal URLs/);
  await assert.rejects(() => validateUrl('http://service.internal./'), /Private or internal URLs/);
  await assert.rejects(() => validateUrl('http://168.63.129.16/'), /Private or internal IP/);
  await assert.rejects(() => validateUrl('http://[64:ff9b::a83f:8110]/'), /Private or internal IP/);
  await assert.rejects(() => validateUrl('http://[64:ff9b::127.0.0.1]/'), /Private or internal IP/);
  await assert.rejects(() => validateUrl('http://[::1]/'), /Private or internal IP/);
});
