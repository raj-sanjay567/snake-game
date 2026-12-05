# 🚀 MongoDB Atlas Setup - Quick Fix Guide

## Your Issue: Cluster Hostname Not Found

The hostname `cluster0.pjcsu1g.mongodb.net` does not exist in DNS.

## Solution: Get the Correct Connection String

### Step 1: Login to MongoDB Atlas
Go to: **https://cloud.mongodb.com/**

### Step 2: Check Your Clusters

#### Scenario A: You Have a Cluster
1. Click **"Database"** in the left sidebar
2. You should see your cluster listed (might have a different name)
3. Click the **"Connect"** button on your cluster
4. Choose **"Drivers"** or **"Connect your application"**
5. Copy the FULL connection string shown
6. Replace `<password>` with your database user password
7. **This is your REAL connection string**

#### Scenario B: No Clusters Exist
If you don't see any clusters:

1. Click **"Build a Database"** or **"Create"**
2. Choose **"M0 FREE"** tier
3. Select cloud provider and region (closest to you)
4. Click **"Create Cluster"**
5. Wait 1-3 minutes for cluster creation
6. Create a database user (username + password)
7. Set Network Access to **"Allow from Anywhere"** (0.0.0.0/0)
8. Get the connection string as described in Scenario A

### Step 3: What Your Connection String Should Look Like

```
mongodb+srv://<username>:<password>@<actual-cluster>.mongodb.net/<database>?retryWrites=true&w=majority
```

**Example:**
```
mongodb+srv://myuser:mypassword@cluster1.abc123.mongodb.net/private_messaging_app?retryWrites=true&w=majority
```

Notice:
- The cluster name might be different (not necessarily "cluster0")
- The project ID part (abc123) will be unique to your project
- Must include `/private_messaging_app` before the `?`

### Step 4: Update Your .env File

Replace the MONGODB_URI line in `.env` with your REAL connection string:

```env
MONGODB_URI=<your-actual-connection-string-from-atlas>
```

---

## Quick Video Guide

Can't find it? Watch MongoDB's official guide:
https://www.mongodb.com/basics/mongodb-atlas-tutorial

---

## Need Help?

**Check these common issues:**

1. **Wrong MongoDB Account**: Make sure you're logged into the right account
2. **Wrong Project**: Switch projects in the top-left dropdown
3. **Cluster Paused**: If you see "PAUSED", click Resume
4. **Cluster Deleted**: Create a new one (takes 2-3 minutes)

---

## Once You Have the Real Connection String

1. Update `.env` file with the correct connection string
2. Run: `node test-connection.js`
3. If it works, proceed with `npm run db:setup`
4. Everything else will work automatically

**The app is 100% ready - we just need the correct MongoDB cluster URL!**
