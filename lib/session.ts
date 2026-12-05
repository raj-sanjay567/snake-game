import { getIronSession, IronSession, SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';

export interface SessionData {
  username?: 'user_a' | 'user_b';
  displayName?: string;
  isAuthenticated: boolean;
}

function getSessionOptions(): SessionOptions {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error('SESSION_SECRET must be set in environment variables');
  }

  return {
    password: secret,
    cookieName: 'private_chat_session',
    cookieOptions: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 2, // 2 hours
    },
  };
}

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, getSessionOptions());
}

export async function requireAuth() {
  const session = await getSession();

  if (!session.isAuthenticated || !session.username) {
    throw new Error('Unauthorized');
  }

  return {
    username: session.username,
    displayName: session.displayName!,
  };
}
