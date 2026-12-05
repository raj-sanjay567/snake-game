import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth } from '@/lib/session';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const { messageIds } = await request.json();

    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return NextResponse.json({ error: 'Invalid message IDs' }, { status: 400 });
    }

    const db = await getDb();
    const messagesCollection = db.collection('messages');

    // Convert to ObjectIds
    const objectIds = messageIds.map((id) => new ObjectId(id));

    // Mark messages as read
    await messagesCollection.updateMany(
      {
        _id: { $in: objectIds },
        readBy: { $ne: user.username },
      },
      { $addToSet: { readBy: user.username } }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Mark read error:', errorMessage);
    if (errorMessage === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
