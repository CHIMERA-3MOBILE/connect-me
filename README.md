# P2P Secure Chat

A secure, real-time peer-to-peer chat application with image sharing capabilities. No registration, no history, no identity required - just pure encrypted communication.

## Features

- **End-to-End Encryption**: All messages and images are encrypted before transmission
- **Peer-to-Peer**: Direct connection between users using WebRTC
- **Real-Time Messaging**: Instant chat with no server delays
- **Image Sharing**: Send and receive images with preview functionality
- **No History**: Messages are not stored anywhere
- **Anonymous**: No registration or personal information required
- **Room-Based**: Simple room code system for connecting peers
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Beautiful, professional interface with smooth animations

## How It Works

1. **Create Room**: Generate a unique 8-character room code
2. **Share Code**: Send the room code to the person you want to chat with
3. **Join Room**: The other person enters the code to connect
4. **Start Chatting**: Enjoy secure, encrypted P2P communication

## Security Features

- **AES Encryption**: Messages are encrypted using CryptoJS AES encryption
- **WebRTC Security**: Uses secure WebRTC connections with STUN servers
- **No Data Storage**: No messages or images are stored on any server
- **Direct Connection**: P2P communication means no middleman can intercept messages

## Getting Started

### Prerequisites

- Modern web browser with WebRTC support (Chrome, Firefox, Safari, Edge)
- No installation required - runs entirely in the browser

### Usage

1. Open `index.html` in your web browser
2. Choose to **Create Room** or **Join Room**
3. If creating, share the generated room code
4. If joining, enter the room code you received
5. Start chatting securely!

## Technical Details

### Technologies Used

- **HTML5**: Semantic markup and modern features
- **CSS3**: Responsive design with animations and transitions
- **JavaScript (ES6+)**: Modern JavaScript with WebRTC API
- **WebRTC**: Peer-to-peer real-time communication
- **CryptoJS**: Client-side encryption library
- **Font Awesome**: Professional icons

### Architecture

- **Frontend-Only**: No backend server required
- **WebRTC Data Channels**: For P2P message transmission
- **STUN Servers**: For NAT traversal (Google's public STUN servers)
- **Signaling**: Simulated signaling (in production, use WebSocket server)

### File Structure

```
p2p-chat/
├── index.html          # Main application HTML
├── styles.css          # Complete styling and responsive design
├── app.js             # Core application logic and WebRTC implementation
└── README.md          # This file
```

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## Limitations

- **Signaling Server**: Currently uses simulated signaling. For production use, implement a WebSocket-based signaling server.
- **Network Restrictions**: Some corporate networks may block WebRTC connections.
- **File Size**: Images limited to 5MB for performance reasons.

## Production Deployment

For production use, you'll need to:

1. **Set up a signaling server** (WebSocket-based)
2. **Configure TURN servers** for better connectivity
3. **Use HTTPS** for WebRTC to work properly
4. **Add proper error handling** for network issues

## Security Considerations

- All encryption happens client-side
- Room codes are temporary and single-use
- No user data is collected or stored
- Images are converted to base64 and encrypted
- Connections are established using secure WebRTC

## Contributing

This is a demonstration project. For production use, consider:
- Implementing proper signaling server
- Adding voice/video capabilities
- Implementing file sharing for other formats
- Adding group chat functionality

## License

MIT License - feel free to use and modify for your projects.

---

**Note**: This application is designed for privacy-conscious users who want secure, ephemeral communication without leaving any digital footprint.
