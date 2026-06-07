import { NextResponse } from 'next/server';

const roleRoots = ['/admin', '/doctor', '/patient'];

/**
 * Edge middleware for protected routing.
 * - Blocks unauthenticated access to role dashboards (redirect to /login).
 * - Keeps users inside their own role's section.
 * - Bounces logged-in users away from /login and /register.
 */
export function middleware(req) {
  const token = req.cookies.get('token')?.value;
  const role = req.cookies.get('role')?.value;
  const { pathname } = req.nextUrl;

  const isProtected = roleRoots.some((root) => pathname.startsWith(root));

  // Not logged in -> can't see dashboards.
  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Logged in but visiting the wrong role's area -> send to their own dashboard.
  if (isProtected && token && role) {
    const allowedRoot = `/${role}`;
    if (!pathname.startsWith(allowedRoot)) {
      return NextResponse.redirect(new URL(allowedRoot, req.url));
    }
  }

  // Already logged in -> skip auth pages.
  if (token && role && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL(`/${role}`, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/doctor/:path*', '/patient/:path*', '/login', '/register'],
};
