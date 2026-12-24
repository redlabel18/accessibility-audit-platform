
const dns = require("node:dns").promises;
const net = require("node:net");
const ipaddr = require("ipaddr.js");

// Only globally routable unicast addresses are accepted.
function isPublicIP(ip) {
  try {
    const address = ipaddr.parse(ip);
    return address.range() === "unicast";
  } catch {
    return false;
  }
}

function isPrivateIPv4(ip) {
  try {
    const address = ipaddr.parse(ip);

    return (
      address.kind() !== "ipv4" ||
      address.range() !== "unicast"
    );
  } catch {
    return true;
  }
}

function isPrivateIPv6(ip) {
  try {
    const address = ipaddr.parse(ip);

    return (
      address.kind() !== "ipv6" ||
      address.range() !== "unicast"
    );
  } catch {
    return true;
  }
}

async function validateUrl(input, options = {}) {
  const { resolveDns = true } = options;

  if (typeof input !== "string" || !input.trim()) {
    throw new Error("A valid website URL is required.");
  }

  let parsed;

  try {
    parsed = new URL(input);
  } catch {
    throw new Error("Invalid URL format.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed.");
  }

  if (parsed.username || parsed.password) {
    throw new Error("URLs containing credentials are not allowed.");
  }

  const hostname = parsed.hostname
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "");

  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("Local and internal addresses are not allowed.");
  }

  // Validate literal IPv4 and IPv6 addresses.
  if (net.isIP(hostname)) {
    if (!isPublicIP(hostname)) {
      throw new Error(
        "Private or restricted IP addresses are not allowed."
      );
    }

    return parsed.href;
  }

  // Scanner mode: the egress proxy must enforce
  // destination restrictions during DNS resolution and connection.
  if (!resolveDns) {
    return parsed.href;
  }

  let addresses;

  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error("Unable to resolve the website hostname.");
  }

  if (
    addresses.length === 0 ||
    addresses.some(({ address }) => !isPublicIP(address))
  ) {
    throw new Error(
      "The website resolves to a restricted network address."
    );
  }

  return parsed.href;
}

module.exports = {
  validateUrl,
  isPublicIP,
  isPrivateIPv4,
  isPrivateIPv6,
};
