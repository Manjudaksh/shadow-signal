import React from "react";
import { Room } from "@/types/game";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface ResultProps {
    room: Room;
}

export const Result: React.FC<ResultProps> = ({ room }) => {
    const isGoodWin = room.winner === "CITIZENS" || room.winner === "AGENTS";
    const winnerColor = isGoodWin ? "text-blue-400" : "text-red-400";
    const gradient = isGoodWin
        ? "from-blue-500/20 to-cyan-500/20"
        : "from-red-500/20 to-orange-500/20";

    return (
        <div className="flex flex-col items-center justify-center space-y-8 animate-in zoom-in duration-700">
            <div className={`fixed inset-0 bg-gradient-to-br ${gradient} pointer-events-none`} />

            <h2 className="text-5xl font-black uppercase tracking-widest drop-shadow-2xl text-center relative z-10">
                Game Over
            </h2>

            <Card className="max-w-lg w-full text-center py-12 relative z-10 border-2 border-white/20 bg-black/40 backdrop-blur-xl">
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Winner</div>
                <div className={`text-6xl font-black ${winnerColor} mb-8 animate-bounce`}>
                    {room.winner}
                </div>

                <div className="space-y-4">
                    <h3 className="text-xl font-bold border-b border-white/10 pb-2 mb-4 mx-8">Identities</h3>
                    <div className="grid grid-cols-1 gap-2 text-left px-8 max-h-60 overflow-y-auto custom-scrollbar">
                        {room.players.map(p => (
                            <div key={p.id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                <span className="font-bold">{p.name}</span>
                                <span className={`text-sm px-2 py-1 rounded ${p.role === "INFILTRATOR" || p.role === "SPY"
                                        ? "bg-red-500/20 text-red-300"
                                        : "bg-blue-500/20 text-blue-300"
                                    }`}>
                                    {p.role}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-8 pt-6">
                    <Button
                        onClick={() => window.location.href = '/'} // Simple reload/home for now
                        className="w-full max-w-xs"
                    >
                        Back to Home
                    </Button>
                </div>
            </Card>
        </div>
    );
};
