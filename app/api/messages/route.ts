import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth } from '@/lib/session';
import { DEFAULT_RETENTION } from '@/types';

const CONVERSATION_ID = 'shared-chat-001';

// GET messages
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();

    const { searchParams } = new URL(request.url);
    const after = searchParams.get('after'); // Timestamp for fetching new messages
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const db = await getDb();
    const messagesCollection = db.collection('messages');

    // Build query
    const query: Record<string, unknown> = {
      conversationId: CONVERSATION_ID,
      expiresAt: { $gt: new Date() }, // Only non-expired messages
    };

    if (after) {
      query.createdAt = { $gt: new Date(after) };
    }

    // Fetch messages
    const messages = await messagesCollection
      .find(query)
      .sort({ createdAt: after ? 1 : -1 })
      .limit(limit)
      .toArray();

    // If not fetching new messages, reverse to chronological order
    if (!after) {
      messages.reverse();
    }

    // Mark messages as delivered to this user
    const undeliveredMessageIds = messages
      .filter((msg) => !msg.deliveredTo?.includes(user.username))
      .map((msg) => msg._id);

    if (undeliveredMessageIds.length > 0) {
      await messagesCollection.updateMany(
        { _id: { $in: undeliveredMessageIds } },
        { $addToSet: { deliveredTo: user.username } }
      );
    }

    return NextResponse.json({ messages });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Get messages error:', errorMessage);
    if (errorMessage === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST new message
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();

    const { content, messageType, mediaId, retentionMs } = await request.json();

    if (!messageType || (messageType === 'text' && !content)) {
      return NextResponse.json({ error: 'Invalid message data' }, { status: 400 });
    }

    const db = await getDb();
    const messagesCollection = db.collection('messages');

    const now = new Date();
    const retention = retentionMs || DEFAULT_RETENTION;
    const expiresAt = new Date(now.getTime() + retention);

    const message = {
      conversationId: CONVERSATION_ID,
      senderId: user.username,
      content: content || undefined,
      messageType,
      mediaId: mediaId || undefined,
      createdAt: now,
      expiresAt,
      readBy: [user.username], // Sender has read it
      deliveredTo: [user.username], // Sender has it delivered
    };

    const result = await messagesCollection.insertOne(message);

    return NextResponse.json({
      success: true,
      message: { ...message, _id: result.insertedId },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Send message error:', errorMessage);
    if (errorMessage === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
