import { useState, useEffect } from 'react';
import Editor from './components/Editor';
import './App.css';

function App() {
  const roomName = (() => {
    // Get room from URL or generate a default one
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || 'default-room';
  })();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [onlineUsers, setOnlineUsers] = useState<{ id: number; name: string; color: string }[]>([]);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const copyRoomLink = () => {
    const url = `${window.location.origin}?room=${roomName}`;
    navigator.clipboard.writeText(url);
    alert('Room link copied to clipboard!');
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>✨ Collaborative Editor</h1>
          <span className="subtitle">Real-time • Offline-first • Peer-to-Peer</span>
        </div>
        <div className="header-right">
          <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
            <span className="status-dot"></span>
            {isOnline ? 'Online' : 'Offline'}
          </div>
          <div className="room-info">
            <span className="room-label">Room:</span>
            <code className="room-name">{roomName}</code>
            <button onClick={copyRoomLink} className="copy-btn" title="Copy room link">
              📋
            </button>
          </div>
        </div>
      </header>

      {onlineUsers.length > 0 && (
        <div className="users-bar">
          <div className="users-container">
            <span className="users-label">
              👥 {onlineUsers.length} {onlineUsers.length === 1 ? 'Person' : 'People'} Online:
            </span>
            <div className="users-list">
              {onlineUsers.map((user) => (
                <div key={user.id} className="user-badge" style={{ borderColor: user.color }}>
                  <span className="user-avatar" style={{ backgroundColor: user.color }}>
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="user-name">{user.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="app-main">
        <Editor roomName={roomName} onUsersChange={setOnlineUsers} />
      </main>
      <footer className="app-footer">
        <div className="info-text">
          💡 <strong>Tip:</strong> Open this page in multiple tabs or share the room link to collaborate in real-time!
        </div>
      </footer>
    </div>
  );
}

export default App;
