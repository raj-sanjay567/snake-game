const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI;

console.log('=== Detailed MongoDB Connection Diagnostics ===\n');

async function testDetailedConnection() {
  console.log('1. Testing connection with extended timeout...');

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    socketTimeoutMS: 15000,
    tls: true,
    tlsAllowInvalidCertificates: false,
    retryWrites: true,
  });

  try {
    console.log('   Attempting to connect...');
    await client.connect();
    console.log('   ✅ Connection successful!\n');

    console.log('2. Testing database access...');
    const db = client.db('Love-L');
    console.log('   ✅ Database "Love-L" accessible\n');

    console.log('3. Testing collection operations...');
    const collections = await db.listCollections().toArray();
    console.log(`   ✅ Found ${collections.length} existing collections`);
    if (collections.length > 0) {
      collections.forEach(col => console.log(`      - ${col.name}`));
    }

    console.log('\n4. Testing write permissions...');
    const testCollection = db.collection('_connection_test');
    await testCollection.insertOne({ test: true, timestamp: new Date() });
    await testCollection.deleteOne({ test: true });
    console.log('   ✅ Write permissions verified\n');

    await client.close();

    console.log('✅ All connection tests passed!\n');
    console.log('Database is ready for initialization.');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Connection failed\n');

    // Detailed error analysis
    console.log('Error Analysis:');
    console.log('  Error Name:', error.name);
    console.log('  Error Code:', error.code || 'N/A');
    console.log('  Error Message:', error.message);

    console.log('\nIssue Category:');

    if (error.message.includes('authentication failed') || error.message.includes('auth')) {
      console.log('  ⚠️  AUTHENTICATION ERROR');
      console.log('  - Username or password is incorrect');
      console.log('  - Verify database user credentials in MongoDB Atlas');
    } else if (error.message.includes('ECONNREFUSED') || error.message.includes('querySrv')) {
      console.log('  ⚠️  DNS/NETWORK ERROR');
      console.log('  - DNS SRV lookup failing');
      console.log('  - Cluster may still be provisioning');
      console.log('  - Check cluster status in MongoDB Atlas');
    } else if (error.message.includes('not authorized') || error.message.includes('IP')) {
      console.log('  ⚠️  IP ACCESS ERROR');
      console.log('  - IP address not whitelisted');
      console.log('  - Add 0.0.0.0/0 to Network Access in MongoDB Atlas');
    } else if (error.message.includes('SSL') || error.message.includes('TLS')) {
      console.log('  ⚠️  TLS/SSL ERROR');
      console.log('  - TLS connection issue');
      console.log('  - Certificate validation problem');
    } else if (error.message.includes('timeout')) {
      console.log('  ⚠️  TIMEOUT ERROR');
      console.log('  - Connection timeout');
      console.log('  - Cluster may be slow to respond or unreachable');
    } else {
      console.log('  ⚠️  UNKNOWN ERROR');
      console.log('  - See error details above');
    }

    process.exit(1);
  }
}

testDetailedConnection();
