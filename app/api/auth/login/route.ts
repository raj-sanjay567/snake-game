import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/session';
import bcrypt from 'bcrypt';

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json({ error: 'Password is required' }, { status: 400 });
    }

    // Get database
    const db = await getDb();
    const usersCollection = db.collection('users');

    // Find both users
    const users = await usersCollection.find({}).toArray();

    // Check password against both users
    let matchedUser = null;

    for (const user of users) {
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (isMatch) {
        matchedUser = user;
        break;
      }
    }

    if (!matchedUser) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
    }

    // Create session
    const session = await getSession();
    session.username = matchedUser.username as 'user_a' | 'user_b';
    session.displayName = matchedUser.displayName;
    session.isAuthenticated = true;
    await session.save();

    return NextResponse.json({
      success: true,
      user: {
        username: matchedUser.username,
        displayName: matchedUser.displayName,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
