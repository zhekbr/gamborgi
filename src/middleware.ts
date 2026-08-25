import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/session';

// Routes that require authentication
const ADMIN_ROUTES = ['/', '/novo-certificado', '/historico', '/configuracoes', '/previa', '/editar'];
// Routes freely accessible without login
const PUBLIC_ROUTES = ['/login', '/verificar'];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Determine if the current path is an admin route
  const isAdminRoute = ADMIN_ROUTES.some((route) =>
    route === '/' ? pathname === '/' : pathname.startsWith(route)
  );
  const isPublicRoute = PUBLIC_ROUTES.some((route) => pathname.startsWith(route));

  // Read session cookie
  const sessionCookie = req.cookies.get('mgcert_session')?.value;
  const session = await decrypt(sessionCookie);
  const isAuth = session?.authenticated === true;

  // If trying to access an admin route without authentication → redirect to /login
  if (isAdminRoute && !isAuth) {
    const loginUrl = new URL('/login', req.nextUrl);
    // Validate `from` to prevent open redirect: only relative paths starting with `/`
    const safePath = /^\/[a-zA-Z0-9\-_\/]*$/.test(pathname) ? pathname : '/';
    loginUrl.searchParams.set('from', safePath);
    return NextResponse.redirect(loginUrl);
  }

  // If already authenticated and going to /login → redirect to dashboard
  if (pathname === '/login' && isAuth) {
    return NextResponse.redirect(new URL('/', req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Run middleware on all paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, sitemap.xml, robots.txt
     * - Files in public/ with extensions
     */
    '/((?!_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)$).*)',
  ],
};
