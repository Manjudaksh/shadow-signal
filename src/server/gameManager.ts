import { Room, Player, GameMode, GamePhase } from "../types/game";
import wordsData from "./words.json";

export class GameManager {
    private rooms: Map<string, Room> = new Map();

    getAllRooms(): Room[] {
        return Array.from(this.rooms.values());
    }

    createRoom(hostName: string, hostId: string): Room {
        const code = Math.random().toString(36).substring(2, 8).toUpperCase();
        const newRoom: Room = {
            code,
            players: [
                {
                    id: hostId,
                    name: hostName,
                    isHost: true,
                    isAlive: true,
                    votes: 0,
                },
            ],
            mode: "INFILTRATOR",
            phase: "LOBBY",
            turnIndex: 0,
            timer: 0,
            roundNumber: 1,
            words: { common: "" },
        };
        this.rooms.set(code, newRoom);
        return newRoom;
    }

    joinRoom(code: string, playerName: string, playerId: string): Room | null {
        const room = this.rooms.get(code);
        if (!room) return null;
        if (room.phase !== "LOBBY") return null; // Can't join if started

        if (room.players.some((p) => p.name === playerName)) {
            // Handle name collision by appending random
            playerName += Math.floor(Math.random() * 100);
        }

        room.players.push({
            id: playerId,
            name: playerName,
            isHost: false,
            isAlive: true,
            votes: 0,
        });
        return room;
    }

    getPlayerRoom(playerId: string): Room | undefined {
        for (const room of this.rooms.values()) {
            if (room.players.some((p) => p.id === playerId)) return room;
        }
        return undefined;
    }

    removePlayer(playerId: string): Room | null {
        const room = this.getPlayerRoom(playerId);
        if (room) {
            room.players = room.players.filter((p) => p.id !== playerId);
            if (room.players.length === 0) {
                this.rooms.delete(room.code);
                return null; // Room deleted
            }
            // If host left, assign new host
            if (!room.players.some(p => p.isHost)) {
                room.players[0].isHost = true;
            }
            return room;
        }
        return null;
    }

    startGame(code: string, mode: GameMode): Room | null {
        const room = this.rooms.get(code);
        if (!room) return null;
        if (room.players.length < 3) return null; // Need at least 3 players

        room.mode = mode;
        room.phase = "ROLE_REVEAL";
        room.roundNumber = 0;

        // Assign Roles & Words
        this.assignRolesAndWords(room);

        // Start Phase Timer (Role Reveal - 10s)
        room.timer = 10;
        return room;
    }

    private assignRolesAndWords(room: Room) {
        const players = room.players;
        const count = players.length;

        // Reset players
        players.forEach(p => {
            p.isAlive = true;
            p.votes = 0;
            p.votedFor = undefined;
        });

        // Pick random category and word
        const domain = wordsData.domains[Math.floor(Math.random() * wordsData.domains.length)];
        const wordObj = domain.words[Math.floor(Math.random() * domain.words.length)];

        const commonWord = wordObj.word;
        const specialWord = wordObj.similar[Math.floor(Math.random() * wordObj.similar.length)];

        room.words = { common: commonWord, special: specialWord };

        // Select Special Player
        const specialIdx = Math.floor(Math.random() * count);

        players.forEach((p, idx) => {
            if (idx === specialIdx) {
                if (room.mode === "INFILTRATOR") {
                    p.role = "INFILTRATOR";
                    p.word = ""; // Infiltrator gets nothing
                } else {
                    p.role = "SPY";
                    p.word = specialWord;
                }
            } else {
                p.role = room.mode === "INFILTRATOR" ? "CITIZEN" : "AGENT";
                p.word = commonWord;
            }
        });

        // Randomize turn order? For now keep join order or maybe shuffle
        // room.players = room.players.sort(() => Math.random() - 0.5); 
    }

    nextPhase(room: Room) {
        if (room.phase === "ROLE_REVEAL") {
            room.phase = "SPEAKING";
            room.turnIndex = 0;
            room.timer = 30; // 30s per player
        } else if (room.phase === "SPEAKING") {
            // Check if all players spoke
            if (room.turnIndex < room.players.filter(p => p.isAlive).length - 1) {
                room.turnIndex++;
                room.timer = 30;
            } else {
                room.phase = "VOTING";
                room.timer = 60; // 60s to vote
            }
        } else if (room.phase === "VOTING") {
            this.processVotes(room);
        } else if (room.phase === "RESULT") {
            // Maybe restart or back to lobby
            room.phase = "LOBBY";
            room.timer = 0;
        }
    }

    processVotes(room: Room) {
        // Count votes
        const voteCounts: { [key: string]: number } = {};
        room.players.forEach(p => {
            if (p.votedFor) {
                voteCounts[p.votedFor] = (voteCounts[p.votedFor] || 0) + 1;
            }
        });

        // Find max votes
        let maxVotes = 0;
        let eliminatedId: string | null = null;

        Object.entries(voteCounts).forEach(([id, count]) => {
            if (count > maxVotes) {
                maxVotes = count;
                eliminatedId = id;
            } else if (count === maxVotes) {
                eliminatedId = null; // Tie
            }
        });

        // Eliminate
        if (eliminatedId) {
            const elimPlayer = room.players.find(p => p.id === eliminatedId);
            if (elimPlayer) {
                elimPlayer.isAlive = false;
            }
        }

        // Check win condition
        const alivePlayers = room.players.filter(p => p.isAlive);
        const specialRole = room.mode === "INFILTRATOR" ? "INFILTRATOR" : "SPY";
        const specialAlive = alivePlayers.find(p => p.role === specialRole);

        if (!specialAlive) {
            // Special died -> Good guys win
            room.winner = room.mode === "INFILTRATOR" ? "CITIZENS" : "AGENTS";
            room.phase = "RESULT";
        } else if (alivePlayers.length <= 2) {
            // 1v1 with special -> Special wins
            room.winner = specialRole;
            room.phase = "RESULT";
        } else {
            // Continue game? In typical spyfall it's one round.
            // But requirement says "survive until final round". This implies multiple eliminations?
            // "Player with the most votes is removed... If special role still alive -> ?"
            // Usually these games are 1 round. But if >2 players and 1 eliminated, game continues?
            // "If only two players remain... Special role wins". 
            // So yes, continues.
            room.phase = "SPEAKING"; // Round 2?
            room.roundNumber++;
            room.turnIndex = 0;
            room.timer = 30;

            // Clear votes
            room.players.forEach(p => {
                p.votedFor = undefined;
                p.votes = 0;
            });
        }
    }

    handleVote(code: string, voterId: string, targetId: string): Room | null {
        const room = this.rooms.get(code);
        if (!room || room.phase !== "VOTING") return null;

        const voter = room.players.find(p => p.id === voterId);
        if (!voter || !voter.isAlive) return room;

        const target = room.players.find(p => p.id === targetId);
        if (!target || !target.isAlive) return room;

        voter.votedFor = targetId;

        // Check if all alive players voted
        const aliveCount = room.players.filter(p => p.isAlive).length;
        const voteCount = room.players.filter(p => p.isAlive && p.votedFor).length;

        if (voteCount === aliveCount) {
            // All voted, process immediately or wait for timer?
            // Often good to wait a beat or just proceed.
            // Let's rely on timer or maybe trigger "Voting complete"
            // For now, let's just create a handy "check if everyone voted" method 
            // but GameManager usually is tick based or event based. 
            // We can return the room and let the caller/timer decide.
        }
        return room;
    }
}

export const gameManager = new GameManager(); // Single instance
