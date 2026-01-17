import React, { useState } from "react";
import { Room } from "@/types/game";
import { Card } from "@/components/ui/Card";
import { socket } from "@/lib/socket";

interface VotingProps {
    room: Room;
    playerId: string;
}

export const Voting: React.FC<VotingProps> = ({ room, playerId }) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const myPlayer = room.players.find((p) => p.id === playerId);

    const hasVoted = !!myPlayer?.votedFor;

    const handleVote = (targetId: string) => {
        if (hasVoted || !myPlayer?.isAlive) return;
        setSelectedId(targetId);
        socket.emit("submit_vote", targetId);
    };

    return (
        <div className="max-w-4xl mx-auto w-full space-y-8 animate-in bg-red-900/10 p-8 rounded-3xl border border-red-500/20">
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-red-400 uppercase tracking-widest">
                    Voting Phase
                </h2>
                <p className="text-gray-300">
                    Who is the imposter? Vote to eliminate.
                </p>
                <div className="text-2xl font-mono text-center pt-4">
                    Time remaining: <span className="text-red-500">{room.timer}s</span>
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {room.players.map((p) => {
                    if (!p.isAlive) return null; // Don't allow voting for dead? Usually true.

                    const isMe = p.id === playerId;
                    const isSelected = selectedId === p.id || myPlayer?.votedFor === p.id;

                    return (
                        <button
                            key={p.id}
                            disabled={hasVoted || isMe || !myPlayer?.isAlive}
                            onClick={() => handleVote(p.id)}
                            className={`group relative p-6 rounded-xl border-2 transition-all duration-300 ${isSelected
                                    ? "bg-red-600/20 border-red-500 scale-105"
                                    : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-red-400/50"
                                } ${isMe ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                        >
                            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center mb-4 font-bold text-2xl border border-white/10 group-hover:scale-110 transition-transform">
                                {p.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="font-bold text-lg">{p.name}</div>
                            {isSelected && (
                                <div className="absolute inset-x-0 -bottom-3 flex justify-center">
                                    <span className="bg-red-600 text-xs px-2 py-1 rounded shadow-lg font-bold">VOTED</span>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            {hasVoted && (
                <div className="text-center text-gray-400 animate-pulse pt-4">
                    Waiting for other players...
                </div>
            )}

            {!myPlayer?.isAlive && (
                <div className="text-center text-red-500 font-bold bg-black/40 p-4 rounded-xl">
                    You are eliminated and cannot vote.
                </div>
            )}
        </div>
    );
};
