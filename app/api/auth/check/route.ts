import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

export async function GET() {
  try {
    const session = await getSession();

    if (session.isAuthenticated && session.username) {
      return NextResponse.json({
        isAuthenticated: true,
        user: {
          username: session.username,
          displayName: session.displayName,
        },
      });
    }

    return NextResponse.json({ isAuthenticated: false });
  } catch (error) {
    console.error('Check auth error:', error);
    return NextResponse.json({ isAuthenticated: false });
  }
}
