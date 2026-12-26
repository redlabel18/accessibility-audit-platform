const dns = require('dns').promises;
const ipaddr = require('ipaddr.js');

// Cloud platform / metadata IPv4 addresses that ipaddr.js classifies as unicast.
const BLOCKED_SPECIAL_IPV4 = new Set(['168.63.129.16']);

const isPublicIPv4 = (ipv4) =>
  ipv4.range() === 'unicast' && !BLOCKED_SPECIAL_IPV4.has(ipv4.toString());

const isPublicAddress = (address) => {
  const parsed = ipaddr.parse(address);

  // Allow normal public IPv4 addresses (excluding blocked special addresses).
  if (parsed.kind() === 'ipv4') {
    return isPublicIPv4(parsed);
  }

  // Allow normal public IPv6 addresses.
  if (parsed.range() === 'unicast') {
    return true;
  }

  // Handle only the well-known NAT64 prefix: 64:ff9b::/96.
  if (
    parsed.range() === 'rfc6052' &&
    parsed.match(ipaddr.parse('64:ff9b::'), 96)
  ) {
    const embeddedIPv4 = ipaddr.fromByteArray(
      parsed.toByteArray().slice(12)
    );

    return isPublicIPv4(embeddedIPv4);
  }

  return false;
};

const validateUrl = async (value) => {
  let url;

  try {
    url = new URL(value);
  } catch {
    throw new Error('Invalid URL');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs are allowed');
  }

  if (url.username || url.password) {
    throw new Error('URLs containing credentials are not allowed');
  }

  const hostname = url.hostname.toLowerCase();

  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Private or internal URLs are not allowed');
  }

  const addresses = await dns.lookup(hostname, { all: true });

  if (!addresses.length) {
    throw new Error('Unable to resolve hostname');
  }

  const hasPublicAddress = addresses.every(({ address }) =>
    isPublicAddress(address)
  );

  if (!hasPublicAddress) {
    throw new Error('Private or internal IP addresses are not allowed');
  }

  return url.toString();
};

validateUrl.isPublicAddress = isPublicAddress;

module.exports = validateUrl;