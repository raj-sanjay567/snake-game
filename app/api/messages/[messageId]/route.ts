import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth } from '@/lib/session';
import { ObjectId } from 'mongodb';

// DELETE a message
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ messageId: string }> }
) {
  try {
    const user = await requireAuth();
    const { messageId } = await params;

    if (!messageId || !ObjectId.isValid(messageId)) {
      return NextResponse.json({ error: 'Invalid message ID' }, { status: 400 });
    }

    const db = await getDb();
    const messagesCollection = db.collection('messages');

    // Find the message
    const message = await messagesCollection.findOne({
      _id: new ObjectId(messageId),
    });

    if (!message) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }

    // Check if the user owns this message
    if (message.senderId !== user.username) {
      return NextResponse.json(
        { error: 'You can only delete your own messages' },
        { status: 403 }
      );
    }

    // If message has media, delete it from GridFS
    if (message.mediaId) {
      try {
        const mediaMetadata = await db.collection('media_metadata').findOne({
          mediaId: message.mediaId,
        });

        if (mediaMetadata) {
          const filesCollection = db.collection('media.files');
          const chunksCollection = db.collection('media.chunks');

          // Delete GridFS file and chunks
          await filesCollection.deleteOne({ _id: new ObjectId(mediaMetadata.storageId) });
          await chunksCollection.deleteMany({ files_id: new ObjectId(mediaMetadata.storageId) });

          // Delete metadata
          await db.collection('media_metadata').deleteOne({ _id: mediaMetadata._id });
        }
      } catch (mediaError) {
        console.error('Error deleting media:', mediaError);
        // Continue with message deletion even if media deletion fails
      }
    }

    // Delete the message
    await messagesCollection.deleteOne({ _id: new ObjectId(messageId) });

    return NextResponse.json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Delete message error:', errorMessage);

    if (errorMessage === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
