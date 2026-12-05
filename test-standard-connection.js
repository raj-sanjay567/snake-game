const { MongoClient } = require('mongodb');

// Try standard format with direct host resolution
const standardUri = 'mongodb://sanjayraj9042570775_db_user:tohu2UpGTNySV6r7@ac-nphptpx-shard-00-00.pjcsu1g.mongodb.net:27017,ac-nphptpx-shard-00-01.pjcsu1g.mongodb.net:27017,ac-nphptpx-shard-00-02.pjcsu1g.mongodb.net:27017/private_messaging_app?ssl=true&replicaSet=atlas-wz2jje-shard-0&authSource=admin&retryWrites=true&w=majority';

console.log('Testing standard MongoDB connection format...\n');

const client = new MongoClient(standardUri, {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
});

async function testConnection() {
  try {
    console.log('Attempting to connect...');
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
    console.error('Error:', error.message);

    console.log('\n🔄 Let me try with DNS lookup...');
    // Try to resolve the hostname
    const dns = require('dns').promises;
    try {
      const addresses = await dns.resolve4('cluster0.pjcsu1g.mongodb.net');
      console.log('✅ DNS resolution successful:', addresses);
    } catch (dnsError) {
      console.error('❌ DNS resolution failed:', dnsError.message);
    }

    process.exit(1);
  }
}

testConnection();
