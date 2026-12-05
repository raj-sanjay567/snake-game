const { MongoClient } = require('mongodb');
const dns = require('dns');
require('dotenv').config();

dns.setServers(['8.8.8.8', '8.8.4.4']);

// Use SRV to connect initially
const srvUri = 'mongodb+srv://sanjayraj9042570775_db_user:tohu2UpGTNySV6r7@love-l.atgo2hk.mongodb.net/Love-L?retryWrites=true&w=majority';

async function getReplicaSetName() {
  const client = new MongoClient(srvUri);

  try {
    await client.connect();
    console.log('✅ Connected via SRV\n');

    const admin = client.db('admin');
    const status = await admin.command({ replSetGetStatus: 1 });

    console.log('Replica Set Name:', status.set);
    console.log('\nMembers:');
    status.members.forEach((member, i) => {
      console.log(`  ${i + 1}. ${member.name}`);
    });

    await client.close();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

getReplicaSetName();
