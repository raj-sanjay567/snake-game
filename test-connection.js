const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI;

console.log('Testing MongoDB connection...');
console.log('Connection string format:', uri.substring(0, 30) + '...[REDACTED]');

const client = new MongoClient(uri, {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
});

async function testConnection() {
  try {
    console.log('\nAttempting to connect...');
    await client.connect();
    console.log('✅ Successfully connected to MongoDB Atlas!');

    const db = client.db('private_messaging_app');
    console.log('✅ Database "private_messaging_app" accessible');

    const collections = await db.listCollections().toArray();
    console.log(`✅ Found ${collections.length} existing collections`);

    await client.close();
    console.log('\n✅ Connection test passed!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Connection failed:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);

    if (error.message.includes('ECONNREFUSED') || error.message.includes('querySrv')) {
      console.error('\n💡 Possible causes:');
      console.error('  1. Network connectivity issue');
      console.error('  2. MongoDB cluster may be paused or deleted');
      console.error('  3. DNS resolution problem');
      console.error('  4. Firewall blocking the connection');
    }

    process.exit(1);
  }
}

testConnection();
