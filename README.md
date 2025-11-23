# Simple Real-time Chat

This is a minimal real-time chat UI using HTML/CSS/JavaScript with a small Node WebSocket server.

Files
- `chat.html` — client UI
- `styles.css` — styling
- `script.js` — client logic (WebSocket client + fallback)
- `server.js` — Node WebSocket broadcast server
- `package.json` — dependency manifest (`ws`)

Run locally
1. Install Node.js (if not installed) and then install dependencies:

```powershell
cd 'C:\Users\hp\Documents\EY_4.0_SU\Day6'
npm install
```

2. Start the WebSocket server:

```powershell
npm start
```

3. Open `http://localhost:3000` in two browser windows (or different devices on the same network). Messages sent from one client will be broadcast to all connected clients in real time.

Fallback
- If the server is not running, the client still allows sending messages locally and shows a simulated reply.

Customization
- Replace server broadcast logic with persistence or authentication if needed.
- To change port, set the `PORT` environment variable before starting the server.
