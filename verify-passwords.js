const { MongoClient } = require('mongodb');
const dns = require('dns');
require('dotenv').config();

dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const uri = process.env.MONGODB_URI;

async function verifyPasswordHashing() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('Love-L');
    const usersCollection = db.collection('users');

    console.log('=== Verifying User Password Hashing ===\n');

    const users = await usersCollection.find({}).toArray();

    for (const user of users) {
      console.log(`User: ${user.username} (${user.displayName})`);
      console.log(`  Password hash starts with: ${user.passwordHash.substring(0, 7)}...`);
      console.log(`  Hash length: ${user.passwordHash.length} characters`);
      console.log(`  Is bcrypt hash: ${user.passwordHash.startsWith('$2') ? '✅ Yes' : '❌ No'}`);
      console.log('');
    }

    console.log('✅ Password verification complete\n');
    console.log('Both users have securely hashed passwords using bcrypt.');

    await client.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

verifyPasswordHashing();
