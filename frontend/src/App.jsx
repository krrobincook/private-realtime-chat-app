import { useEffect, useRef, useState } from 'react';
import { connectWS } from './ws';

export default function App() {
  const socket = useRef(null);
  const typingTimer = useRef(null);
  const bottomRef = useRef(null);

  /* ---------- GLOBAL STATE ---------- */
  const [step, setStep] = useState('auth'); // auth | chat
  const [userName, setUserName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [password, setPassword] = useState('');
  const [isOwner, setIsOwner] = useState(false);
  const [error, setError] = useState('');

  /* ---------- CHAT STATE ---------- */
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [text, setText] = useState('');
  const [typers, setTypers] = useState([]);

  /* ---------- SOCKET ---------- */
  useEffect(() => {
    socket.current = connectWS();

    socket.current.on('chatMessage', (msg) => {
      setMessages((m) => [...m, msg]);
    });

    socket.current.on('systemMessage', (msg) => {
      setMessages((m) => [
        ...m,
        { system: true, message: msg, ts: Date.now() },
      ]);
    });

    socket.current.on('users', setUsers);

    socket.current.on('typing', (name) => {
      setTypers((t) => (t.includes(name) ? t : [...t, name]));
    });

    socket.current.on('stopTyping', (name) => {
      setTypers((t) => t.filter((n) => n !== name));
    });

    socket.current.on('roomCreated', () => {
      setIsOwner(true);
      setStep('chat');
    });

    socket.current.on('roomDeleted', () => {
      alert('Room deleted');
      resetAll();
    });

    socket.current.on('errorMessage', setError);

    return () => socket.current.disconnect();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /* ---------- HELPERS ---------- */
  const formatTime = (ts) => {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2, '0')}:${d
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
  };

  const validate = () => {
    if (!userName.trim()) {
      setError('Name is required');
      return false;
    }
    if (!roomId.trim() || !password.trim()) {
      setError('Room name and password required');
      return false;
    }
    setError('');
    return true;
  };

  const resetAll = () => {
    setStep('auth');
    setRoomId('');
    setPassword('');
    setMessages([]);
    setUsers([]);
    setTypers([]);
    setIsOwner(false);
  };

  /* ---------- ACTIONS ---------- */
  const createRoom = () => {
    if (!validate()) return;
    socket.current.emit('createRoom', {
      roomId,
      password,
      userName,
    });
  };

  const joinRoom = () => {
    if (!validate()) return;
    socket.current.emit('joinRoom', {
      roomId,
      password,
      userName,
    });
    setStep('chat');
  };

  const sendMessage = () => {
    if (!text.trim()) return;

    socket.current.emit('chatMessage', {
      roomId,
      message: text,
      userName,
    });

    socket.current.emit('stopTyping', {
      roomId,
      userName,
    });

    setText('');
  };

  const handleTyping = (value) => {
    setText(value);

    socket.current.emit('typing', {
      roomId,
      userName,
    });

    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socket.current.emit('stopTyping', {
        roomId,
        userName,
      });
    }, 800);
  };

  /* ---------- UI ---------- */
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-100 to-emerald-300 flex items-center justify-center p-4 font-sans">

      {/* ---------- AUTH ---------- */}
      {step === 'auth' && (
        <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md space-y-4">
          <h1 className="text-xl font-bold text-center">
            🔐 Private Chat Rooms
          </h1>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <input
            placeholder="Your name *"
            className="input"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />

          <input
            placeholder="Room name *"
            className="input"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />

          <input
            placeholder="Room password *"
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="flex gap-2">
            <button onClick={createRoom} className="btn-primary">
              Create Room
            </button>
            <button onClick={joinRoom} className="btn-secondary">
              Join Room
            </button>
          </div>
        </div>
      )}

      {/* ---------- CHAT ---------- */}
      {step === 'chat' && (
        <div className="w-full max-w-5xl h-[90vh] bg-white rounded-3xl shadow-2xl flex overflow-hidden">

          {/* USERS */}
          <aside className="w-64 bg-gray-50 border-r p-4">
            <h2 className="font-semibold mb-2">Users</h2>
            {users.map((u) => (
              <div key={u} className="text-sm">• {u}</div>
            ))}

            {isOwner && (
              <button
                className="mt-4 text-red-500 text-sm"
                onClick={() =>
                  socket.current.emit('deleteRoom', { roomId })
                }
              >
                Delete Room
              </button>
            )}
          </aside>

          {/* CHAT */}
          <div className="flex-1 flex flex-col">

            {/* HEADER */}
            <header className="p-4 border-b">
              <h2 className="font-semibold">Room: {roomId}</h2>
              {typers.length > 0 && (
                <p className="text-xs text-gray-500">
                  {typers.join(', ')} typing…
                </p>
              )}
            </header>

            {/* MESSAGES */}
            <div className="flex-1 p-4 bg-gray-100 overflow-y-auto space-y-3">
              {messages.map((m, i) =>
                m.system ? (
                  <div
                    key={i}
                    className="text-center text-xs text-gray-500"
                  >
                    {m.message}
                  </div>
                ) : (
                  <div
                    key={i}
                    className={`max-w-[70%] px-4 py-2 rounded-xl shadow text-sm ${
                      m.userName === userName
                        ? 'ml-auto bg-emerald-500 text-white'
                        : 'bg-white'
                    }`}
                  >
                    <div className="flex justify-between text-[11px] opacity-70 mb-1">
                      <span>{m.userName}</span>
                      <span>{formatTime(m.ts)}</span>
                    </div>
                    {m.message}
                  </div>
                )
              )}
              <div ref={bottomRef} />
            </div>

            {/* INPUT */}
            <div className="p-4 border-t flex gap-2">
              <input
                value={text}
                onChange={(e) => handleTyping(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message…"
                className="flex-1 input"
              />
              <button onClick={sendMessage} className="btn-primary">
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- STYLES ---------- */}
      <style>{`
        .input {
          width: 100%;
          padding: 0.75rem;
          border-radius: 0.75rem;
          border: 1px solid #d1d5db;
          outline: none;
        }
        .btn-primary {
          background: #10b981;
          color: white;
          padding: 0.75rem;
          border-radius: 0.75rem;
          flex: 1;
        }
        .btn-secondary {
          background: #e5e7eb;
          padding: 0.75rem;
          border-radius: 0.75rem;
          flex: 1;
        }
      `}</style>
    </div>
  );
}
