import { MongoClient } from 'mongodb';
import bcrypt from 'bcrypt';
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

if (!process.env.USER_A_PASSWORD || !process.env.USER_B_PASSWORD) {
  console.error('❌ Error: USER_A_PASSWORD and USER_B_PASSWORD must be defined in .env');
  process.exit(1);
}

const MONGODB_URI = process.env.MONGODB_URI;
const USER_A_PASSWORD = process.env.USER_A_PASSWORD;
const USER_B_PASSWORD = process.env.USER_B_PASSWORD;

const DB_NAME = 'Love-L';

async function setupDatabase() {
  console.log('🚀 Starting database setup...\n');

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB Atlas\n');

    const db = client.db(DB_NAME);

    // Create collections if they don't exist
    console.log('📦 Creating collections...');
    const existingCollections = await db.listCollections().toArray();
    const collectionNames = existingCollections.map((c) => c.name);

    const requiredCollections = ['users', 'conversations', 'messages', 'media_metadata'];

    for (const collectionName of requiredCollections) {
      if (!collectionNames.includes(collectionName)) {
        await db.createCollection(collectionName);
        console.log(`   ✓ Created collection: ${collectionName}`);
      } else {
        console.log(`   ○ Collection already exists: ${collectionName}`);
      }
    }

    // Create indexes
    console.log('\n🔍 Creating indexes...');

    // Users index
    await db.collection('users').createIndex({ username: 1 }, { unique: true });
    console.log('   ✓ Created index on users.username');

    // Conversations index
    await db.collection('conversations').createIndex({ conversationId: 1 }, { unique: true });
    console.log('   ✓ Created index on conversations.conversationId');

    // Messages indexes
    await db.collection('messages').createIndex({ conversationId: 1, createdAt: -1 });
    console.log('   ✓ Created index on messages.conversationId + createdAt');

    // TTL index for automatic message expiration
    await db.collection('messages').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    console.log('   ✓ Created TTL index on messages.expiresAt');

    // Media metadata indexes
    await db.collection('media_metadata').createIndex({ mediaId: 1 }, { unique: true });
    console.log('   ✓ Created index on media_metadata.mediaId');

    await db.collection('media_metadata').createIndex({ messageId: 1 });
    console.log('   ✓ Created index on media_metadata.messageId');

    // TTL index for automatic media metadata expiration
    await db.collection('media_metadata').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    console.log('   ✓ Created TTL index on media_metadata.expiresAt');

    // Create GridFS bucket (this happens automatically when first used, but we can verify)
    console.log('\n📂 GridFS bucket "media" will be created automatically on first upload');

    // Seed users
    console.log('\n👥 Setting up users...');
    const usersCollection = db.collection('users');

    // Hash passwords
    const userAPasswordHash = await bcrypt.hash(USER_A_PASSWORD, 10);
    const userBPasswordHash = await bcrypt.hash(USER_B_PASSWORD, 10);

    // Check if users already exist
    const existingUserA = await usersCollection.findOne({ username: 'user_a' });
    const existingUserB = await usersCollection.findOne({ username: 'user_b' });

    if (!existingUserA) {
      await usersCollection.insertOne({
        username: 'user_a',
        displayName: 'Person A',
        passwordHash: userAPasswordHash,
        createdAt: new Date(),
      });
      console.log('   ✓ Created user_a');
    } else {
      // Update password if user exists
      await usersCollection.updateOne(
        { username: 'user_a' },
        { $set: { passwordHash: userAPasswordHash } }
      );
      console.log('   ○ user_a already exists (password updated)');
    }

    if (!existingUserB) {
      await usersCollection.insertOne({
        username: 'user_b',
        displayName: 'Person B',
        passwordHash: userBPasswordHash,
        createdAt: new Date(),
      });
      console.log('   ✓ Created user_b');
    } else {
      // Update password if user exists
      await usersCollection.updateOne(
        { username: 'user_b' },
        { $set: { passwordHash: userBPasswordHash } }
      );
      console.log('   ○ user_b already exists (password updated)');
    }

    // Create shared conversation
    console.log('\n💬 Setting up conversation...');
    const conversationsCollection = db.collection('conversations');

    const existingConversation = await conversationsCollection.findOne({
      conversationId: 'shared-chat-001',
    });

    if (!existingConversation) {
      await conversationsCollection.insertOne({
        conversationId: 'shared-chat-001',
        participants: ['user_a', 'user_b'],
        createdAt: new Date(),
      });
      console.log('   ✓ Created shared conversation');
    } else {
      console.log('   ○ Shared conversation already exists');
    }

    console.log('\n✅ Database setup completed successfully!\n');
  } catch (error) {
    console.error('❌ Error during database setup:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

setupDatabase();
