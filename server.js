// HTTP static server + WebSocket broadcast server for the chat demo
const http = require('http');
const path = require('path');
const fs = require('fs');
const express = require('express');
const WebSocket = require('ws');

const PORT = process.env.PORT || 3000;
const app = express();

// Serve static files from current directory
app.use(express.static(path.resolve(__dirname)));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let nextId = 1;
server.listen(PORT, () => {
  console.log(`HTTP + WebSocket server listening on http://localhost:${PORT}`);
});

wss.on('connection', (ws) => {
  ws.id = String(nextId++);
  // send init message with assigned id
  ws.send(JSON.stringify({ type: 'init', id: ws.id }));

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch (e) {
      return;
    }

    if (msg && msg.type === 'message' && typeof msg.text === 'string') {
      const payload = {
        type: 'message',
        id: ws.id,
        text: msg.text,
        time: Date.now()
      };

      // broadcast to all connected clients
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(payload));
        }
      });
    }
  });

  ws.on('close', () => {
    // no-op for now
  });
});
