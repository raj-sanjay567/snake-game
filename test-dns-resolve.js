const dns = require('dns');
const { Resolver } = require('dns').promises;

async function testDNS() {
  console.log('Testing DNS resolution with different servers...\n');

  // Try default DNS
  console.log('1. Using default system DNS:');
  const resolver1 = new Resolver();
  try {
    const addresses = await resolver1.resolve('cluster0.pjcsu1g.mongodb.net');
    console.log('   ✅ Resolved:', addresses);
  } catch (error) {
    console.log('   ❌ Failed:', error.code);
  }

  // Try Google DNS
  console.log('\n2. Using Google Public DNS (8.8.8.8):');
  const resolver2 = new Resolver();
  resolver2.setServers(['8.8.8.8', '8.8.4.4']);
  try {
    const addresses = await resolver2.resolve('cluster0.pjcsu1g.mongodb.net');
    console.log('   ✅ Resolved:', addresses);
  } catch (error) {
    console.log('   ❌ Failed:', error.code);
  }

  // Try Cloudflare DNS
  console.log('\n3. Using Cloudflare DNS (1.1.1.1):');
  const resolver3 = new Resolver();
  resolver3.setServers(['1.1.1.1', '1.0.0.1']);
  try {
    const addresses = await resolver3.resolve('cluster0.pjcsu1g.mongodb.net');
    console.log('   ✅ Resolved:', addresses);
  } catch (error) {
    console.log('   ❌ Failed:', error.code);
  }

  // Test mongodb.com to verify DNS is working
  console.log('\n4. Testing with mongodb.com (should work):');
  try {
    const addresses = await resolver2.resolve('mongodb.com');
    console.log('   ✅ Resolved:', addresses.slice(0, 2));
  } catch (error) {
    console.log('   ❌ Failed:', error.code);
  }

  console.log('\n5. Checking if cluster0.pjcsu1g.mongodb.net exists at all...');
  console.log('   This hostname should resolve to MongoDB Atlas servers.');
  console.log('   If all DNS servers fail, the cluster may not exist.');
}

testDNS();
