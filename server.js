const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve public folder
app.use(express.static("public"));

let users = [];

// Current Time
function getTime() {
    return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

io.on("connection", (socket) => {

    console.log("A user connected");

    // User joins
    socket.on("join", (username) => {

        socket.username = username;

        users.push({
            id: socket.id,
            username
        });

        io.emit("users", users.map(user => user.username));

        io.emit("message", {
            type: "system",
            text: `✅ ${username} joined the chat`
        });

    });

    // Chat message
    socket.on("chatMessage", (msg) => {

        io.emit("message", {
            username: socket.username,
            text: msg,
            time: getTime()
        });

    });

    // Typing
    socket.on("typing", (username) => {

        socket.broadcast.emit("typing", username);

    });

    // Disconnect
    socket.on("disconnect", () => {

        users = users.filter(user => user.id !== socket.id);

        io.emit("users", users.map(user => user.username));

        if(socket.username){

            io.emit("message", {
                type:"system",
                text:`❌ ${socket.username} left the chat`
            });

        }

        console.log("User disconnected");

    });

});

const PORT = 3000;

server.listen(PORT, () => {

    console.log(`Server running on http://localhost:${PORT}`);

});