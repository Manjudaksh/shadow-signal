export type PlayerRole = "CITIZEN" | "INFILTRATOR" | "AGENT" | "SPY";

export interface Player {
    id: string; // Socket ID
    name: string;
    isHost: boolean;
    role?: PlayerRole;
    word?: string; // The secret word
    isAlive: boolean; // For elimination
    votes: number; // For voting phase: number of votes received
    votedFor?: string; // ID of player this player voted for
}

export type GameMode = "INFILTRATOR" | "SPY";

export type GamePhase = "LOBBY" | "ROLE_REVEAL" | "SPEAKING" | "VOTING" | "RESULT";

export interface Room {
    code: string;
    players: Player[];
    mode: GameMode;
    phase: GamePhase;
    turnIndex: number; // For speaking phase
    timer: number; // Seconds remaining in phase
    roundNumber: number;
    winner?: "CITIZENS" | "INFILTRATOR" | "AGENTS" | "SPY";
    words: {
        common: string;
        special?: string; // For Spy
    };
}

export interface ServerToClientEvents {
    room_update: (room: Room) => void;
    error: (message: string) => void;
    timer_update: (time: number) => void;
    game_over: (result: { winner: string; reason: string }) => void;
    signal: (payload: { targetId: string; signal: any; senderId: string; type: "offer" | "answer" | "candidate" }) => void;
}

export interface ClientToServerEvents {
    join_room: (data: { code?: string; name: string; create?: boolean }) => void;
    start_game: (mode: GameMode) => void;
    submit_vote: (targetId: string) => void;
    end_turn: () => void; // For skipping remaining speaking time
    play_again: () => void;
    signal: (payload: { targetId: string; signal: any; senderId: string; type: "offer" | "answer" | "candidate" }) => void;
    sync_state: () => void;
}
