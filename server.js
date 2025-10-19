const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let rooms = {};

io.on("connection", (socket) => {
  socket.on("createRoom", (data) => {
    rooms[data.room] = { players: [data.name], moves: {} };
    socket.join(data.room);
    socket.emit("roomCreated", data.room);
  });

  socket.on("joinRoom", (data) => {
    let room = rooms[data.room];
    if (room && room.players.length === 1) {
      room.players.push(data.name);
      socket.join(data.room);
      io.to(data.room).emit("startGame", room.players);
    } else {
      socket.emit("errorMsg", "Room full or invalid");
    }
  });

  socket.on("move", (data) => {
    const room = rooms[data.room];
    if (!room) return;
    room.moves[data.name] = data.move;

    if (Object.keys(room.moves).length === 2) {
      const [p1, p2] = room.players;
      const [m1, m2] = [room.moves[p1], room.moves[p2]];
      let result;

      if (m1 === m2) result = "draw";
      else if (
        (m1 === "rock" && m2 === "scissors") ||
        (m1 === "paper" && m2 === "rock") ||
        (m1 === "scissors" && m2 === "paper")
      )
        result = p1;
      else result = p2;

      io.to(data.room).emit("result", { p1, m1, p2, m2, result });
      room.moves = {};
    }
  });
});

server.listen(process.env.PORT || 3000, () => {
  console.log("Server running on port 3000");
});