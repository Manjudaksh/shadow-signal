import React from "react";
import { Room } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { socket } from "@/lib/socket";

interface LobbyProps {
    room: Room;
    playerId: string;
}

export const Lobby: React.FC<LobbyProps> = ({ room, playerId }) => {
    const isHost = room.players.find((p) => p.id === playerId)?.isHost;

    return (
        <div className="space-y-6 max-w-2xl mx-auto w-full">
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-blue-400">Room Code</h2>
                <div className="text-6xl font-mono tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                    {room.code}
                </div>
            </div>

            <Card>
                <h3 className="text-xl font-bold mb-4 border-b border-white/10 pb-2">
                    Players ({room.players.length})
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    {room.players.map((p) => (
                        <div
                            key={p.id}
                            className="flex items-center gap-2 bg-white/5 p-3 rounded-lg"
                        >
                            <div
                                className={`w-3 h-3 rounded-full ${p.isHost ? "bg-yellow-400" : "bg-green-400"
                                    }`}
                            />
                            <span className="font-medium">{p.name} {p.id === playerId && "(You)"}</span>
                            {p.isHost && <span className="text-xs text-yellow-400 ml-auto">HOST</span>}
                        </div>
                    ))}
                </div>
            </Card>

            {isHost ? (
                <Card className="space-y-4">
                    <h3 className="text-xl font-bold">Game Mode</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Button
                            variant={room.mode === "INFILTRATOR" ? "primary" : "secondary"}
                            onClick={() => { /* Mode selection logic if I added it to update room before start */ }}
                            className="opacity-100" // Always selected for now as we pass mode on start
                        >
                            <div className="text-left">
                                <div className="font-bold">Infiltrator</div>
                                <div className="text-xs opacity-75">Find the one without the word</div>
                            </div>
                        </Button>
                        <Button
                            variant={room.mode === "SPY" ? "primary" : "secondary"}
                            onClick={() => { /* Same here */ }}
                        >
                            <div className="text-left">
                                <div className="font-bold">Spy Mode</div>
                                <div className="text-xs opacity-75">Find the one with a different word</div>
                            </div>
                        </Button>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                        <Button
                            className="w-full text-lg py-4"
                            onClick={() => socket.emit("start_game", "INFILTRATOR")} // Defaulting to Infiltrator for button 1, ideally use state
                        >
                            Start Infiltrator Mode
                        </Button>
                        <div className="h-2" />
                        <Button
                            className="w-full text-lg py-4"
                            variant="secondary"
                            onClick={() => socket.emit("start_game", "SPY")}
                        >
                            Start Spy Mode
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="text-center text-gray-400 animate-pulse">
                    Waiting for host to start...
                </div>
            )}
        </div>
    );
};
