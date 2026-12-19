import { Prisma } from '@prisma/client';
import { DomainError } from '@/domain/errors';

function uniqueTargetFields(meta: Record<string, unknown> | undefined): string[] {
  const target = meta?.target;
  if (Array.isArray(target)) return target.map(String);
  if (typeof target === 'string') return [target];
  return [];
}

/** Translates the database errors the app expects into domain errors. */
export async function withDomainErrors<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        const fields = uniqueTargetFields(error.meta);
        if (fields.some((f) => f.includes('dueDate') || f.includes('leaseId'))) {
          throw new DomainError('duplicateCharge', ['dueDate']);
        }
        throw new DomainError('duplicateDni', ['dni']);
      }
      if (error.code === 'P2003') throw new DomainError('hasLeases');
      if (error.code === 'P2025') throw new DomainError('notFound');
    }
    throw error;
  }
}
