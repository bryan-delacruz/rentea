import 'server-only';
import { timingSafeEqual } from 'node:crypto';

/** Vercel Cron sends `Authorization: Bearer $CRON_SECRET`; anything else is rejected. */
export function isAuthorizedCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get('authorization');
  if (!secret || !header) return false;

  const expected = Buffer.from(`Bearer ${secret}`, 'utf8');
  const received = Buffer.from(header, 'utf8');
  if (expected.length !== received.length) return false;

  return timingSafeEqual(expected, received);
}
