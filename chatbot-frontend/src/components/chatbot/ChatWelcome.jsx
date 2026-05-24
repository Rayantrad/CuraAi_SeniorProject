import React, { useState, useEffect, useRef } from "react";
import { Stethoscope, Bot } from "lucide-react";
import { SYMPTOM_CHIPS } from "../../hooks/useChatbot";
import { voiceService } from "../../services/voiceService";
import { GREETING } from "../../constants/chatMessages";

export default function ChatWelcome({ onChip, onComplete, isActive = false, isSpeaking = false }) {
  const [avatarVisible, setAvatarVisible] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [chipsVisible, setChipsVisible] = useState(false);
  const [typedText, setTypedText] = useState(GREETING);
  const [typingFinished, setTypingFinished] = useState(true);
  const [voicesReady, setVoicesReady] = useState(false);

  /* ---------------- UI TIMING ---------------- */

  useEffect(() => {
    if (!isActive) return;

    const t1 = setTimeout(() => setAvatarVisible(true), 80);
    const t2 = setTimeout(() => setBubbleVisible(true), 200);
    const t3 = setTimeout(() => {
      setChipsVisible(true);
      // Unlock chat area once UI is ready (since voice/typing is gone)
      if (onComplete) onComplete();
    }, 400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isActive, onComplete]);

  /* ---------------- THE 3-STAGE SEQUENCE (SILENCED) ---------------- */
  // The full script was handled by the Robot Intro.
  // ChatWelcome now loads silently to maintain flow.



  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 gap-6">

      {/* Robot avatar */}
      <div
        className="flex flex-col items-center gap-2"
        style={{
          opacity: avatarVisible ? 1 : 0,
          transform: avatarVisible ? "translateY(0) scale(1)" : "translateY(28px) scale(0.85)",
          transition: "opacity 0.45s cubic-bezier(0.34,1.3,0.64,1), transform 0.45s cubic-bezier(0.34,1.3,0.64,1)",
        }}
      >
        <div className="relative flex items-center justify-center">
          <div
            className="absolute rounded-full"
            style={{
              width: 88,
              height: 88,
              background: "radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)",
              animation: "robotPulse 2.8s ease-in-out infinite",
            }}
          />
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center relative z-10"
            style={{
              background: "linear-gradient(145deg, #0f766e, #10b981)",
              boxShadow: isSpeaking
                ? "0 0 20px rgba(16,185,129,0.6), 0 8px 32px rgba(16,185,129,0.4)"
                : "0 8px 32px rgba(16,185,129,0.4), 0 2px 8px rgba(16,185,129,0.2)",
              border: "2px solid rgba(52,211,153,0.35)",
              transition: "all 0.3s ease"
            }}
          >
            {isSpeaking ? (
              <Bot size={34} color="#fff" className="cb-rotate" />
            ) : (
              <Stethoscope size={34} color="#fff" strokeWidth={1.6} />
            )}
          </div>
        </div>

        <div
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest"
          style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", color: "#047857" }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: "#10b981",
              boxShadow: "0 0 5px rgba(16,185,129,0.9)",
              animation: "robotBlink 2.5s ease-in-out infinite",
            }}
          />
          AI Health Assistant
        </div>
      </div>

      {/* Speech bubble */}
      <div
        style={{
          opacity: bubbleVisible ? 1 : 0,
          transform: bubbleVisible ? "translateY(0)" : "translateY(12px)",
          transition: "opacity 0.35s ease-out, transform 0.35s ease-out",
          maxWidth: 360,
          width: "100%",
        }}
      >
        <div
          className="relative px-5 py-4 rounded-2xl rounded-tl-sm text-base leading-relaxed text-center"
          style={{
            background: "#aaf0d1",
            border: "1px solid #7de0b5",
            color: "#1b3830",
            boxShadow: "0 4px 18px rgba(16,185,129,0.15)",
            minHeight: 56,
          }}
        >
          {typedText}
          {typedText.length < GREETING.length && (
            <span
              className="inline-block w-0.5 h-4 ml-0.5 align-middle rounded"
              style={{ background: "#10b981", animation: "robotBlink 0.8s step-end infinite" }}
            />
          )}
        </div>
      </div>

      {/* Chips */}
      <div
        style={{
          opacity: chipsVisible ? 1 : 0,
          transform: chipsVisible ? "translateY(0)" : "translateY(10px)",
          transition: "opacity 0.4s ease-out, transform 0.4s ease-out",
        }}
      >
        <p className="text-xs text-center mb-3 font-medium" style={{ color: "#4d7268" }}>
          Or pick a common concern:
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {SYMPTOM_CHIPS.map((chip, i) => (
            <button
              key={chip}
              onClick={() => onChip(chip)}
              className="text-sm font-medium px-4 py-2 rounded-full border transition-all duration-150 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 hover:-translate-y-0.5"
              style={{
                background: "#fff",
                borderColor: "#ccddd8",
                color: "#1b3830",
                transitionDelay: `${i * 50}ms`,
              }}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes robotPulse {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.18); opacity: 0.25; }
        }
        @keyframes robotBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
} 