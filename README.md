# P2P Collaborative Text Editor

A decentralized, offline-first collaborative text editor built with CRDTs and WebRTC. Edit documents with multiple users in real-time, even offline!

## Features

- 🔄 **Real-time Collaboration**: Edit with multiple users simultaneously
- 📡 **P2P Architecture**: Direct browser-to-browser communication via WebRTC
- 💾 **Offline Support**: Full editing capability without internet connection
- 🔀 **Conflict Resolution**: Automatic merging using CRDTs (Yjs)
- 💿 **Local Persistence**: Data saved locally in IndexedDB
- 🎨 **Rich Text Editing**: Powered by Quill editor

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Express.js (signaling server)
- **CRDT**: Yjs
- **P2P**: y-webrtc (WebRTC)
- **Storage**: y-indexeddb (IndexedDB)
- **Editor**: Quill

## Getting Started

### Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Development

```bash
# Terminal 1: Run the server
cd server
npm run dev

# Terminal 2: Build client and serve
cd client
npm run build
# Server will serve the built app at http://localhost:3000
```

### Production Build

```bash
# Build the client
cd client
npm run build

# Start the server
cd ../server
npm start
```

The application will be available at `http://localhost:3000`

## How It Works

### CRDT (Conflict-Free Replicated Data Type)
The editor uses **Yjs**, a high-performance CRDT implementation, to handle concurrent edits. When multiple users edit the same document:

1. Each edit is captured as an operation
2. Operations are timestamped and assigned unique IDs
3. When peers sync, operations are merged mathematically
4. The CRDT ensures all peers converge to the same state

**Example Conflict Resolution:**
- User A (offline) types "Hello" at position 0
- User B (offline) types "World" at position 0
- When they sync: Yjs uses unique peer IDs to deterministically order operations
- Result: Both edits are preserved without data loss

### WebRTC P2P Sync
The application uses WebRTC for direct peer-to-peer communication:

1. **Signaling**: Initial handshake via WebSocket server (Express)
2. **Connection**: Direct P2P channel established between browsers
3. **Data Flow**: Document updates flow peer-to-peer (not through server)

### Offline Persistence
IndexedDB stores the Yjs document locally:
- Edits are saved immediately to browser storage
- Document persists across page reloads
- Syncs with peers when connectivity is restored

## Usage

1. Open the app at `http://localhost:3000`
2. Share the room link with collaborators (copy button in header)
3. Start typing - changes sync in real-time
4. Test offline: disable network, make edits, reconnect to see automatic sync

## Architecture

```
┌─────────────┐         ┌─────────────┐
│   Browser   │         │   Browser   │
│   Client 1  │         │   Client 2  │
│             │         │             │
│  ┌───────┐  │         │  ┌───────┐  │
│  │  Yjs  │  │◄───P2P──►│  │  Yjs  │  │
│  └───┬───┘  │         │  └───┬───┘  │
│      │      │         │      │      │
│ IndexedDB   │         │ IndexedDB   │
└──────┬──────┘         └──────┬──────┘
       │                       │
       └───────WebSocket───────┘
               (signaling)
                   │
           ┌───────▼───────┐
           │ Express Server│
           │  (port 3000)  │
           └───────────────┘
```

## Customization

- **Change Port**: Edit `server/index.js` and update `PORT` variable
- **Room Names**: Modify URL parameter `?room=your-room-name`
- **Editor Theme**: Customize in `client/src/App.css`

## License

MIT


<!-- Trigger Vercel deployment -->
