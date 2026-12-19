import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

/**
 * Rejects GET requests so link prefetchers, crawlers, or cross-site embeds
 * cannot mint Clerk sign-in tokens or trigger Login CSRF.
 */
export function GET(request: Request) {
  return NextResponse.redirect(new URL('/', request.url), {
    status: 303,
    headers: NO_STORE_HEADERS,
  });
}

/**
 * "Try the demo": signs the visitor in as the shared demo landlord with a
 * one-time Clerk sign-in token, so no password is needed.
 */
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const requestOrigin = new URL(request.url).origin;
  if (origin && origin !== requestOrigin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: NO_STORE_HEADERS });
  }

  const { userId } = await auth();
  if (userId) {
    return NextResponse.redirect(new URL('/dashboard', request.url), {
      status: 303,
      headers: NO_STORE_HEADERS,
    });
  }

  const demoUserId = process.env.DEMO_USER_ID;
  if (!demoUserId) {
    return NextResponse.redirect(new URL('/sign-in', request.url), {
      status: 303,
      headers: NO_STORE_HEADERS,
    });
  }

  const client = await clerkClient();
  const { token } = await client.signInTokens.createSignInToken({
    userId: demoUserId,
    expiresInSeconds: 60,
  });

  const signIn = new URL('/sign-in', request.url);
  signIn.searchParams.set('__clerk_ticket', token);
  return NextResponse.redirect(signIn, {
    status: 303,
    headers: NO_STORE_HEADERS,
  });
}
