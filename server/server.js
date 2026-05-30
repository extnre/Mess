const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

io.on("connection", (socket) => {

    console.log("Пользователь подключился:", socket.id);

    socket.on("send_message", (data) => {

        console.log("Новое сообщение:", data);

        io.emit("receive_message", data);
    });

    socket.on("disconnect", () => {
        console.log("Пользователь отключился");
    });

});

app.get("/", (req, res) => {
    res.send("Сервер работает");
});

server.listen(5000, () => {
    console.log("Сервер запущен на порту 5000");
});