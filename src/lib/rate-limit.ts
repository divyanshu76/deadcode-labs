import { BlockList, isIP } from "node:net";

/**
 * Fixed-window limiter held in this server instance's memory. It is a first
 * line of defence only: serverless hosts run several instances, each counting
 * separately. The Workroom adds a shared limit in the database.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return (key: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } => {
    const entry = windows.get(key);
    if (!entry || entry.resetAt <= now) {
      for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfterSec: 0 };
    }
    if (entry.count >= limit) {
      return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
    }
    entry.count += 1;
    return { allowed: true, retryAfterSec: 0 };
  };
}

/** Cloudflare's published addresses: https://www.cloudflare.com/ips/ */
const CLOUDFLARE = new BlockList();
for (const range of (
  "173.245.48.0/20 103.21.244.0/22 103.22.200.0/22 103.31.4.0/22 141.101.64.0/18 108.162.192.0/18 190.93.240.0/20 188.114.96.0/20 " +
  "197.234.240.0/22 198.41.128.0/17 162.158.0.0/15 104.16.0.0/13 104.24.0.0/14 172.64.0.0/13 131.0.72.0/22 " +
  "2400:cb00::/32 2606:4700::/32 2803:f800::/32 2405:b500::/32 2405:8100::/32 2a06:98c0::/29 2c0f:f248::/32"
).split(" ")) {
  const [address, bits] = range.split("/");
  CLOUDFLARE.addSubnet(address, Number(bits), address.includes(":") ? "ipv6" : "ipv4");
}

function connectingIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/**
 * The site sits behind Cloudflare, so the host sees Cloudflare's address for
 * everyone. Its headers name the real visitor, but anyone can send those, so
 * they count only when the connection does come from Cloudflare.
 */
function viaCloudflare(ip: string): boolean {
  const family = isIP(ip);
  return family !== 0 && CLOUDFLARE.check(ip, family === 6 ? "ipv6" : "ipv4");
}

/**
 * One connection usually holds a whole IPv6 /64, so its billions of addresses
 * count as one visitor. IPv4 written as IPv6 counts as the IPv4 address.
 */
function visitorKey(ip: string): string {
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)?.[1];
  if (mapped) return mapped;
  if (isIP(ip) !== 6) return ip;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const groups = ip.includes("::") ? [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end] : start;
  return `${groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":")}::/64`;
}

/** Identifies the visitor for rate limits. */
export function getClientIp(req: Request): string {
  const ip = connectingIp(req);
  return visitorKey((viaCloudflare(ip) && req.headers.get("cf-connecting-ip")) || ip);
}

/** The visitor's country as a two-letter code, or "" when unknown. */
export function getClientCountry(req: Request): string {
  // Through Cloudflare, the host only knows where Cloudflare is
  const country = req.headers.get(viaCloudflare(connectingIp(req)) ? "cf-ipcountry" : "x-vercel-ip-country");
  return (country ?? "").toUpperCase();
}
