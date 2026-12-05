const dns = require('dns');

// Set custom DNS servers
dns.setServers(['8.8.8.8', '8.8.4.4']);

const hostname = 'love-l.atgo2hk.mongodb.net';

console.log('Resolving MongoDB cluster hostname...\n');

// Resolve SRV record
dns.resolveSrv(`_mongodb._tcp.${hostname}`, (err, addresses) => {
  if (err) {
    console.error('SRV lookup failed:', err.message);
    console.log('\n fallback: Trying direct A record...');

    dns.resolve4(hostname, (err2, addresses2) => {
      if (err2) {
        console.error('A record lookup also failed:', err2.message);
        process.exit(1);
      }
      console.log('Direct hostname resolves to:', addresses2);
    });
    return;
  }

  console.log('SRV Records found:');
  addresses.forEach((addr, i) => {
    console.log(`  ${i + 1}. ${addr.name}:${addr.port} (priority: ${addr.priority})`);
  });

  console.log('\n✅ MongoDB cluster is accessible via DNS');
});
