// ─── Server-side session helper ───────────────────────────────────────────────
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth';
import type { Session } from 'next-auth';

export async function requireSession(): Promise<Session & { user: { id: string } }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new AuthRequiredError();
  }
  return session as Session & { user: { id: string } };
}

export class AuthRequiredError extends Error {
  constructor() {
    super('Authentication required');
    this.name = 'AuthRequiredError';
  }
}
