import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import http from 'http';
import morgan from 'morgan';
import { Server } from 'socket.io';
import errorMiddleware from './middlewares/errorMiddleware.js';
import userRouter from './router/userRouter.js';
import { getUserById, getUsers, userJoin, userLeave } from './utils/user.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Store room data (canvas state and chat history)
const roomData = {};

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

app.use('/api/user', userRouter);

io.on("connection", (socket) => {
    let userRoom;

    socket.on("user-joined", (data) => {
        const { roomId, userId, userName, host, presenter } = data;
        const user = userJoin(socket.id, userName, roomId, host, presenter);
        userRoom = user.room;

        socket.join(userRoom);
        console.log(`User ${userName} (${socket.id}) joined room ${userRoom}`);
        
        // Initialize room data if it doesn't exist
        if (!roomData[userRoom]) {
            roomData[userRoom] = { canvasHistory: [], chatHistory: [] };
        }

        const welcomeMessage = { message: "Welcome to ChatRoom", name: "System", timestamp: Date.now() };
        roomData[userRoom].chatHistory.push(welcomeMessage);
        socket.emit("messageResponse", welcomeMessage);
        
        const joinMessage = { message: `${user.username} has joined`, name: "System", timestamp: Date.now() };
        roomData[userRoom].chatHistory.push(joinMessage);
        socket.broadcast.to(userRoom).emit("messageResponse", joinMessage);

        // Send existing canvas history to the joining user
        console.log(`Room ${userRoom} canvas history length:`, roomData[userRoom].canvasHistory.length);
        if (roomData[userRoom].canvasHistory.length > 0) {
            // Sanitize any circle elements (created before shape-detection changes)
            const sanitize = roomData[userRoom].canvasHistory.map((el) => {
                if (el.element === 'circle' && el.center && el.radius) {
                    // Convert circle to a pencil path approximation
                    const segments = 32;
                    const path = [];
                    for (let i = 0; i <= segments; i++) {
                        const angle = (i / segments) * Math.PI * 2;
                        const x = el.center[0] + el.radius * Math.cos(angle);
                        const y = el.center[1] + el.radius * Math.sin(angle);
                        path.push([x, y]);
                    }
                    return { id: el.id || (Math.random().toString(36).slice(2) + Date.now()), element: 'pencil', path, offsetX: path[0][0], offsetY: path[0][1], stroke: el.stroke };
                }
                return el;
            });
            socket.emit("loadCanvas", sanitize);
        }

        // Send existing chat history to the joining user
        console.log(`Room ${userRoom} chat history length:`, roomData[userRoom].chatHistory.length);
        if (roomData[userRoom].chatHistory.length > 0) {
            socket.emit("loadChat", roomData[userRoom].chatHistory);
        }

        const roomUsers = getUsers(userRoom);
        console.log(`Broadcasting ${roomUsers.length} users to room ${userRoom}`);
        io.to(userRoom).emit("users", roomUsers);
    });

    socket.on("drawing", (data) => {
        // If data is an array of elements, replace history (load or clear)
        // Otherwise it's a single element — append if not duplicate
        if (roomData[userRoom]) {
            if (Array.isArray(data)) {
                // Data is the full elements array, store it as the new state
                roomData[userRoom].canvasHistory = data;
            } else {
                // Individual drawing command - append only if not duplicate
                if (!data.id) {
                    data.id = Math.random().toString(36).slice(2) + Date.now();
                }
                if (!roomData[userRoom].canvasHistory.some((el) => el.id && el.id === data.id)) {
                    roomData[userRoom].canvasHistory.push(data);
                }
            }
        }
        // Broadcast the elements array to all other users in the room
        socket.broadcast.to(userRoom).emit("canvasImage", data);
    });

    // Handle undo action
    socket.on("undo", () => {
        if (roomData[userRoom] && roomData[userRoom].canvasHistory.length > 0) {
            roomData[userRoom].canvasHistory.pop();
            // Broadcast the updated canvas state to all users including sender
            io.to(userRoom).emit("updateCanvas", roomData[userRoom].canvasHistory);
        }
    });

    // Handle redo action
    socket.on("redo", (element) => {
        if (roomData[userRoom] && element) {
            roomData[userRoom].canvasHistory.push(element);
            // Broadcast the updated canvas state to all users including sender
            io.to(userRoom).emit("updateCanvas", roomData[userRoom].canvasHistory);
        }
    });

    socket.on("message", (data) => {
        const { message } = data;
        const user = getUserById(socket.id);
        if (user) {
            const messageData = { message, name: user.username };
            // Store message in room history
            if (roomData[userRoom]) {
                roomData[userRoom].chatHistory.push(messageData);
            }
            socket.broadcast.to(userRoom).emit("messageResponse", messageData);
        }
    });

    socket.on("disconnect", () => {
        const userLeaves = userLeave(socket.id);
        const roomUsers = getUsers(userRoom);

        if (userLeaves) {
            const leaveMessage = { message: `${userLeaves.username} left the chat`, name: "System", timestamp: Date.now() };
            if (roomData[userRoom]) {
                roomData[userRoom].chatHistory.push(leaveMessage);
            }
            io.to(userRoom).emit("messageResponse", leaveMessage);
            io.to(userRoom).emit("users", roomUsers);
            
            // Keep room data persistent even after all users leave
            // so that rejoining users see the same canvas/chat history
        }
    });
});

app.use('/ping', (req, res) => {
    res.send('/pong');
});

app.all('*', (req, res) => {
    res.status(404).send('OOPS!! 404 page not found');
});

app.use(errorMiddleware);

export default server;