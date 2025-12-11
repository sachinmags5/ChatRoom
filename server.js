// import { socket } from 'socket.io';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';

const app = express();

const server = http.createServer(app);

// Initialize Socket.IO and attach it to the HTTP server
const io = new Server(server);

// Serve static files from the 'public' directory
app.use(express.static('public'));

const users = new Set();

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);
    
    //handle users that will join chat
    socket.on('join', (userName) => {
        users.add(userName);
        socket.userName = userName;
        // Notify all clients about the updated user list
        io.emit('userJoined', userName);

        //send updated user list to all clients
        io.emit('userList', Array.from(users));
        console.log(`${userName} joined the chat.`);
    });

    //handle incoming chat messages
    socket.on('chatMessage', (message) => {
        console.log('Message received:', message);
        // Broadcast the message to all connected clients
        io.emit('chatMessage', message);
    });

    // Handle user disconnection
    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);
        // Here you would typically remove the user from the users set

        //users.delete(socket.id);
        users.forEach((user) => {
            if(user === socket.userName){
                users.delete(user);
                io.emit('userLeft', user);
                io.emit('userList', Array.from(users));
            }
        });
        
        
        // Optionally, you could also emit a 'userLeft' event
        // and notify other clients, but for simplicity, we are not tracking usernames by socket ID.

    });

});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

