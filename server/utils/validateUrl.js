const dns = require('dns').promises;
const ipaddr = require('ipaddr.js');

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

  const hasPublicAddress = addresses.every(({ address }) => {
    const parsed = ipaddr.parse(address);
    return parsed.range() === 'unicast';
  });

  if (!hasPublicAddress) {
    throw new Error('Private or internal IP addresses are not allowed');
  }

  return url.toString();
};

module.exports = validateUrl;
