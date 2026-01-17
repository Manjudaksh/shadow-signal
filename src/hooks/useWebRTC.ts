import { useEffect, useRef, useState } from "react";
import { socket } from "@/lib/socket";

interface WebRTCProps {
    roomId: string; // Not strictly needed if we just trust the socket, but good for validity
    myId: string;
    players: string[]; // List of ALL player IDs in the room
    isEnabled: boolean; // Are we streaming/listening?
}

// Simple signaling data structure
interface SignalData {
    targetId: string;
    senderId: string;
    signal: RTCSessionDescriptionInit | RTCIceCandidate;
    type: "offer" | "answer" | "candidate";
}

export const useWebRTC = ({ myId, players, isEnabled }: WebRTCProps) => {
    const [stream, setStream] = useState<MediaStream | null>(null);
    const peersRef = useRef<{ [key: string]: RTCPeerConnection }>({});
    const localStreamRef = useRef<MediaStream | null>(null);

    // 1. Get User Media
    useEffect(() => {
        if (!isEnabled || !myId) return;

        const initMedia = async () => {
            try {
                const ms = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
                localStreamRef.current = ms;
                setStream(ms);
            } catch (err) {
                console.error("Failed to get user media", err);
            }
        };

        if (!localStreamRef.current) {
            initMedia();
        }

        return () => {
            // Cleanup media on unmount? 
            // Often better to keep it if we just switch phases, but here we might want to kill it.
            // For now, let's NOT kill it immediately to avoid re-permission prompts, 
            // but usually we should track this.
        };
    }, [isEnabled, myId]);

    // 2. Manage Connections
    useEffect(() => {
        if (!stream || !myId) return;

        // cleanup old peers of players who left
        Object.keys(peersRef.current).forEach(peerId => {
            if (!players.includes(peerId)) {
                peersRef.current[peerId].close();
                delete peersRef.current[peerId];
            }
        });

        // Initialize peers for existing players (I am the newcomer)
        // OR: Convention -> Higher ID calls Lower ID? Or just everyone calls everyone?
        // Mesh: If I just joined, I initiate to everyone else.
        // If I am already here, I wait for them.
        // BUT: 'players' list changes dynamically.
        // EASIER STRATEGY: 
        // When I enter component, initiate to everyone who is NOT me.
        // BUT duplication risk.
        // BETTER: Sort IDs. Larger ID calls Smaller ID.
        // This avoids glare.

        players.forEach(targetId => {
            if (targetId === myId) return;
            if (peersRef.current[targetId]) return; // Already connected

            // Only initiate if myId > targetId (Lexicographical check for consistency)
            // Actually socket.id is random. but comparison works.
            const shouldInitiate = myId > targetId;

            const pc = createPeer(targetId, myId, stream, shouldInitiate);
            peersRef.current[targetId] = pc;
        });

    }, [stream, players, myId]);

    // 3. Handle Signals
    useEffect(() => {
        const handleSignal = async (payload: SignalData) => {
            if (payload.targetId !== myId) return;

            const { senderId, signal, type } = payload;
            let pc = peersRef.current[senderId];

            if (!pc) {
                // Received signal from someone we don't have a PC for yet.
                // This happens if they initiated (so they are larger ID? or we just haven't run loop yet)
                if (!stream && localStreamRef.current) {
                    // small race condition: stream might not be in state yet but in ref
                }

                // create receiver peer
                // Pass stream if we have it, else we might need to addTrack later.
                // ideally we wait for stream. 
                if (!localStreamRef.current) return; // Can't handle yet

                pc = createPeer(senderId, myId, localStreamRef.current, false);
                peersRef.current[senderId] = pc;
            }

            try {
                if (type === "candidate") {
                    await pc.addIceCandidate(signal as RTCIceCandidate);
                } else if (type === "offer") {
                    await pc.setRemoteDescription(new RTCSessionDescription(signal as RTCSessionDescriptionInit));
                    const answer = await pc.createAnswer();
                    await pc.setLocalDescription(answer);
                    socket.emit("signal", {
                        targetId: senderId,
                        senderId: myId,
                        type: "answer",
                        signal: answer
                    });
                } else if (type === "answer") {
                    await pc.setRemoteDescription(new RTCSessionDescription(signal as RTCSessionDescriptionInit));
                }
            } catch (e) {
                console.error("WebRTC Signal Error", e);
            }
        };

        socket.on("signal", handleSignal);

        return () => {
            socket.off("signal", handleSignal);
        }
    }, [myId, stream]); // dependency on stream ensures we don't start signaling before we have media

    return { localStream: stream, peers: peersRef.current };
};

function createPeer(targetId: string, myId: string, stream: MediaStream, initiator: boolean): RTCPeerConnection {
    const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });

    stream.getTracks().forEach(track => pc.addTrack(track, stream));

    pc.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit("signal", {
                targetId,
                senderId: myId,
                type: "candidate",
                signal: event.candidate
            });
        }
    };

    pc.ontrack = (event) => {
        // Create audio element
        const audio = document.createElement("audio");
        audio.srcObject = event.streams[0];
        audio.autoplay = true;
        audio.id = `audio-${targetId}`;
        // append to body (hidden) or manage in React
        document.body.appendChild(audio);
        // Cleanup needed?
    };

    // Clean up audio on close
    pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'disconnected' || pc.connectionState === 'closed') {
            const el = document.getElementById(`audio-${targetId}`);
            if (el) el.remove();
        }
    }

    if (initiator) {
        pc.onnegotiationneeded = async () => {
            try {
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                socket.emit("signal", {
                    targetId,
                    senderId: myId,
                    type: "offer",
                    signal: offer
                });
            } catch (err) {
                console.error("Negotiation failed", err);
            }
        };
    }

    return pc;
}
