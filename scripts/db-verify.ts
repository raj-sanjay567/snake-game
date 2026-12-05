import { MongoClient } from 'mongodb';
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

async function verifyDatabase() {
  console.log('🔍 Verifying database setup...\n');

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB Atlas\n');

    const db = client.db(DB_NAME);

    // Check collections
    console.log('📦 Checking collections:');
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map((c) => c.name);

    const requiredCollections = ['users', 'conversations', 'messages', 'media_metadata'];

    for (const collectionName of requiredCollections) {
      if (collectionNames.includes(collectionName)) {
        const count = await db.collection(collectionName).countDocuments();
        console.log(`   ✓ ${collectionName} (${count} documents)`);
      } else {
        console.log(`   ✗ ${collectionName} - MISSING`);
      }
    }

    // Check users
    console.log('\n👥 Checking users:');
    const users = await db.collection('users').find({}).toArray();
    users.forEach((user) => {
      console.log(`   ✓ ${user.username} (${user.displayName})`);
    });

    // Check conversation
    console.log('\n💬 Checking conversation:');
    const conversations = await db.collection('conversations').find({}).toArray();
    conversations.forEach((conv) => {
      console.log(
        `   ✓ ${conv.conversationId} - Participants: ${conv.participants.join(', ')}`
      );
    });

    // Check indexes
    console.log('\n🔍 Checking indexes:');
    for (const collectionName of ['users', 'conversations', 'messages', 'media_metadata']) {
      const indexes = await db.collection(collectionName).indexes();
      console.log(`   ${collectionName}:`);
      indexes.forEach((index) => {
        const keys = Object.keys(index.key).join(', ');
        console.log(`      - ${keys}${index.unique ? ' (unique)' : ''}`);
      });
    }

    // Check GridFS buckets
    console.log('\n📂 Checking GridFS buckets:');
    const buckets = collections.filter((c) => c.name.startsWith('media.'));
    if (buckets.length > 0) {
      buckets.forEach((bucket) => {
        console.log(`   ✓ ${bucket.name}`);
      });
    } else {
      console.log('   ○ No GridFS files yet (bucket created on first upload)');
    }

    console.log('\n✅ Database verification completed!\n');
  } catch (error) {
    console.error('❌ Error during database verification:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

verifyDatabase();
