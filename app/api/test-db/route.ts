import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    console.log('Testing MongoDB connection from API route...');

    const db = await getDb();
    console.log('Database object obtained:', db.databaseName);

    const collections = await db.listCollections().toArray();
    console.log('Collections found:', collections.length);

    const users = await db.collection('users').find({}).limit(5).toArray();
    console.log('Users found:', users.length);

    return NextResponse.json({
      success: true,
      database: db.databaseName,
      collections: collections.map(c => c.name),
      userCount: users.length,
      users: users.map(u => ({ username: u.username, displayName: u.displayName }))
    });
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
