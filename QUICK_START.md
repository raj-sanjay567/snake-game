# 🚀 Quick Start Guide

Get your Snake & Chat app running in 15 minutes!

## Prerequisites Checklist

- [ ] Node.js 20+ installed
- [ ] MongoDB Atlas free account created
- [ ] Git installed (for Vercel deployment)

## Step 1: MongoDB Atlas Setup (5 minutes)

### Create Cluster
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for a free account
3. Create a **M0 Free** cluster
4. Choose your preferred cloud provider and region
5. Click "Create Cluster"

### Configure Access
1. **Database Access**:
   - Click "Database Access" in left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `dbuser` (or your choice)
   - Password: Click "Autogenerate Secure Password" (save this!)
   - Privileges: "Read and write to any database"
   - Click "Add User"

2. **Network Access**:
   - Click "Network Access" in left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

### Get Connection String
1. Go back to "Database" (Clusters)
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<username>` with your database username
6. Replace `<password>` with the password you saved
7. Add `/private_messaging_app` before the `?` in the URL

**Example**:
```
mongodb+srv://dbuser:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/private_messaging_app?retryWrites=true&w=majority
```

## Step 2: Local Configuration (2 minutes)

### Create .env File

Create a file named `.env` in the project root:

```bash
# Copy from .env.example
cp .env.example .env
```

### Edit .env File

```env
# Your MongoDB connection string from Step 1
MONGODB_URI=mongodb+srv://dbuser:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/private_messaging_app?retryWrites=true&w=majority

# Choose secure passwords for the two users
USER_A_PASSWORD=MySecurePassword123!
USER_B_PASSWORD=AnotherSecurePass456!

# Generate a random 32+ character secret
SESSION_SECRET=your-very-long-random-secret-at-least-32-characters-long

# Another random secret for cleanup
CLEANUP_API_SECRET=another-secure-random-string-for-cron

# Environment
NODE_ENV=development
```

### Generate Secrets (Optional but Recommended)

**On Windows (PowerShell)**:
```powershell
# For SESSION_SECRET
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})

# For CLEANUP_API_SECRET
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
```

**On Mac/Linux**:
```bash
# For SESSION_SECRET
openssl rand -base64 32

# For CLEANUP_API_SECRET
openssl rand -base64 32
```

## Step 3: Initialize Database (2 minutes)

```bash
# Install dependencies (if not done already)
npm install

# Create database structure and seed users
npm run db:setup

# Verify everything is set up correctly
npm run db:verify
```

**Expected Output**:
```
✅ Connected to MongoDB Atlas
✅ users (2 documents)
✅ conversations (1 document)
✅ messages (0 documents)
✅ media_metadata (0 documents)
✓ user_a (Person A)
✓ user_b (Person B)
✓ shared-chat-001 - Participants: user_a, user_b
```

## Step 4: Run Locally (1 minute)

```bash
npm run dev
```

Open http://localhost:3000

You should see:
- 🎮 Snake game loads immediately
- Menu button in top-right corner
- Click menu → "Messages"
- Enter either `USER_A_PASSWORD` or `USER_B_PASSWORD`
- Chat interface opens!

## Step 5: Test the App (5 minutes)

### Test Snake Game
1. Click "Start" to begin
2. Use arrow keys (desktop) or on-screen buttons (mobile)
3. Try to eat the red food
4. Watch your score increase!

### Test Messaging (Two Browser Windows)
1. **Window 1**: 
   - Navigate to Messages
   - Enter `USER_A_PASSWORD`
   - Type "Hello from User A"
   - Send message

2. **Window 2** (Incognito/Private mode):
   - Navigate to Messages
   - Enter `USER_B_PASSWORD`
   - You should see User A's message!
   - Reply: "Hello from User B"

3. **Window 1**:
   - Wait 3 seconds
   - User B's reply appears automatically!

## 🎉 Success!

Your app is now running locally. Next steps:

1. **Test on mobile**: Access your computer's IP from your phone
   ```
   # Find your IP
   # Windows: ipconfig
   # Mac/Linux: ifconfig
   
   # Access from phone: http://YOUR_IP:3000
   ```

2. **Deploy to Vercel**: See `README.md` for deployment instructions

3. **Add app icons**: Replace placeholder icons in `/public`

## 🐛 Troubleshooting

### "Cannot connect to MongoDB"
- ✅ Check MONGODB_URI in `.env`
- ✅ Verify network access allows 0.0.0.0/0 in Atlas
- ✅ Confirm username and password are correct
- ✅ Check cluster is not paused (Atlas free tier auto-pauses after 60 days inactivity)

### "Invalid password"
- ✅ Check USER_A_PASSWORD and USER_B_PASSWORD in `.env`
- ✅ Run `npm run db:setup` again to update stored passwords
- ✅ Verify you're using the exact password (case-sensitive)

### "Port 3000 already in use"
```bash
# Kill the process and restart
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

### Messages not updating
- ✅ Check browser console for errors
- ✅ Verify you're logged in
- ✅ Check Network tab - should see requests every 3 seconds
- ✅ Try refreshing the page

### Build errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

## 📱 Mobile Testing

### Test on Your Phone
1. **Ensure phone and computer are on same WiFi**

2. **Find your computer's IP**:
   ```bash
   # Windows
   ipconfig
   # Look for "IPv4 Address" (usually 192.168.x.x)
   
   # Mac
   ifconfig | grep "inet " | grep -v 127.0.0.1
   
   # Linux
   hostname -I
   ```

3. **Access from phone**:
   ```
   http://YOUR_IP:3000
   ```

4. **Install as PWA**:
   - **Android Chrome**: Menu → "Add to Home screen"
   - **iOS Safari**: Share → "Add to Home Screen"

## 🚀 Deploy to Vercel

See full deployment guide in `README.md`

**Quick Deploy**:
```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_GITHUB_URL
git push -u origin main

# 2. Import to Vercel
# - Go to https://vercel.com
# - Click "New Project"
# - Import your GitHub repo
# - Add environment variables from .env
# - Deploy!

# 3. Run database setup on production
# (Use the same scripts with production .env)
```

## 📞 Need Help?

- Check `PROJECT_STATUS.md` for implementation details
- Review `README.md` for comprehensive documentation
- Check MongoDB Atlas logs if database issues
- Review Vercel function logs if deployment issues

## 🎮 Enjoy!

You now have a working Snake game and private messaging app!

**Default Settings**:
- Messages expire after 7 days
- Polling interval: 3 seconds
- Max file size: 50MB
- Session timeout: 2 hours

**Change these** in the code:
- `types/index.ts` - Retention periods
- `components/ChatInterface.tsx` - Polling interval
- `app/api/media/upload/route.ts` - Max file size
- `lib/session.ts` - Session timeout
