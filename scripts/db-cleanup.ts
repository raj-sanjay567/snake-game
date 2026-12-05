import { MongoClient, ObjectId } from 'mongodb';
import * as dotenv from 'dotenv';
import path from 'path';
import dns from 'dns';

// Set DNS to use Google's public DNS servers
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

if (!process.env.MONGODB_URI) {
  console.error('❌ Error: MONGODB_URI is not defined in .env');
  process.exit(1);
}

const MONGODB_URI = process.env.MONGODB_URI;

const DB_NAME = 'Love-L';

async function cleanupExpiredMedia() {
  console.log('🧹 Starting media cleanup...\n');

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(DB_NAME);

    // Find expired media metadata
    const now = new Date();
    const expiredMedia = await db
      .collection('media_metadata')
      .find({ expiresAt: { $lte: now } })
      .toArray();

    console.log(`📊 Found ${expiredMedia.length} expired media files to clean up\n`);

    if (expiredMedia.length === 0) {
      console.log('✅ No expired media to clean up\n');
      return;
    }

    // Get GridFS bucket
    const bucket = db.collection('media.files');
    const chunks = db.collection('media.chunks');

    let deletedCount = 0;
    let failedCount = 0;

    for (const media of expiredMedia) {
      try {
        // Delete GridFS file
        await bucket.deleteOne({ _id: new ObjectId(media.storageId) });

        // Delete chunks
        await chunks.deleteMany({ files_id: new ObjectId(media.storageId) });

        // Delete metadata
        await db.collection('media_metadata').deleteOne({ _id: media._id });

        deletedCount++;
        console.log(`   ✓ Deleted: ${media.fileName} (${media.mediaType})`);
      } catch (error) {
        failedCount++;
        console.error(`   ✗ Failed to delete: ${media.fileName}`, error);
      }
    }

    console.log(
      `\n✅ Cleanup completed: ${deletedCount} deleted, ${failedCount} failed\n`
    );
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

cleanupExpiredMedia();
