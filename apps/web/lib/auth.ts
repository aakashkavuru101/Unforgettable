// ─── NextAuth Configuration ───────────────────────────────────────────────────
import type { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { query, queryOne } from './db';

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

interface DbUser {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  password_hash: string | null;
}

export const authOptions: NextAuthOptions = {
  secret: requireEnv('NEXTAUTH_SECRET'),

  session: {
    strategy: 'database',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  cookies: {
    sessionToken: {
      name: '__Secure-next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env['NODE_ENV'] === 'production',
      },
    },
  },

  providers: [
    GoogleProvider({
      clientId: requireEnv('GOOGLE_CLIENT_ID'),
      clientSecret: requireEnv('GOOGLE_CLIENT_SECRET'),
    }),

    CredentialsProvider({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;

        const user = await queryOne<DbUser>(
          'SELECT id, email, name, avatar_url, password_hash FROM users WHERE email = $1',
          [credentials.email.toLowerCase().trim()],
        );

        if (!user?.password_hash) return null;

        const valid = await bcrypt.compare(credentials.password, user.password_hash);
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          image: user.avatar_url ?? undefined,
        };
      },
    }),
  ],

  adapter: buildAdapter(),

  callbacks: {
    async session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
      }
      return session;
    },
  },

  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
};

// ─── Minimal NextAuth Database Adapter ────────────────────────────────────────
// Uses our existing pg pool instead of installing @next-auth/pg-adapter.
function buildAdapter() {
  return {
    async createUser(data: { email: string; name?: string | null; image?: string | null }) {
      const [user] = await query<DbUser>(
        `INSERT INTO users (email, name, avatar_url)
         VALUES ($1, $2, $3)
         RETURNING id, email, name, avatar_url`,
        [data.email.toLowerCase(), data.name ?? null, data.image ?? null],
      );
      if (!user) throw new Error('Failed to create user');
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.avatar_url,
        emailVerified: null,
      };
    },

    async getUser(id: string) {
      const user = await queryOne<DbUser>(
        'SELECT id, email, name, avatar_url FROM users WHERE id = $1',
        [id],
      );
      if (!user) return null;
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.avatar_url,
        emailVerified: null,
      };
    },

    async getUserByEmail(email: string) {
      const user = await queryOne<DbUser>(
        'SELECT id, email, name, avatar_url FROM users WHERE email = $1',
        [email.toLowerCase()],
      );
      if (!user) return null;
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.avatar_url,
        emailVerified: null,
      };
    },

    async getUserByAccount({
      provider,
      providerAccountId,
    }: {
      provider: string;
      providerAccountId: string;
    }) {
      const row = await queryOne<{
        id: string;
        email: string;
        name: string | null;
        avatar_url: string | null;
      }>(
        `SELECT u.id, u.email, u.name, u.avatar_url
         FROM users u
         JOIN accounts a ON a.user_id = u.id
         WHERE a.provider = $1 AND a.provider_account_id = $2`,
        [provider, providerAccountId],
      );
      if (!row) return null;
      return {
        id: row.id,
        email: row.email,
        name: row.name,
        image: row.avatar_url,
        emailVerified: null,
      };
    },

    async updateUser(data: { id: string; name?: string | null; image?: string | null }) {
      const user = await queryOne<DbUser>(
        `UPDATE users SET name = COALESCE($2, name), avatar_url = COALESCE($3, avatar_url)
         WHERE id = $1
         RETURNING id, email, name, avatar_url`,
        [data.id, data.name ?? null, data.image ?? null],
      );
      if (!user) throw new Error('User not found');
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.avatar_url,
        emailVerified: null,
      };
    },

    async linkAccount(account: {
      userId: string;
      provider: string;
      providerAccountId: string;
      access_token?: string | null;
      refresh_token?: string | null;
      expires_at?: number | null;
      token_type?: string | null;
      scope?: string | null;
      id_token?: string | null;
    }) {
      await query(
        `INSERT INTO accounts (user_id, provider, provider_account_id, access_token, refresh_token, expires_at, token_type, scope, id_token)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (provider, provider_account_id) DO NOTHING`,
        [
          account.userId,
          account.provider,
          account.providerAccountId,
          account.access_token ?? null,
          account.refresh_token ?? null,
          account.expires_at ?? null,
          account.token_type ?? null,
          account.scope ?? null,
          account.id_token ?? null,
        ],
      );
    },

    async createSession({
      sessionToken,
      userId,
      expires,
    }: {
      sessionToken: string;
      userId: string;
      expires: Date;
    }) {
      const [session] = await query<{ session_token: string; user_id: string; expires: Date }>(
        `INSERT INTO sessions (session_token, user_id, expires)
         VALUES ($1, $2, $3)
         RETURNING session_token, user_id, expires`,
        [sessionToken, userId, expires],
      );
      if (!session) throw new Error('Failed to create session');
      return {
        sessionToken: session.session_token,
        userId: session.user_id,
        expires: session.expires,
      };
    },

    async getSessionAndUser(sessionToken: string) {
      const row = await queryOne<{
        session_token: string;
        user_id: string;
        expires: Date;
        id: string;
        email: string;
        name: string | null;
        avatar_url: string | null;
      }>(
        `SELECT s.session_token, s.user_id, s.expires,
                u.id, u.email, u.name, u.avatar_url
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.session_token = $1 AND s.expires > NOW()`,
        [sessionToken],
      );
      if (!row) return null;
      return {
        session: { sessionToken: row.session_token, userId: row.user_id, expires: row.expires },
        user: {
          id: row.id,
          email: row.email,
          name: row.name,
          image: row.avatar_url,
          emailVerified: null,
        },
      };
    },

    async updateSession({ sessionToken, expires }: { sessionToken: string; expires?: Date }) {
      const row = await queryOne<{ session_token: string; user_id: string; expires: Date }>(
        `UPDATE sessions SET expires = COALESCE($2, expires)
         WHERE session_token = $1
         RETURNING session_token, user_id, expires`,
        [sessionToken, expires ?? null],
      );
      if (!row) return null;
      return { sessionToken: row.session_token, userId: row.user_id, expires: row.expires };
    },

    async deleteSession(sessionToken: string) {
      await query('DELETE FROM sessions WHERE session_token = $1', [sessionToken]);
    },

    async createVerificationToken({
      identifier,
      token,
      expires,
    }: {
      identifier: string;
      token: string;
      expires: Date;
    }) {
      await query(
        'INSERT INTO verification_tokens (identifier, token, expires) VALUES ($1, $2, $3)',
        [identifier, token, expires],
      );
      return { identifier, token, expires };
    },

    async useVerificationToken({ identifier, token }: { identifier: string; token: string }) {
      const row = await queryOne<{ identifier: string; token: string; expires: Date }>(
        'DELETE FROM verification_tokens WHERE identifier = $1 AND token = $2 RETURNING *',
        [identifier, token],
      );
      return row ?? null;
    },
  };
}

// Augment next-auth types to include user id on session
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
    };
  }
}
