# P2P Collaborative Editor - Deployment Guide

## Deploy to Vercel

This project is ready to deploy to Vercel with full WebSocket support.

### Option 1: Deploy via Vercel CLI

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

4. For production:
```bash
vercel --prod
```

### Option 2: Deploy via Vercel Dashboard

1. Push your code to GitHub
2. Go to https://vercel.com/new
3. Import your repository
4. Vercel will auto-detect the configuration
5. Click "Deploy"

### Option 3: Deploy to Railway

1. Go to https://railway.app
2. Click "Start a New Project"
3. Connect your GitHub repository
4. Railway will automatically deploy

### Option 4: Deploy to Render

1. Go to https://render.com
2. Create a new Web Service
3. Connect your repository
4. Build command: `cd client && npm install && npm run build && cd ../server && npm install`
5. Start command: `cd server && npm start`

## Environment Variables

No environment variables are required for basic deployment. The app will automatically use the deployed domain for WebSocket connections.

## Important Notes

- WebSocket signaling requires the server to be running
- For production, consider implementing your own signaling server infrastructure
- The current setup uses y-webrtc which can fallback to public signaling servers if needed
- Make sure your deployment platform supports WebSockets

## Testing After Deployment

1. Open the deployed URL
2. Open it in multiple tabs or share with others
3. Start typing - changes should sync in real-time
4. Test offline mode by disconnecting internet
