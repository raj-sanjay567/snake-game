import { NextRequest, NextResponse } from 'next/server';
import { getDb, getGridFSBucket } from '@/lib/db';
import { requireAuth } from '@/lib/session';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ mediaId: string }> }
) {
  try {
    await requireAuth();

    const { mediaId } = await params;

    if (!mediaId) {
      return NextResponse.json({ error: 'Media ID required' }, { status: 400 });
    }

    const db = await getDb();
    const mediaMetadata = await db.collection('media_metadata').findOne({ mediaId });

    if (!mediaMetadata) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    }

    // Check if expired
    if (new Date() > mediaMetadata.expiresAt) {
      return NextResponse.json({ error: 'Media has expired' }, { status: 410 });
    }

    // Get GridFS bucket
    const bucket = await getGridFSBucket();

    // Create download stream
    const downloadStream = bucket.openDownloadStream(mediaMetadata.storageId);

    // Convert stream to buffer
    const chunks: Buffer[] = [];
    for await (const chunk of downloadStream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    // Return file
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': mediaMetadata.mimeType,
        'Content-Length': mediaMetadata.fileSize.toString(),
        'Content-Disposition': `attachment; filename="${mediaMetadata.fileName}"`,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Download error:', errorMessage);
    if (errorMessage === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
