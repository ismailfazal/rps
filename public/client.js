const socket = io();
let playerName, roomName;

function createRoom() {
  playerName = document.getElementById("name").value;
  roomName = document.getElementById("room").value;
  socket.emit("createRoom", { name: playerName, room: roomName });
}

function joinRoom() {
  playerName = document.getElementById("name").value;
  roomName = document.getElementById("room").value;
  socket.emit("joinRoom", { name: playerName, room: roomName });
}

socket.on("roomCreated", () => {
  document.getElementById("setup").style.display = "none";
  document.getElementById("game").style.display = "block";
  document.getElementById("players").innerText = "Waiting for opponent...";
});

socket.on("startGame", (players) => {
  document.getElementById("players").innerText = players.join(" vs ");
  document.getElementById("game").style.display = "block";
});

function makeMove(move) {
  socket.emit("move", { room: roomName, name: playerName, move });
}

socket.on("result", (data) => {
  let msg;
  if (data.result === "draw") msg = "It's a draw!";
  else msg = `${data.result} wins!`;

  document.getElementById("result").innerHTML = `
    ${data.p1} chose ${data.m1} <br>
    ${data.p2} chose ${data.m2} <br><br>
    <strong>${msg}</strong>
  `;
});

socket.on("errorMsg", (msg) => alert(msg));