"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { socket } from "@/lib/socket";
import { Room } from "@/types/game";
import { Lobby } from "@/components/GamePhase/Lobby";
import { RoleReveal } from "@/components/GamePhase/RoleReveal";
import { Speaking } from "@/components/GamePhase/Speaking";
import { Voting } from "@/components/GamePhase/Voting";
import { Result } from "@/components/GamePhase/Result";

export default function RoomPage() {
    const { code } = useParams();
    const router = useRouter();
    const [room, setRoom] = useState<Room | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!socket.connected) {
            // If refreshed, we might lose socket connection. 
            // In a real app we'd try to reconnect with session or redirect.
            // For now, redirect to home if no socket ID (simple check)
            router.push("/");
            return;
        }

        socket.on("room_update", (updatedRoom) => {
            setRoom(updatedRoom);
        });

        socket.on("timer_update", (time) => {
            setRoom((prev) => prev ? { ...prev, timer: time } : null);
        });

        socket.on("error", (msg) => setError(msg));

        // Request state immediately in case we missed the join event
        socket.emit("sync_state");

        return () => {
            socket.off("room_update");
            socket.off("timer_update");
            socket.off("error");
        };
    }, [router]);

    if (!room) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">
                Loading Room...
            </div>
        );
    }

    const renderPhase = () => {
        switch (room.phase) {
            case "LOBBY":
                return <Lobby room={room} playerId={socket.id || ""} />;
            case "ROLE_REVEAL":
                return <RoleReveal room={room} playerId={socket.id || ""} />;
            case "SPEAKING":
                return <Speaking room={room} playerId={socket.id || ""} />;
            case "VOTING":
                return <Voting room={room} playerId={socket.id || ""} />;
            case "RESULT":
                return <Result room={room} />;
            default:
                return <div>Unknown Phase</div>;
        }
    };

    return (
        <div className="min-h-screen p-4 flex flex-col pt-12 md:pt-24 items-center gap-8">
            {error && (
                <div className="fixed top-4 bg-red-500 text-white px-4 py-2 rounded z-50">
                    {error}
                </div>
            )}
            {renderPhase()}
        </div>
    );
}
