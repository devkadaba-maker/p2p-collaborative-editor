const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Serve static files from the client build directory
app.use(express.static(path.join(__dirname, '../client/dist')));

// In-memory storage for rooms and peers
const rooms = new Map();

wss.on('connection', (ws) => {
    console.log('New WebSocket connection');

    let currentRoom = null;
    let peerId = null;

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);

            switch (data.type) {
                case 'join':
                    // Join a room
                    currentRoom = data.room;
                    peerId = data.peerId;

                    if (!rooms.has(currentRoom)) {
                        rooms.set(currentRoom, new Map());
                    }

                    const room = rooms.get(currentRoom);
                    room.set(peerId, ws);

                    console.log(`Peer ${peerId} joined room ${currentRoom}. Total peers: ${room.size}`);

                    // Notify the peer about existing peers in the room
                    const existingPeers = Array.from(room.keys()).filter(id => id !== peerId);
                    ws.send(JSON.stringify({
                        type: 'peers',
                        peers: existingPeers
                    }));

                    // Notify other peers about the new peer
                    broadcast(currentRoom, peerId, {
                        type: 'peer-joined',
                        peerId: peerId
                    });
                    break;

                case 'signal':
                    // Forward WebRTC signaling messages to specific peer
                    if (currentRoom && rooms.has(currentRoom)) {
                        const room = rooms.get(currentRoom);
                        const targetPeer = room.get(data.to);

                        if (targetPeer && targetPeer.readyState === WebSocket.OPEN) {
                            targetPeer.send(JSON.stringify({
                                type: 'signal',
                                from: peerId,
                                signal: data.signal
                            }));
                        }
                    }
                    break;

                case 'leave':
                    handleDisconnect();
                    break;
            }
        } catch (error) {
            console.error('Error processing message:', error);
        }
    });

    ws.on('close', () => {
        console.log('WebSocket closed');
        handleDisconnect();
    });

    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });

    function handleDisconnect() {
        if (currentRoom && peerId && rooms.has(currentRoom)) {
            const room = rooms.get(currentRoom);
            room.delete(peerId);

            console.log(`Peer ${peerId} left room ${currentRoom}. Remaining peers: ${room.size}`);

            // Notify other peers
            broadcast(currentRoom, peerId, {
                type: 'peer-left',
                peerId: peerId
            });

            // Clean up empty rooms
            if (room.size === 0) {
                rooms.delete(currentRoom);
                console.log(`Room ${currentRoom} deleted (empty)`);
            }

            currentRoom = null;
            peerId = null;
        }
    }

    function broadcast(room, excludePeerId, message) {
        if (rooms.has(room)) {
            const roomPeers = rooms.get(room);
            roomPeers.forEach((peerWs, id) => {
                if (id !== excludePeerId && peerWs.readyState === WebSocket.OPEN) {
                    peerWs.send(JSON.stringify(message));
                }
            });
        }
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`WebSocket signaling server ready`);
});
