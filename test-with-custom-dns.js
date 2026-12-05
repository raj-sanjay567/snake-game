const { MongoClient } = require('mongodb');
const dns = require('dns');
require('dotenv').config();

// Set DNS to use Google's public DNS
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

console.log('=== Testing with Custom DNS Servers (Google DNS) ===\n');
console.log('DNS Servers:', dns.getServers());
console.log('');

const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri, {
  serverSelectionTimeoutMS: 20000,
  connectTimeoutMS: 20000,
  family: 4, // Force IPv4
});

async function testConnection() {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await client.connect();
    console.log('✅ Connection successful!\n');

    const db = client.db('Love-L');
    const collections = await db.listCollections().toArray();
    console.log(`✅ Database accessible - ${collections.length} collections found\n`);

    await client.close();
    console.log('✅ Connection test passed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.error('Error code:', error.code);
    process.exit(1);
  }
}

testConnection();
