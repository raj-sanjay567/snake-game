import { NextRequest, NextResponse } from 'next/server';
import { getDb, getGridFSBucket } from '@/lib/db';
import { requireAuth } from '@/lib/session';
import { Readable } from 'stream';
import { ObjectId } from 'mongodb';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const mediaType = formData.get('mediaType') as string;
    const retentionMs = parseInt(formData.get('retentionMs') as string, 10);

    if (!file || !mediaType) {
      return NextResponse.json({ error: 'File and media type required' }, { status: 400 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit` },
        { status: 400 }
      );
    }

    // Validate media type
    const allowedTypes: Record<string, string[]> = {
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      video: ['video/mp4', 'video/webm', 'video/quicktime'],
      audio: ['audio/mpeg', 'audio/wav', 'audio/webm', 'audio/mp4', 'audio/ogg'],
    };

    if (!allowedTypes[mediaType]?.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
    }

    // Get GridFS bucket
    const bucket = await getGridFSBucket();
    const db = await getDb();

    // Convert file to stream
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const stream = Readable.from(buffer);

    // Upload to GridFS
    const uploadStream = bucket.openUploadStream(file.name, {
      metadata: {
        contentType: file.type,
        uploadedBy: user.username,
        uploadedAt: new Date(),
      },
    });

    // Pipe file to GridFS
    const uploadPromise = new Promise<ObjectId>((resolve, reject) => {
      stream.pipe(uploadStream);
      uploadStream.on('finish', () => resolve(uploadStream.id as ObjectId));
      uploadStream.on('error', reject);
    });

    const storageId = await uploadPromise;

    // Create media metadata
    const mediaId = new ObjectId().toString();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + retentionMs);

    const mediaMetadata = {
      mediaId,
      messageId: '', // Will be set when message is created
      conversationId: 'shared-chat-001',
      storageId,
      mediaType,
      mimeType: file.type,
      fileSize: file.size,
      fileName: file.name,
      createdAt: now,
      expiresAt,
    };

    await db.collection('media_metadata').insertOne(mediaMetadata);

    // Create message record
    const messageObjId = new ObjectId();
    const message = {
      _id: messageObjId,
      conversationId: 'shared-chat-001',
      senderId: user.username,
      messageType: mediaType,
      mediaId,
      createdAt: now,
      expiresAt,
      readBy: [user.username],
      deliveredTo: [user.username],
    };

    await db.collection('messages').insertOne(message);

    // Update media metadata with messageId
    await db.collection('media_metadata').updateOne(
      { mediaId },
      { $set: { messageId: messageObjId.toString() } }
    );

    return NextResponse.json({
      success: true,
      message: {
        _id: messageObjId.toString(),
        conversationId: 'shared-chat-001',
        senderId: user.username,
        messageType: mediaType,
        mediaId,
        createdAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        readBy: [user.username],
        deliveredTo: [user.username],
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Upload error:', errorMessage);
    if (errorMessage === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
