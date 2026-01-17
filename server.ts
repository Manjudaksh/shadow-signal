
import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";
import { gameManager } from "./src/server/gameManager";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;
// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
    const httpServer = createServer(handler);

    const io = new Server(httpServer);

    io.on("connection", (socket) => {
        console.log("Client connected", socket.id);

        socket.on("join_room", ({ code, name, create }) => {
            let room;
            if (create) {
                room = gameManager.createRoom(name, socket.id);
                socket.join(room.code);
            } else {
                if (!code) {
                    socket.emit("error", "Room code required");
                    return;
                }
                room = gameManager.joinRoom(code.toUpperCase(), name, socket.id);
                if (room) socket.join(room.code);
            }

            if (room) {
                io.to(room.code).emit("room_update", room);
            } else {
                socket.emit("error", "Could not join room (Started or Full)");
            }
        });

        socket.on("start_game", (mode) => {
            const room = gameManager.getPlayerRoom(socket.id);
            if (room && room.players[0].id === socket.id) {
                gameManager.startGame(room.code, mode);
                io.to(room.code).emit("room_update", room);
            }
        });

        socket.on("submit_vote", (targetId) => {
            const room = gameManager.getPlayerRoom(socket.id);
            if (room) {
                gameManager.handleVote(room.code, socket.id, targetId);
                io.to(room.code).emit("room_update", room);
            }
        });

        socket.on("sync_state", () => {
            const room = gameManager.getPlayerRoom(socket.id);
            if (room) {
                socket.emit("room_update", room);
            }
        });

        socket.on("signal", (payload: { targetId: string; signal: any; senderId: string }) => {
            io.to(payload.targetId).emit("signal", payload);
        });

        socket.on("disconnect", () => {
            console.log("Client disconnected", socket.id);
            const room = gameManager.removePlayer(socket.id);
            if (room) {
                io.to(room.code).emit("room_update", room);
            }
        });
    });

    setInterval(() => {
        const rooms = gameManager.getAllRooms();
        rooms.forEach((room) => {
            if (room.timer > 0) {
                room.timer--;
                io.to(room.code).emit("timer_update", room.timer);

                if (room.timer === 0) {
                    gameManager.nextPhase(room);
                    io.to(room.code).emit("room_update", room);
                }
            }
        });
    }, 1000);

    httpServer.listen(port, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
        console.log(`> Custom server running with Socket.io`);
    });
});
