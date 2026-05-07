// ─── Firebase Imports ───
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import {
    getDatabase, ref, push, set, update, remove,
    onChildAdded, onValue, off, serverTimestamp, get
} from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyAJjsYDxsWSbBPEHjS_Ab-viTOw0ak1mTs",
    authDomain: "selous-538bf.firebaseapp.com",
    databaseURL: "https://selous-538bf-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "selous-538bf",
    storageBucket: "selous-538bf.firebasestorage.app",
    messagingSenderId: "855781426292",
    appId: "1:855781426292:web:98068b86319fd6ec463d21"
};
const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

// ─── Animated Background ───
class MeshBackground {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null };
        this.resize();
        this.init();
        this.animate();
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        const count = Math.min(60, Math.floor((this.canvas.width * this.canvas.height) / 18000));
        this.particles = [];
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
        const lineColor = isDark ? '99, 102, 241' : '99, 102, 241';
        const dotColor = isDark ? 'rgba(99, 102, 241, 0.6)' : 'rgba(99, 102, 241, 0.4)';

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > this.canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.canvas.height) p.vy *= -1;

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = dotColor;
            this.ctx.fill();

            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.strokeStyle = `rgba(${lineColor}, ${0.15 * (1 - dist / 150)})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.stroke();
                }
            }

            if (this.mouse.x !== null) {
                const dx = p.x - this.mouse.x;
                const dy = p.y - this.mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 200) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(p.x, p.y);
                    this.ctx.lineTo(this.mouse.x, this.mouse.y);
                    this.ctx.strokeStyle = `rgba(${lineColor}, ${0.2 * (1 - dist / 200)})`;
                    this.ctx.lineWidth = 0.8;
                    this.ctx.stroke();
                }
            }
        }
        requestAnimationFrame(() => this.animate());
    }
}

// ─── Sound Engine ───
class SoundEngine {
    constructor() {
        this.enabled = true;
        this.ctx = null;
    }

    getCtx() {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        return this.ctx;
    }

    play(type) {
        if (!this.enabled) return;
        try {
            const ctx = this.getCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            if (type === 'send') {
                osc.frequency.setValueAtTime(880, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.08, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + 0.15);
            } else if (type === 'receive') {
                osc.frequency.setValueAtTime(523, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(659, ctx.currentTime + 0.08);
                gain.gain.setValueAtTime(0.06, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + 0.2);
            } else if (type === 'connect') {
                osc.frequency.setValueAtTime(440, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
                gain.gain.setValueAtTime(0.08, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + 0.3);
            } else if (type === 'disconnect') {
                osc.frequency.setValueAtTime(440, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.2);
                gain.gain.setValueAtTime(0.06, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + 0.3);
            }
        } catch (e) { /* Audio not supported */ }
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
}

// ─── Main Chat App ───
class P2PChat {
    constructor() {
        this.peerConnection = null;
        this.dataChannel = null;
        this.roomCode = null;
        this.isHost = false;
        this.encryptionKey = null;
        this.processedMessageIds = new Set();
        this.iceCandidatesBuffer = [];
        this.isRemoteDescriptionSet = false;
        this.chunkBuffer = {};
        this.typingTimeout = null;
        this.isTyping = false;
        this.roomCreatedAt = null;
        this.expiryInterval = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 3;
        this.peerColor = this.generateColor();
        this.myColor = this.generateColor();
        this.sound = new SoundEngine();
        this.connectedAt = null;

        this.emojis = [
            '😀','😂','🥰','😎','🤔','😢','😡','🥳',
            '👍','👎','❤️','🔥','⭐','🎉','💯','✅',
            '👋','🙏','💪','🤝','✌️','🤞','👀','💀',
            '🚀','⚡','🌟','💡','🎯','🏆','💎','🌈',
            '☕','🍕','🎵','📸','💬','🔒','🌍','⏰'
        ];

        this.initializeElements();
        this.bindEvents();
        this.initTheme();
        this.initBackground();
    }

    generateColor() {
        const colors = ['#6366f1','#8b5cf6','#ec4899','#ef4444','#f59e0b','#10b981','#06b6d4','#3b82f6'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // ─── Elements ───

    initializeElements() {
        this.connectionScreen = document.getElementById('connectionScreen');
        this.chatScreen = document.getElementById('chatScreen');
        this.createRoomBtn = document.getElementById('createRoomBtn');
        this.joinRoomBtn = document.getElementById('joinRoomBtn');
        this.roomCodeInput = document.getElementById('roomCodeInput');
        this.roomInfo = document.getElementById('roomInfo');
        this.generatedRoomCode = document.getElementById('generatedRoomCode');
        this.copyCodeBtn = document.getElementById('copyCodeBtn');
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.statusText = document.getElementById('statusText');
        this.disconnectBtn = document.getElementById('disconnectBtn');
        this.imageBtn = document.getElementById('imageBtn');
        this.imageInput = document.getElementById('imageInput');
        this.imagePreviewModal = document.getElementById('imagePreviewModal');
        this.previewImage = document.getElementById('previewImage');
        this.sendImageBtn = document.getElementById('sendImageBtn');
        this.cancelImageBtn = document.getElementById('cancelImageBtn');
        this.closePreviewBtn = document.getElementById('closePreviewBtn');
        this.toastContainer = document.getElementById('toastContainer');
        this.connectionProgress = document.getElementById('connectionProgress');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.emojiBtn = document.getElementById('emojiBtn');
        this.emojiPicker = document.getElementById('emojiPicker');
        this.emojiGrid = document.getElementById('emojiGrid');
        this.themeToggleBtn = document.getElementById('themeToggleBtn');
        this.themeIcon = document.getElementById('themeIcon');
        this.soundToggleBtn = document.getElementById('soundToggleBtn');
        this.soundIcon = document.getElementById('soundIcon');
        this.dropOverlay = document.getElementById('dropOverlay');
        this.connectionQuality = document.getElementById('connectionQuality');
        this.qualityText = document.getElementById('qualityText');
        this.fullscreenViewer = document.getElementById('fullscreenViewer');
        this.viewerImage = document.getElementById('viewerImage');
        this.viewerCloseBtn = document.getElementById('viewerCloseBtn');
        this.expiryTimer = document.getElementById('expiryTimer');
    }

    // ─── Events ───

    bindEvents() {
        this.createRoomBtn.addEventListener('click', () => this.createRoom());
        this.joinRoomBtn.addEventListener('click', () => this.joinRoom());
        this.roomCodeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinRoom();
        });
        this.copyCodeBtn.addEventListener('click', () => this.copyRoomCode());
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.sendMessage(); }
        });
        this.messageInput.addEventListener('input', () => {
            this.adjustTextareaHeight();
            this.sendTypingStatus();
        });
        this.imageBtn.addEventListener('click', () => this.imageInput.click());
        this.imageInput.addEventListener('change', (e) => this.handleImageSelect(e));
        this.sendImageBtn.addEventListener('click', () => this.sendSelectedImage());
        this.cancelImageBtn.addEventListener('click', () => this.closeImagePreview());
        this.closePreviewBtn.addEventListener('click', () => this.closeImagePreview());
        this.disconnectBtn.addEventListener('click', () => this.disconnect());
        this.imagePreviewModal.addEventListener('click', (e) => {
            if (e.target === this.imagePreviewModal) this.closeImagePreview();
        });
        this.themeToggleBtn.addEventListener('click', () => this.toggleTheme());
        this.soundToggleBtn.addEventListener('click', () => this.toggleSound());
        this.emojiBtn.addEventListener('click', (e) => { e.stopPropagation(); this.toggleEmojiPicker(); });
        this.viewerCloseBtn.addEventListener('click', () => this.closeFullscreen());
        this.fullscreenViewer.addEventListener('click', (e) => {
            if (e.target === this.fullscreenViewer) this.closeFullscreen();
        });

        // Emoji items
        this.emojis.forEach(emoji => {
            const btn = document.createElement('button');
            btn.className = 'emoji-item';
            btn.textContent = emoji;
            btn.addEventListener('click', () => this.insertEmoji(emoji));
            this.emojiGrid.appendChild(btn);
        });

        // Close emoji picker on outside click
        document.addEventListener('click', (e) => {
            if (!this.emojiPicker.contains(e.target) && e.target !== this.emojiBtn && !this.emojiBtn.contains(e.target)) {
                this.emojiPicker.classList.add('hidden');
                this.emojiBtn.classList.remove('active');
            }
        });

        // Drag & drop
        const chatContainer = document.querySelector('.chat-container');
        chatContainer.addEventListener('dragover', (e) => { e.preventDefault(); this.dropOverlay.classList.remove('hidden'); });
        chatContainer.addEventListener('dragleave', (e) => {
            if (!chatContainer.contains(e.relatedTarget)) this.dropOverlay.classList.add('hidden');
        });
        chatContainer.addEventListener('drop', (e) => {
            e.preventDefault();
            this.dropOverlay.classList.add('hidden');
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) this.processImageFile(file);
        });

        // Clipboard paste
        document.addEventListener('paste', (e) => {
            if (!this.dataChannel || this.dataChannel.readyState !== 'open') return;
            const items = e.clipboardData?.items;
            if (!items) return;
            for (const item of items) {
                if (item.type.startsWith('image/')) {
                    e.preventDefault();
                    this.processImageFile(item.getAsFile());
                    break;
                }
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeImagePreview();
                this.closeFullscreen();
                this.emojiPicker.classList.add('hidden');
            }
        });
    }

    // ─── Theme ───

    initTheme() {
        const saved = localStorage.getItem('p2p-chat-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', saved);
        this.updateThemeIcon(saved);
    }

    toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('p2p-chat-theme', next);
        this.updateThemeIcon(next);
    }

    updateThemeIcon(theme) {
        this.themeIcon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }

    toggleSound() {
        const enabled = this.sound.toggle();
        this.soundIcon.className = enabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
        this.showToast(enabled ? 'Sounds enabled' : 'Sounds muted', 'info');
    }

    // ─── Background ───

    initBackground() {
        const canvas = document.getElementById('bgCanvas');
        if (canvas) new MeshBackground(canvas);
    }

    // ─── Emoji ───

    toggleEmojiPicker() {
        const isHidden = this.emojiPicker.classList.contains('hidden');
        this.emojiPicker.classList.toggle('hidden');
        this.emojiBtn.classList.toggle('active');
    }

    insertEmoji(emoji) {
        const start = this.messageInput.selectionStart;
        const end = this.messageInput.selectionEnd;
        const val = this.messageInput.value;
        this.messageInput.value = val.slice(0, start) + emoji + val.slice(end);
        this.messageInput.focus();
        this.messageInput.selectionStart = this.messageInput.selectionEnd = start + emoji.length;
    }

    // ─── Progress Steps ───

    setProgressStep(stepNum) {
        this.connectionProgress.classList.remove('hidden');
        const steps = this.connectionProgress.querySelectorAll('.step');
        const lines = this.connectionProgress.querySelectorAll('.step-line');
        steps.forEach((s, i) => {
            const num = i + 1;
            s.classList.remove('active', 'completed');
            if (num < stepNum) s.classList.add('completed');
            else if (num === stepNum) s.classList.add('active');
        });
        lines.forEach((l, i) => {
            l.classList.toggle('active', i < stepNum - 1);
        });
    }

    hideProgress() {
        this.connectionProgress.classList.add('hidden');
    }

    // ─── Room Expiry ───

    startExpiryTimer() {
        this.roomCreatedAt = Date.now();
        if (this.expiryInterval) clearInterval(this.expiryInterval);
        this.expiryInterval = setInterval(() => {
            const elapsed = Date.now() - this.roomCreatedAt;
            const remaining = Math.max(0, 3600000 - elapsed);
            const mins = Math.floor(remaining / 60000);
            const secs = Math.floor((remaining % 60000) / 1000);
            this.expiryTimer.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            if (remaining <= 0) {
                clearInterval(this.expiryInterval);
                this.showToast('Room expired', 'warning');
                this.disconnect();
            }
        }, 1000);
    }

    // ─── Encryption ───

    deriveEncryptionKey(roomCode) {
        return CryptoJS.SHA256(roomCode + '-p2p-secure-chat-key').toString();
    }

    encryptMessage(message) {
        return CryptoJS.AES.encrypt(message, this.encryptionKey).toString();
    }

    decryptMessage(encryptedMessage) {
        try {
            const bytes = CryptoJS.AES.decrypt(encryptedMessage, this.encryptionKey);
            const result = bytes.toString(CryptoJS.enc.Utf8);
            return result || '[Decryption Error]';
        } catch (error) {
            return '[Decryption Error]';
        }
    }

    // ─── Firebase Helpers ───

    getRoomRef() { return ref(db, `rooms/${this.roomCode}`); }
    getMessagesRef() { return ref(db, `rooms/${this.roomCode}/messages`); }
    getStatusRef() { return ref(db, `rooms/${this.roomCode}/status`); }

    async firebaseSendMessage(message) {
        const messagesRef = this.getMessagesRef();
        const newMsgRef = push(messagesRef);
        await set(newMsgRef, {
            ...message,
            sender: this.isHost ? 'host' : 'client',
            timestamp: serverTimestamp(),
            msgId: newMsgRef.key
        });
    }

    listenForSignalingMessages() {
        const messagesRef = this.getMessagesRef();
        onChildAdded(messagesRef, (snapshot) => {
            const message = snapshot.val();
            const msgKey = snapshot.key;
            if (this.processedMessageIds.has(msgKey)) return;
            if (message.sender === (this.isHost ? 'host' : 'client')) return;
            this.processedMessageIds.add(msgKey);
            this.handleSignalingMessage(message);
        });
    }

    listenForPeerJoin() {
        const statusRef = this.getStatusRef();
        onValue(statusRef, async (snapshot) => {
            const data = snapshot.val();
            if (data && data.client === 'connected' && this.isHost && this.peerConnection && !this.peerConnection.currentRemoteDescription) {
                this.setProgressStep(3);
                try {
                    const offer = await this.peerConnection.createOffer();
                    await this.peerConnection.setLocalDescription(offer);
                    await this.firebaseSendMessage({ type: 'offer', sdp: offer });
                } catch (err) {
                    console.error('Error creating offer:', err);
                }
            }
        });
    }

    // ─── Room Creation & Joining ───

    async createRoom() {
        try {
            this.roomCode = this.generateRoomCode();
            this.isHost = true;
            this.encryptionKey = this.deriveEncryptionKey(this.roomCode);

            this.setProgressStep(1);
            this.generatedRoomCode.textContent = this.roomCode;
            this.roomInfo.classList.remove('hidden');
            this.createRoomBtn.disabled = true;

            const roomRef = this.getRoomRef();
            await set(roomRef, {
                createdAt: serverTimestamp(),
                status: 'waiting',
                host: 'connected',
                client: 'none'
            });

            this.setProgressStep(2);
            this.initializeWebRTC();
            this.listenForSignalingMessages();
            this.listenForPeerJoin();
            this.startExpiryTimer();

            setTimeout(() => this.cleanupRoom(), 3600000);
            this.showToast('Room created!', 'success');
        } catch (error) {
            console.error('Error creating room:', error);
            this.showToast('Failed to create room: ' + error.message, 'error');
        }
    }

    async joinRoom() {
        const code = this.roomCodeInput.value.trim().toUpperCase();
        if (!code) { this.showToast('Please enter a room code', 'error'); return; }

        try {
            this.setProgressStep(1);
            const roomRef = ref(db, `rooms/${code}`);
            const snapshot = await get(roomRef);

            if (!snapshot.exists()) {
                this.showToast('Room not found!', 'error');
                this.hideProgress();
                return;
            }

            this.roomCode = code;
            this.isHost = false;
            this.encryptionKey = this.deriveEncryptionKey(this.roomCode);

            this.setProgressStep(2);
            const statusRef = this.getStatusRef();
            await update(statusRef, { status: 'connecting', client: 'connected' });

            this.initializeWebRTC();
            this.listenForSignalingMessages();
            this.startExpiryTimer();
            this.showToast('Connecting...', 'warning');
        } catch (error) {
            console.error('Error joining room:', error);
            this.showToast('Failed to join: ' + error.message, 'error');
            this.hideProgress();
        }
    }

    generateRoomCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 8; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
        return code;
    }

    // ─── WebRTC ───

    initializeWebRTC() {
        const configuration = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' },
                { urls: 'stun:stun2.l.google.com:19302' },
                { urls: 'stun:stun3.l.google.com:19302' }
            ]
        };

        this.peerConnection = new RTCPeerConnection(configuration);
        this.iceCandidatesBuffer = [];
        this.isRemoteDescriptionSet = false;

        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate) {
                this.firebaseSendMessage({ type: 'ice-candidate', candidate: event.candidate });
            }
        };

        this.peerConnection.onconnectionstatechange = () => {
            const state = this.peerConnection.connectionState;
            console.log('Connection state:', state);

            if (state === 'connected') {
                this.connectedAt = Date.now();
                this.updateConnectionStatus('Connected', 'success');
                this.statusIndicator.classList.add('connected');
                this.setProgressStep(4);
                this.startConnectionQualityMonitor();
            } else if (state === 'disconnected' || state === 'failed') {
                this.updateConnectionStatus('Disconnected', 'danger');
                this.statusIndicator.classList.remove('connected');
                this.connectionQuality.classList.add('hidden');
                this.sound.play('disconnect');
                this.showToast('Peer disconnected', 'warning');
                this.attemptReconnect();
            } else if (state === 'connecting') {
                this.updateConnectionStatus('Connecting...', 'warning');
            }
        };

        if (this.isHost) {
            this.dataChannel = this.peerConnection.createDataChannel('chat', { ordered: true });
            this.setupDataChannel();
        } else {
            this.peerConnection.ondatachannel = (event) => {
                this.dataChannel = event.channel;
                this.setupDataChannel();
            };
        }
    }

    setupDataChannel() {
        this.dataChannel.onopen = () => {
            this.updateConnectionStatus('Connected', 'success');
            this.switchToChatScreen();
            this.sound.play('connect');
            this.showToast('Peer connected! Chat is active.', 'success');
            this.hideProgress();
            this.cleanupSignalingData();
        };

        this.dataChannel.onmessage = (event) => {
            this.handleReceivedMessage(event.data);
        };

        this.dataChannel.onclose = () => {
            this.updateConnectionStatus('Disconnected', 'danger');
            this.sound.play('disconnect');
            this.showToast('Peer disconnected', 'warning');
        };

        this.dataChannel.onerror = (error) => {
            console.error('Data channel error:', error);
            this.showToast('Connection error', 'error');
        };
    }

    // ─── Connection Quality ───

    startConnectionQualityMonitor() {
        this.connectionQuality.classList.remove('hidden', 'medium', 'poor');
        this.qualityText.textContent = 'Good';

        setInterval(() => {
            if (!this.peerConnection) return;
            const stats = this.peerConnection.getStats();
            stats.then(report => {
                let rtt = 0;
                report.forEach(stat => {
                    if (stat.type === 'candidate-pair' && stat.state === 'succeeded') {
                        rtt = stat.currentRoundTripTime ? stat.currentRoundTripTime * 1000 : 0;
                    }
                });
                this.connectionQuality.classList.remove('medium', 'poor');
                if (rtt < 100) {
                    this.qualityText.textContent = 'Good';
                } else if (rtt < 300) {
                    this.qualityText.textContent = 'Medium';
                    this.connectionQuality.classList.add('medium');
                } else {
                    this.qualityText.textContent = 'Poor';
                    this.connectionQuality.classList.add('poor');
                }
            });
        }, 5000);
    }

    // ─── Auto Reconnect ───

    attemptReconnect() {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            this.showToast('Could not reconnect', 'error');
            return;
        }
        this.reconnectAttempts++;
        this.showToast(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`, 'warning');

        setTimeout(() => {
            if (this.peerConnection && this.peerConnection.connectionState === 'disconnected') {
                this.peerConnection.restartIce();
            }
        }, 2000);
    }

    // ─── Signaling Handler ───

    async handleSignalingMessage(message) {
        try {
            switch (message.type) {
                case 'offer':
                    if (!this.isHost) {
                        this.setProgressStep(3);
                        const offer = new RTCSessionDescription(message.sdp);
                        await this.peerConnection.setRemoteDescription(offer);
                        this.isRemoteDescriptionSet = true;
                        await this.flushIceCandidates();
                        const answer = await this.peerConnection.createAnswer();
                        await this.peerConnection.setLocalDescription(answer);
                        await this.firebaseSendMessage({ type: 'answer', sdp: answer });
                    }
                    break;
                case 'answer':
                    if (this.isHost) {
                        const answer = new RTCSessionDescription(message.sdp);
                        await this.peerConnection.setRemoteDescription(answer);
                        this.isRemoteDescriptionSet = true;
                        await this.flushIceCandidates();
                    }
                    break;
                case 'ice-candidate':
                    if (message.candidate) {
                        const candidate = new RTCIceCandidate(message.candidate);
                        if (this.isRemoteDescriptionSet) {
                            await this.peerConnection.addIceCandidate(candidate);
                        } else {
                            this.iceCandidatesBuffer.push(candidate);
                        }
                    }
                    break;
                case 'typing':
                    if (message.isTyping) {
                        this.typingIndicator.classList.remove('hidden');
                        clearTimeout(this.peerTypingTimeout);
                        this.peerTypingTimeout = setTimeout(() => {
                            this.typingIndicator.classList.add('hidden');
                        }, 3000);
                    } else {
                        this.typingIndicator.classList.add('hidden');
                    }
                    break;
            }
        } catch (error) {
            console.error('Signaling error:', error);
        }
    }

    async flushIceCandidates() {
        for (const candidate of this.iceCandidatesBuffer) {
            try { await this.peerConnection.addIceCandidate(candidate); }
            catch (err) { console.error('ICE candidate error:', err); }
        }
        this.iceCandidatesBuffer = [];
    }

    // ─── Typing Indicator ───

    sendTypingStatus() {
        if (!this.dataChannel || this.dataChannel.readyState !== 'open') return;
        if (this.messageInput.value.trim()) {
            if (!this.isTyping) {
                this.isTyping = true;
                this.dataChannel.send(JSON.stringify({ type: 'typing', isTyping: true }));
            }
            clearTimeout(this.typingTimeout);
            this.typingTimeout = setTimeout(() => {
                this.isTyping = false;
                this.dataChannel.send(JSON.stringify({ type: 'typing', isTyping: false }));
            }, 2000);
        } else {
            this.isTyping = false;
            this.dataChannel.send(JSON.stringify({ type: 'typing', isTyping: false }));
        }
    }

    // ─── Chat Messaging ───

    sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || !this.dataChannel || this.dataChannel.readyState !== 'open') {
            if (!message) return;
            this.showToast('Not connected yet', 'warning');
            return;
        }

        const encryptedMessage = this.encryptMessage(message);
        const messageData = { type: 'text', content: encryptedMessage, timestamp: Date.now() };
        this.dataChannel.send(JSON.stringify(messageData));
        this.addMessageToChat(message, 'sent');
        this.sound.play('send');
        this.messageInput.value = '';
        this.adjustTextareaHeight();
        this.isTyping = false;
    }

    async sendImage(imageData) {
        if (!this.dataChannel || this.dataChannel.readyState !== 'open') return;
        const compressed = await this.compressImage(imageData, 800, 0.7);
        const encryptedImage = this.encryptMessage(compressed);
        const messageData = { type: 'image', content: encryptedImage, timestamp: Date.now() };
        const jsonStr = JSON.stringify(messageData);
        if (jsonStr.length > 60000) this.sendChunkedData(messageData);
        else this.dataChannel.send(jsonStr);
        this.addImageToChat(compressed, 'sent');
        this.sound.play('send');
    }

    compressImage(dataUrl, maxWidth, quality) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let w = img.width, h = img.height;
                if (w > maxWidth) { h = (maxWidth / w) * h; w = maxWidth; }
                canvas.width = w; canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = dataUrl;
        });
    }

    sendChunkedData(data) {
        const jsonStr = JSON.stringify(data);
        const chunkSize = 16000;
        const chunks = Math.ceil(jsonStr.length / chunkSize);
        const chunkId = Date.now().toString(36) + Math.random().toString(36).substr(2);
        for (let i = 0; i < chunks; i++) {
            this.dataChannel.send(JSON.stringify({
                type: 'chunk', chunkId, totalChunks: chunks,
                chunkIndex: i, data: jsonStr.slice(i * chunkSize, (i + 1) * chunkSize)
            }));
        }
    }

    handleReceivedMessage(data) {
        try {
            const messageData = JSON.parse(data);
            if (messageData.type === 'chunk') { this.handleChunk(messageData); return; }
            if (messageData.type === 'typing') {
                if (messageData.isTyping) {
                    this.typingIndicator.classList.remove('hidden');
                    clearTimeout(this.peerTypingTimeout);
                    this.peerTypingTimeout = setTimeout(() => this.typingIndicator.classList.add('hidden'), 3000);
                } else {
                    this.typingIndicator.classList.add('hidden');
                }
                return;
            }
            if (messageData.type === 'text') {
                const decrypted = this.decryptMessage(messageData.content);
                this.addMessageToChat(decrypted, 'received');
                this.sound.play('receive');
            } else if (messageData.type === 'image') {
                const decrypted = this.decryptMessage(messageData.content);
                if (decrypted && decrypted.startsWith('data:image')) {
                    this.addImageToChat(decrypted, 'received');
                    this.sound.play('receive');
                }
            }
        } catch (error) {
            console.error('Message error:', error);
        }
    }

    handleChunk(chunk) {
        const { chunkId, totalChunks, chunkIndex, data } = chunk;
        if (!this.chunkBuffer[chunkId]) this.chunkBuffer[chunkId] = { totalChunks, chunks: [] };
        this.chunkBuffer[chunkId].chunks[chunkIndex] = data;
        const buffer = this.chunkBuffer[chunkId];
        if (buffer.chunks.filter(c => c !== undefined).length === buffer.totalChunks) {
            const fullJson = buffer.chunks.join('');
            delete this.chunkBuffer[chunkId];
            try { this.handleReceivedMessage(JSON.stringify(JSON.parse(fullJson))); }
            catch (err) { console.error('Chunk assembly error:', err); }
        }
    }

    // ─── UI: Messages ───

    addMessageToChat(message, type) {
        const div = document.createElement('div');
        div.className = `message ${type}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.style.background = type === 'sent' ? this.myColor : this.peerColor;
        avatar.textContent = type === 'sent' ? 'Me' : 'P';

        const content = document.createElement('div');
        content.className = 'message-content';

        const text = document.createElement('div');
        text.className = 'message-text';
        text.textContent = message;

        const meta = document.createElement('div');
        meta.className = 'message-meta';
        const time = document.createElement('span');
        time.className = 'message-time';
        time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        meta.appendChild(time);

        if (type === 'sent') {
            const status = document.createElement('span');
            status.className = 'message-status';
            status.innerHTML = '<i class="fas fa-check-double"></i>';
            meta.appendChild(status);
        }

        content.appendChild(text);
        content.appendChild(meta);
        div.appendChild(avatar);
        div.appendChild(content);
        this.chatMessages.appendChild(div);
        this.scrollToBottom();
    }

    addImageToChat(imageData, type) {
        const div = document.createElement('div');
        div.className = `message ${type}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.style.background = type === 'sent' ? this.myColor : this.peerColor;
        avatar.textContent = type === 'sent' ? 'Me' : 'P';

        const content = document.createElement('div');
        content.className = 'message-content';

        const img = document.createElement('img');
        img.className = 'message-image';
        img.src = imageData;
        img.alt = 'Shared image';
        img.onclick = () => this.openFullscreen(imageData);

        const meta = document.createElement('div');
        meta.className = 'message-meta';
        const time = document.createElement('span');
        time.className = 'message-time';
        time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        meta.appendChild(time);

        content.appendChild(img);
        content.appendChild(meta);
        div.appendChild(avatar);
        div.appendChild(content);
        this.chatMessages.appendChild(div);
        this.scrollToBottom();
    }

    // ─── Image Handling ───

    handleImageSelect(event) {
        const file = event.target.files[0];
        if (file) this.processImageFile(file);
    }

    processImageFile(file) {
        if (!file.type.startsWith('image/')) { this.showToast('Select an image file', 'error'); return; }
        if (file.size > 10 * 1024 * 1024) { this.showToast('Image must be < 10MB', 'error'); return; }
        const reader = new FileReader();
        reader.onload = (e) => {
            this.previewImage.src = e.target.result;
            this.imagePreviewModal.classList.add('active');
        };
        reader.readAsDataURL(file);
    }

    sendSelectedImage() {
        if (this.previewImage.src) { this.sendImage(this.previewImage.src); this.closeImagePreview(); }
    }

    closeImagePreview() {
        this.imagePreviewModal.classList.remove('active');
        this.previewImage.src = '';
        this.imageInput.value = '';
    }

    openFullscreen(src) {
        this.viewerImage.src = src;
        this.fullscreenViewer.classList.remove('hidden');
    }

    closeFullscreen() {
        this.fullscreenViewer.classList.add('hidden');
        this.viewerImage.src = '';
    }

    // ─── UI Helpers ───

    adjustTextareaHeight() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 120) + 'px';
    }

    scrollToBottom() { this.chatMessages.scrollTop = this.chatMessages.scrollHeight; }

    copyRoomCode() {
        navigator.clipboard.writeText(this.roomCode).then(() => {
            this.showToast('Code copied!', 'success');
        }).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = this.roomCode;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            this.showToast('Code copied!', 'success');
        });
    }

    updateConnectionStatus(status, type) {
        if (this.statusText) this.statusText.textContent = status;
        if (this.statusIndicator) {
            this.statusIndicator.style.background =
                type === 'success' ? 'var(--success)' :
                type === 'danger' ? 'var(--danger)' : 'var(--warning)';
        }
    }

    switchToChatScreen() {
        this.connectionScreen.classList.remove('active');
        this.chatScreen.classList.add('active');
        const welcome = this.chatMessages.querySelector('.welcome-message');
        if (welcome) welcome.remove();
    }

    // ─── Cleanup ───

    async cleanupSignalingData() {
        try { await remove(this.getMessagesRef()); } catch (e) {}
    }

    async cleanupRoom() {
        try { await remove(this.getRoomRef()); } catch (e) {}
    }

    disconnect() {
        if (this.dataChannel) this.dataChannel.close();
        if (this.peerConnection) this.peerConnection.close();

        try { off(this.getMessagesRef()); off(this.getStatusRef()); } catch (e) {}
        this.cleanupRoom();

        if (this.expiryInterval) clearInterval(this.expiryInterval);

        this.peerConnection = null;
        this.dataChannel = null;
        this.roomCode = null;
        this.isHost = false;
        this.encryptionKey = null;
        this.processedMessageIds.clear();
        this.iceCandidatesBuffer = [];
        this.isRemoteDescriptionSet = false;
        this.chunkBuffer = {};
        this.reconnectAttempts = 0;
        this.connectedAt = null;

        this.chatScreen.classList.remove('active');
        this.connectionScreen.classList.add('active');
        this.roomInfo.classList.add('hidden');
        this.createRoomBtn.disabled = false;
        this.roomCodeInput.value = '';
        this.hideProgress();
        this.connectionQuality.classList.add('hidden');
        this.typingIndicator.classList.add('hidden');

        this.chatMessages.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-icon"><i class="fas fa-shield-alt"></i></div>
                <p>Secure P2P connection established</p>
                <small>Messages are end-to-end encrypted and not stored</small>
            </div>`;

        this.sound.play('disconnect');
        this.showToast('Disconnected', 'warning');
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        const icon = document.createElement('i');
        icon.className = type === 'success' ? 'fas fa-check-circle' :
                       type === 'error' ? 'fas fa-exclamation-circle' :
                       type === 'warning' ? 'fas fa-exclamation-triangle' : 'fas fa-info-circle';
        const text = document.createElement('span');
        text.textContent = message;
        toast.appendChild(icon);
        toast.appendChild(text);
        this.toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => { new P2PChat(); });
