const { MongoClient } = require('mongodb');
const dns = require('dns');
require('dotenv').config();

dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const uri = process.env.MONGODB_URI;

async function verifyConversation() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('Love-L');
    const conversationsCollection = db.collection('conversations');

    console.log('=== Verifying Shared Conversation ===\n');

    const conversation = await conversationsCollection.findOne({ conversationId: 'shared-chat-001' });

    if (!conversation) {
      console.log('❌ Conversation not found!');
      process.exit(1);
    }

    console.log(`Conversation ID: ${conversation.conversationId}`);
    console.log(`Participants: ${conversation.participants.join(', ')}`);
    console.log(`Created at: ${conversation.createdAt}`);
    console.log('');

    // Verify both participants
    const hasUserA = conversation.participants.includes('user_a');
    const hasUserB = conversation.participants.includes('user_b');

    console.log('Participant Verification:');
    console.log(`  user_a present: ${hasUserA ? '✅ Yes' : '❌ No'}`);
    console.log(`  user_b present: ${hasUserB ? '✅ Yes' : '❌ No'}`);
    console.log('');

    if (hasUserA && hasUserB) {
      console.log('✅ Shared conversation verified successfully!');
      console.log('Both user_a and user_b are participants.');
    } else {
      console.log('❌ Conversation configuration error!');
      process.exit(1);
    }

    await client.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

verifyConversation();
