import express from 'express';
import { Socket } from 'node:dgram';
import { createServer } from 'node:http';
import { Server } from 'socket.io'

const app = express();
const server = createServer(app);

const io = new Server(server, {
    cors: {
        origin: '*',
    },
});

app.use(express.json());

const rooms = {};

//-----------------SOCKET---------------
io.on('connection', (socket) => {
    console.log('🟢 Connected:', socket.id);

    //----------- CREATE ROOM ---------------
    socket.on('createRoom', ({ roomId, password, userName}) => {
        if(rooms[roomId]) {
            socket.emit('errorMessage', 'Room already exists');
            return;
        }

        rooms[roomId] = {
            password,
            owner: socket.id,
            users: new Map(), // socketId -> userName
        };

        rooms[roomId].users.set(socket.id, userName);
        socket.join(roomId);

        socket.emit('roomCreated', { roomId });
        console.log(`🏠 Room created: ${roomId}`);
    });

    //----------------------- JOIN ROOM ---------------------
    socket.on('joinRoom', ({ roomId, password, userName}) => {
        const room = rooms[roomId];

        if(!room){
            socket.emit('eroorMessage', 'Room does not exists');
            return;
        }

        if(room.password != password) {
            socket.emit('errorMessage', 'Incorrect password')
            return;
        }

        room.users.set(socket.id, userName);
        socket.join(roomId);

       socket.to(roomId).emit('systemMessage', `${userName} joined the room`);
       io.to(roomId).emit(
        'users',
        Array.from(room.users.values())
       );
    });

    //----------------- CHAT MESSAGE -----------------
    socket.on('chatMessage', ({ roomId, message, userName }) => {
    const payload = {
      userName,
      message,
      ts: Date.now(), // timestamp from server
    };

    socket.to(roomId).emit('chatMessage', payload);
    socket.emit('chatMessage', payload); // echo back to sender
  });

   /* ---------- TYPING (FIXED) ---------- */
  socket.on('typing', ({ roomId, userName }) => {
    socket.to(roomId).emit('typing', userName);
  });

  socket.on('stopTyping', ({ roomId, userName }) => {
    socket.to(roomId).emit('stopTyping', userName);
  });

    //--------------- DELETE ROOM (OWNER ONLY) ----------------------
    socket.on('deleteRoom', ({ roomId }) => {
        const room = rooms[roomId];

        if(!room) return;

        if(room.owner !== socket.id) {
            socket.emit('errorMessage', 'Only owner can delete room');
            return;
        }

        io.to(roomId).emit('roomDeleted');
        io.socketsLeave(roomId);

        delete rooms[roomId];
        console.log(`❌ Room deleted: ${roomId}`);
    });

    //-----------------DISCONNECT---------------------

    socket.on('disconnect', () => {
        for(const roomId in rooms) {
            const room = rooms[roomId];

            if(room.users.has(socket.id)) {
                const name = room.users.get(socket.id);
                room.users.delete(socket.id);

                socket.to(roomId).emit('systemMessage', `${name} left`);

                // if owner left -> delete room
                if(room.owner === socket.id) {
                    io.to(roomId).emit('roomDeleted');
                    io.socketsLeave(roomId);
                    delete room[roomId];
                }
            }
        }
        console.log('🔴 Disconnected:', socket.id);
    });
});

// --------------------- SERVER ---------------------
const PORT = process.env.PORT || 4600
server.listen(PORT, () => {
    console.log('✅ Server running on port 4600');
});






























// import {Server} from "socket.io";
// import express from 'express'
// import {createServer} from 'node:http'
// const app = express()
// const server = createServer(app)

// const io = new Server(server, {
//     cors: {
//         origin: '*',
//     },
// });

// app.use(express.json())

// const rooms = {}

// const ROOM = 'group'
// io.on('connection',(socket) => {          // server listen using 'on' method
//     console.log('A user connected', socket.id)
//     // event listening
//     socket.on('joinRoom', async(userName) => {
//         console.log(`${userName} is joining the group`)
//         await socket.join(ROOM) // 'join' return promise
        
//         // broadcast
//         socket.to(ROOM).emit('roomNotice', userName)
//     })
    
//     socket.on('chatMessage', (msg) => {
//         //broadcast
//         socket.to(ROOM).emit('chatMessage', msg)
//     })

//     socket.on('typing', (userName) => {
//         //broadcast
//         socket.to(ROOM).emit('typing', userName)
//     })

//     socket.on('stopTyping', (userName) => {
//         //broadcast
//         socket.to(ROOM).emit('stopTyping', userName)
//     })
// })

// app.get('/', (req, res) => {
//     res.send('<h1>Hello world</>')
// })

// server.listen(4600, () => {
//     console.log('server running at port number 3000')
// })