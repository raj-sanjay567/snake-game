# Snake & Chat - Mobile Gaming & Messaging App

A complete, production-ready mobile-first web application combining a Snake game with password-protected two-user messaging, featuring photo/video/audio sharing, disappearing messages, and MongoDB GridFS storage.

## 🎯 Features

### Game
- **Snake Game**: Classic Snake game with score tracking, high scores, and mobile controls
- Opens directly on app launch (no login required)
- Responsive HTML5 Canvas implementation
- Mobile-friendly directional controls
- Keyboard support for desktop (Arrow keys, WASD)

### Messaging
- **Two-User Private Chat**: Password-protected messaging between two predefined users
- **Real-time Updates**: HTTP polling for new messages (every 3 seconds)
- **Rich Media**: Photo, video, and audio message support
- **Disappearing Messages**: Configurable auto-expiration (1 hour to 7 days)
- **GridFS Storage**: MongoDB GridFS for media files
- **Read Receipts**: Message delivery and read status
- **Media Downloads**: Download media files to device
- **Automatic Cleanup**: Scheduled removal of expired media via Vercel Cron

## 🛠️ Technology Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Database**: MongoDB Atlas with GridFS
- **Authentication**: Custom two-user password auth (bcrypt, iron-session)
- **Real-time**: HTTP polling (Vercel-compatible)
- **PWA**: Progressive Web App with offline support
- **Hosting**: Vercel (Hobby tier compatible)

## 📋 Prerequisites

- Node.js 20+ and npm
- MongoDB Atlas account (free tier available)
- Vercel account (free hobby tier available)
- GitHub account for source control

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file (see `.env.example`):

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/private_messaging_app
USER_A_PASSWORD=your-secure-password-a
USER_B_PASSWORD=your-secure-password-b
SESSION_SECRET=your-32-character-secret
CLEANUP_API_SECRET=another-secure-secret
NODE_ENV=development
```

### 3. Initialize Database

```bash
npm run db:setup
npm run db:verify
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📖 Complete Setup Guide

See full MongoDB Atlas setup, Vercel deployment, and testing instructions in `DEPLOYMENT.md`.

## 📊 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:setup` - Initialize MongoDB database
- `npm run db:verify` - Verify database setup
- `npm run db:cleanup` - Manually cleanup expired media

## 🔒 Security

- Bcrypt password hashing
- HTTP-only secure cookies
- Server-side authentication
- Private media access control
- Automatic session expiration
- GridFS for secure media storage

## 📱 PWA Features

- Install on mobile home screen
- Offline game support
- Native app experience
- Safe area handling for notched devices

## 🧪 Testing

Test with two devices or browser sessions:
1. Device 1: Login with USER_A_PASSWORD
2. Device 2: Login with USER_B_PASSWORD
3. Send messages between devices
4. Test media uploads and downloads

## 📈 Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── auth/        # Authentication endpoints
│   │   ├── messages/    # Message CRUD
│   │   ├── media/       # Media upload/download
│   │   └── cron/        # Cleanup cron job
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Main app page
├── components/          # React components
│   ├── Chat.tsx        # Chat wrapper
│   ├── ChatInterface.tsx # Main chat UI
│   ├── Message.tsx     # Message display
│   ├── Navigation.tsx  # App navigation
│   ├── PasswordEntry.tsx # Auth screen
│   └── SnakeGame.tsx   # Snake game
├── lib/                # Utilities
│   ├── db.ts          # MongoDB connection
│   └── session.ts     # Session management
├── scripts/           # Database scripts
│   ├── db-setup.ts   # Initial setup
│   ├── db-verify.ts  # Verification
│   └── db-cleanup.ts # Manual cleanup
├── types/            # TypeScript types
└── public/           # Static assets
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Check MONGODB_URI format
- Verify network access (0.0.0.0/0)
- Confirm user permissions

### Messages Not Updating
- Check browser console
- Verify session authentication
- Ensure polling is active

### Media Upload Fails
- Check file size limit (50MB)
- Verify supported file types
- Check MongoDB storage quota

## 📄 License

MIT License - Use freely for personal and educational purposes

## 🤝 Support

- MongoDB Atlas: https://www.mongodb.com/docs/atlas/
- Vercel: https://vercel.com/docs
- Next.js: https://nextjs.org/docs

---

Built with Next.js, MongoDB Atlas, and modern web technologies
