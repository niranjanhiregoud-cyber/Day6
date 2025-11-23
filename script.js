// Real-time chat client with WebSocket + local fallback and connection status
(function(){
  const STORAGE_KEY = 'simple_chat_messages_v1';
  const WS_URL = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host;

  const messagesEl = document.getElementById('messages');
  const inputEl = document.getElementById('messageInput');
  const form = document.getElementById('chatForm');
  const statusEl = document.getElementById('connStatus');

  let messages = [];
  let ws = null;
  let connected = false;
  let clientId = null;

  function setStatus(text, cls){
    if(!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.remove('connected','disconnected');
    if(cls) statusEl.classList.add(cls);
  }

  function save(){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); }catch(e){/* ignore */}
  }

  function load(){
    try{ const raw = localStorage.getItem(STORAGE_KEY); if(raw) messages = JSON.parse(raw); }catch(e){ messages = []; }
  }

  function formatTime(ts){
    const d = new Date(ts);
    return d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  }

  function render(){
    messagesEl.innerHTML = '';
    messages.forEach(msg => {
      const bubble = document.createElement('div');
      bubble.className = msg.sender === 'user' ? 'user' : 'bot';
      bubble.textContent = msg.text;

      const time = document.createElement('div');
      time.className = 'time';
      time.textContent = formatTime(msg.time);

      const outer = document.createElement('li');
      outer.className = 'meta';
      outer.appendChild(bubble);
      outer.appendChild(time);
      messagesEl.appendChild(outer);
    });
    messagesEl.parentElement.scrollTop = messagesEl.parentElement.scrollHeight;
  }

  function addMessage(sender, text, time){
    const msg = {sender, text, time: time || Date.now()};
    messages.push(msg);
    save();
    render();
  }

  function connect(){
    try{
      ws = new WebSocket(WS_URL);
    }catch(e){ scheduleReconnect(); setStatus('Disconnected', 'disconnected'); return; }

    setStatus('Connecting...');

    ws.addEventListener('open', () => {
      connected = true;
      setStatus('Connected', 'connected');
      console.log('Connected to chat server');
    });

    ws.addEventListener('message', ev => {
      let data;
      try{ data = JSON.parse(ev.data); }catch(e){ return; }

      if(data.type === 'init'){
        clientId = data.id;
        return;
      }

      if(data.type === 'message'){
        const sender = (data.id && clientId && data.id === clientId) ? 'user' : 'bot';
        addMessage(sender, data.text, data.time);
      }
    });

    ws.addEventListener('close', () => {
      connected = false;
      setStatus('Disconnected', 'disconnected');
      console.log('Disconnected from chat server');
      scheduleReconnect();
    });

    ws.addEventListener('error', () => {
      connected = false;
      setStatus('Disconnected', 'disconnected');
      ws.close();
    });
  }

  function scheduleReconnect(){
    setStatus('Reconnecting...');
    setTimeout(()=>{
      connect();
    }, 2000 + Math.floor(Math.random()*1500));
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if(!text) return;

    if(connected && ws && ws.readyState === WebSocket.OPEN){
      ws.send(JSON.stringify({ type: 'message', text }));
    } else {
      addMessage('user', text);
      botReplyLocal(text);
    }

    inputEl.value = '';
  });

  inputEl.addEventListener('keydown', e => {
    if(e.key === 'Enter' && !e.shiftKey){
      e.preventDefault();
      form.dispatchEvent(new Event('submit', {cancelable:true, bubbles:true}));
    }
  });

  function botReplyLocal(userText){
    const typingLi = document.createElement('li');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'bot typing';
    typingDiv.textContent = 'Bot is typing…';
    typingLi.className = 'meta';
    typingLi.appendChild(typingDiv);
    messagesEl.appendChild(typingLi);
    messagesEl.parentElement.scrollTop = messagesEl.parentElement.scrollHeight;

    setTimeout(()=>{
      typingLi.remove();
      const reply = 'Echo: ' + userText;
      addMessage('bot', reply);
    }, 700 + Math.min(userText.length * 20, 1200));
  }

  // init
  load();
  render();
  connect();
  inputEl.focus();

})();
