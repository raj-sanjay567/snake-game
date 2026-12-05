import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    // Verify the secret token
    const authHeader = request.headers.get('authorization');
    const expectedSecret = process.env.CLEANUP_API_SECRET;

    if (!expectedSecret) {
      console.error('CLEANUP_API_SECRET not configured');
      return NextResponse.json({ error: 'Service misconfigured' }, { status: 500 });
    }

    if (authHeader !== `Bearer ${expectedSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = await getDb();

    // Find expired media metadata
    const now = new Date();
    const expiredMedia = await db
      .collection('media_metadata')
      .find({ expiresAt: { $lte: now } })
      .toArray();

    if (expiredMedia.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No expired media to clean up',
        deletedCount: 0,
      });
    }

    // Get GridFS collections
    const filesCollection = db.collection('media.files');
    const chunksCollection = db.collection('media.chunks');

    let deletedCount = 0;
    const failed: string[] = [];

    for (const media of expiredMedia) {
      try {
        // Delete GridFS file
        await filesCollection.deleteOne({ _id: new ObjectId(media.storageId) });

        // Delete chunks
        await chunksCollection.deleteMany({ files_id: new ObjectId(media.storageId) });

        // Delete metadata
        await db.collection('media_metadata').deleteOne({ _id: media._id });

        deletedCount++;
      } catch (error) {
        console.error(`Failed to delete media ${media.mediaId}:`, error);
        failed.push(media.mediaId);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Cleanup completed: ${deletedCount} deleted, ${failed.length} failed`,
      deletedCount,
      failedCount: failed.length,
      failed,
    });
  } catch (error) {
    console.error('Cleanup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
