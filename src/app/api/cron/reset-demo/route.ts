import { resetDemoData } from '@/infrastructure/demo/demo-data';
import { isAuthorizedCron } from '@/infrastructure/cron';
import { prisma } from '@/infrastructure/prisma/client';

/** Daily: restores the demo account, so a visitor never finds it broken. */
export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const ownerId = process.env.DEMO_USER_ID;
  if (!ownerId) {
    return Response.json({ error: 'DEMO_USER_ID is not set' }, { status: 500 });
  }
  try {
    await resetDemoData(prisma, ownerId);
    return Response.json({ reset: true });
  } catch (error) {
    console.error('Cron reset-demo failed:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
