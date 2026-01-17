"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { socket } from "@/lib/socket";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    socket.connect();

    socket.on("room_update", (room) => {
      router.push(`/room/${room.code}`);
    });

    socket.on("error", (msg) => {
      setError(msg);
    });

    return () => {
      socket.off("room_update");
      socket.off("error");
    };
  }, [router]);

  const createRoom = () => {
    if (!name) return setError("Please enter your name");
    socket.emit("join_room", { name, create: true });
  };

  const joinRoom = () => {
    if (!name) return setError("Please enter your name");
    if (!roomCode) return setError("Please enter a room code");
    socket.emit("join_room", { name, code: roomCode });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 pb-2">
            Shadow Signal
          </h1>
          <p className="text-gray-300">Unmask the spy or blend in.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-black/20 border border-white/10 focus:border-blue-500 outline-none transition-all placeholder:text-gray-500"
              placeholder="Enter your name"
            />
          </div>

          <div className="flex flex-col gap-4">
            <Button onClick={createRoom} className="w-full relative overflow-hidden group">
              <span className="relative z-10">Create New Room</span>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-transparent px-2 text-gray-400">Or join existing</span>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
                className="flex-1 px-4 py-2 rounded-lg bg-black/20 border border-white/10 focus:border-purple-500 outline-none transition-all uppercase placeholder:text-gray-500"
                placeholder="ROOM CODE"
              />
              <Button onClick={joinRoom} variant="secondary">
                Join
              </Button>
            </div>
          </div>
        </div>

        {error && (
          <div className="text-red-400 text-sm text-center bg-red-500/10 py-2 rounded">
            {error}
          </div>
        )}
      </Card>
    </div>
  );
}
