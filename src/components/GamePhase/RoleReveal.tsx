import React from "react";
import { Room } from "@/types/game";
import { Card } from "@/components/ui/Card";

interface RoleRevealProps {
    room: Room;
    playerId: string;
}

export const RoleReveal: React.FC<RoleRevealProps> = ({ room, playerId }) => {
    const player = room.players.find((p) => p.id === playerId);
    if (!player) return null;

    const isSpecial = player.role === "INFILTRATOR" || player.role === "SPY";
    const word = player.word;

    return (
        <div className="flex flex-col items-center justify-center space-y-8 animate-in zoom-in duration-500">
            <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                Role Reveal
            </h2>

            <Card className="w-full max-w-sm text-center py-12 space-y-4 border-2 border-white/20">
                <div className="text-gray-300 uppercase tracking-widest text-sm">You are a</div>
                <div className={`text-4xl font-black ${isSpecial ? "text-red-400" : "text-blue-400"}`}>
                    {player.role || "UNKNOWN"}
                </div>

                <div className="py-6">
                    <div className="text-gray-400 text-sm mb-2">Secret Word</div>
                    <div className="text-5xl font-bold text-white tracking-wider">
                        {word || "???"}
                    </div>
                    {isSpecial && !word && (
                        <div className="text-red-400 text-sm mt-2 font-bold animate-pulse">
                            You have no word! Bluff your way through.
                        </div>
                    )}
                </div>

                <div className="text-xs text-gray-500">
                    Game starts in <span className="text-white font-bold text-lg">{room.timer}</span>s
                </div>
            </Card>
        </div>
    );
};
