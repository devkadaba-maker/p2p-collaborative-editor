import { useEffect, useRef } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import * as Y from 'yjs';
import { WebrtcProvider } from 'y-webrtc';
import { IndexeddbPersistence } from 'y-indexeddb';
import { QuillBinding } from 'y-quill';

interface EditorProps {
    roomName: string;
    onUsersChange?: (users: { id: number; name: string; color: string }[]) => void;
}

// Generate a random color for user
const generateColor = () => {
    const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
        '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B4B4', '#A8E6CF'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
};

// Get or create user identity
const getUserIdentity = () => {
    let userId = localStorage.getItem('p2p-editor-user-id');
    let userName = localStorage.getItem('p2p-editor-user-name');
    let userColor = localStorage.getItem('p2p-editor-user-color');

    if (!userId) {
        userId = Math.random().toString(36).substring(7);
        localStorage.setItem('p2p-editor-user-id', userId);
    }

    if (!userName) {
        const adjectives = ['Happy', 'Creative', 'Wise', 'Bold', 'Swift', 'Clever', 'Bright', 'Cool'];
        const nouns = ['Panda', 'Eagle', 'Wolf', 'Fox', 'Lion', 'Owl', 'Bear', 'Hawk'];
        userName = `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]}`;
        localStorage.setItem('p2p-editor-user-name', userName);
    }

    if (!userColor) {
        userColor = generateColor();
        localStorage.setItem('p2p-editor-user-color', userColor);
    }

    return { id: userId, name: userName, color: userColor };
};

export default function Editor({ roomName, onUsersChange }: EditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const quillRef = useRef<Quill | null>(null);
    const ydocRef = useRef<Y.Doc | null>(null);
    const providerRef = useRef<WebrtcProvider | null>(null);
    const persistenceRef = useRef<IndexeddbPersistence | null>(null);

    useEffect(() => {
        if (!editorRef.current) return;

        const user = getUserIdentity();

        // Register custom font sizes
        const Size = Quill.import('attributors/style/size') as any;
        Size.whitelist = ['10px', '12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '36px', '48px', '72px'];
        Quill.register(Size, true);

        // Register custom fonts
        const Font = Quill.import('attributors/style/font') as any;
        Font.whitelist = ['sans-serif', 'serif', 'monospace', 'arial', 'georgia', 'courier', 'verdana', 'times-new-roman'];
        Quill.register(Font, true);

        // Initialize Quill editor with comprehensive toolbar
        const quill = new Quill(editorRef.current, {
            theme: 'snow',
            modules: {
                toolbar: [
                    [{ 'font': Font.whitelist }],
                    [{ 'size': Size.whitelist }],
                    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'color': [] }, { 'background': [] }],
                    [{ 'script': 'sub' }, { 'script': 'super' }],
                    [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'list': 'check' }],
                    [{ 'indent': '-1' }, { 'indent': '+1' }],
                    [{ 'direction': 'rtl' }],
                    [{ 'align': [] }],
                    ['blockquote', 'code-block'],
                    ['link', 'image', 'video'],
                    ['clean']
                ]
            },
            placeholder: 'Start typing something amazing...'
        });

        quillRef.current = quill;

        // Initialize Yjs document
        const ydoc = new Y.Doc();
        ydocRef.current = ydoc;

        // Get the shared text type
        const ytext = ydoc.getText('quill');

        // Setup IndexedDB persistence (offline storage)
        const persistence = new IndexeddbPersistence(roomName, ydoc);
        persistenceRef.current = persistence;

        persistence.on('synced', () => {
            console.log('💾 IndexedDB synced');
        });

        // Setup WebRTC provider for P2P sync
        // Point to our local signaling server
        const wsUrl = window.location.protocol === 'https:'
            ? `wss://${window.location.host}`
            : `ws://${window.location.hostname}:3000`;

        const provider = new WebrtcProvider(roomName, ydoc, {
            signaling: [wsUrl],
            maxConns: 20,
            filterBcConns: true,
            peerOpts: {}
        });

        providerRef.current = provider;

        // Set local user info in awareness
        provider.awareness.setLocalStateField('user', {
            name: user.name,
            color: user.color
        });

        // Listen for awareness changes
        const updateUsers = () => {
            const states = Array.from(provider.awareness.getStates().entries());
            const users = states
                .map(([clientId, state]: [number, any]) => ({
                    id: clientId,
                    name: state.user?.name || 'Anonymous',
                    color: state.user?.color || '#999999'
                }))
                .filter(u => u.name !== 'Anonymous');

            if (onUsersChange) {
                onUsersChange(users);
            }
        };

        provider.awareness.on('change', updateUsers);
        updateUsers();

        // Log connection status
        provider.on('synced', (event: { synced: boolean }) => {
            console.log('🔄 WebRTC synced:', event.synced);
        });

        provider.on('peers', (event: { added: string[], removed: string[], webrtcPeers: string[], bcPeers: string[] }) => {
            console.log('👥 Peers changed:', event);
            console.log('Connected peers:', event.webrtcPeers.length + event.bcPeers.length);
        });

        // Bind Yjs to Quill
        new QuillBinding(ytext, quill, provider.awareness);

        console.log(`✅ Editor initialized for room: ${roomName}`);
        console.log(`👤 User: ${user.name}`);

        // Cleanup on unmount
        return () => {
            provider.awareness.off('change', updateUsers);
            provider.destroy();
            persistence.destroy();
            ydoc.destroy();
        };
    }, [roomName, onUsersChange]);

    return (
        <div className="editor-container">
            <div ref={editorRef} className="editor" />
        </div>
    );
}
