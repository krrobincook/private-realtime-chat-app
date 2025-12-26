import { io } from 'socket.io-client';

export const connectWS = () => {
  return io('https://private-realtime-chat-app.onrender.com', {
    transports: ['websocket'],
  });
};
