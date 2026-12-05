import { MongoClient, Db, GridFSBucket } from 'mongodb';
import dns from 'dns';

// Set DNS to use Google's public DNS servers (fixes DNS resolution issues)
if (typeof dns.setServers === 'function') {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
}

const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;
let cachedDb: Db | null = null;
let cachedBucket: GridFSBucket | null = null;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('Please add your MongoDB URI to .env');
  }

  if (process.env.NODE_ENV === 'development') {
    // In development mode, use a global variable so the MongoClient is not constantly re-created
    if (!global._mongoClientPromise) {
      client = new MongoClient(uri, options);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  } else {
    // In production mode, create a new MongoClient
    if (!clientPromise) {
      client = new MongoClient(uri, options);
      clientPromise = client.connect();
    }
    return clientPromise;
  }
}

export async function getDb(): Promise<Db> {
  if (cachedDb) {
    return cachedDb;
  }

  const client = await getMongoClient();
  const db = client.db('Love-L');
  cachedDb = db;
  return db;
}

export async function getGridFSBucket(): Promise<GridFSBucket> {
  if (cachedBucket) {
    return cachedBucket;
  }

  const db = await getDb();
  cachedBucket = new GridFSBucket(db, { bucketName: 'media' });
  return cachedBucket;
}
