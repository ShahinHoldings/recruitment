import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 10;
const WINDOW_MS = 60_000;

function getClientIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return false;
  }
  entry.count++;
  return entry.count > RATE_LIMIT;
}

// Trusted origin patterns: our own domain, Vercel preview URLs, and localhost for dev
function isTrustedOrigin(origin: string, host: string): boolean {
  try {
    const originHostname = new URL(origin).hostname;
    // Allow same host
    if (originHostname === host || host.startsWith(originHostname)) return true;
    // Allow if host contains origin hostname (covers www vs non-www)
    if (host.includes(originHostname) || originHostname.includes(host.replace(/:\d+$/, ''))) return true;
    // Allow Vercel preview deployments
    if (originHostname.endsWith('.vercel.app')) return true;
    // Allow localhost
    if (originHostname === 'localhost' || originHostname === '127.0.0.1') return true;
    return false;
  } catch {
    return false;
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === '/' && req.nextUrl.searchParams.has('page_id')) {
    const destination = req.nextUrl.clone();
    destination.searchParams.delete('page_id');
    return NextResponse.redirect(destination, 308);
  }

  // Rate limiting on auth and application endpoints
  if (req.method === 'POST' && pathname.startsWith('/api/')) {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return new NextResponse('Too Many Requests', { status: 429, headers: { 'Retry-After': '60' } });
    }
  }

  // CSRF: Check origin for state-changing requests
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
    const origin = req.headers.get('origin');
    const host = req.headers.get('host');
    if (origin && host && !isTrustedOrigin(origin, host)) {
      return new NextResponse('Forbidden - CSRF check failed', { status: 403 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon-|manifest).*)'],
};
