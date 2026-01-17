"use client";

import { io, Socket } from "socket.io-client";
import { ServerToClientEvents, ClientToServerEvents } from "@/types/game";

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({
    autoConnect: false,
});
