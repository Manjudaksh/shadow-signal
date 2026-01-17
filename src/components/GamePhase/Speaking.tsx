import React, { useEffect } from "react";
import { Room } from "@/types/game";
import { Card } from "@/components/ui/Card";
import { useWebRTC } from "@/hooks/useWebRTC";

interface SpeakingProps {
    room: Room;
    playerId: string;
}

export const Speaking: React.FC<SpeakingProps> = ({ room, playerId }) => {
    const activePlayer = room.players[room.turnIndex];
    const isMe = activePlayer?.id === playerId;
    const myPlayer = room.players.find(p => p.id === playerId);

    // Voice Chat Integration
    const { localStream } = useWebRTC({
        roomId: room.code,
        myId: playerId,
        players: room.players.map(p => p.id),
        isEnabled: true
    });

    // Mute/Unmute based on turn
    useEffect(() => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = isMe;
            });
        }
    }, [localStream, isMe]);

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl backdrop-blur-sm">
                <div className="text-xl font-bold text-gray-300">
                    Round <span className="text-white">{room.roundNumber}</span>
                </div>
                <div className={`text-2xl font-mono font-bold ${room.timer <= 10 ? 'text-red-500 animate-pulse' : 'text-blue-400'}`}>
                    00:{room.timer.toString().padStart(2, '0')}
                </div>
            </div>

            {/* Word Reminder (Private) */}
            <div className="text-center">
                <span className="text-gray-400 text-sm">Your Word: </span>
                <span className="font-bold blur-sm hover:blur-none transition-all cursor-pointer select-none" title="Hover to reveal">
                    {myPlayer?.word || "NO WORD"}
                </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {room.players.map((p, idx) => {
                    const isActive = idx === room.turnIndex;
                    return (
                        <Card
                            key={p.id}
                            className={`relative p-4 flex flex-col items-center justify-center transition-all duration-300 ${isActive
                                ? "border-blue-500 bg-blue-500/10 scale-105 shadow-[0_0_20px_rgba(59,130,246,0.5)]"
                                : "opacity-75 grayscale"
                                } ${!p.isAlive && "opacity-25 bg-red-900/20"}`}
                        >
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center mb-2 font-bold text-xl border border-white/10">
                                {p.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="font-bold truncate w-full text-center">{p.name}</div>
                            {isActive && (
                                <div className="absolute -top-2 -right-2 bg-blue-600 text-xs px-2 py-1 rounded-full animate-bounce flex items-center gap-1">
                                    <span>🎤</span> SPEAKING
                                </div>
                            )}
                            {!p.isAlive && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl text-red-500 font-black rotate-12 uppercase tracking-wider border-2 border-red-500/50">
                                    Eliminated
                                </div>
                            )}
                        </Card>
                    )
                })}
            </div>

            <div className="text-center py-8">
                {isMe ? (
                    <div className="text-2xl font-bold text-yellow-400 animate-pulse">
                        It's your turn! Describe your word. (Voice Active)
                    </div>
                ) : (
                    <div className="text-xl text-gray-300">
                        Listening to <span className="font-bold text-blue-400">{activePlayer?.name}</span>...
                    </div>
                )}
            </div>
        </div>
    );
};
