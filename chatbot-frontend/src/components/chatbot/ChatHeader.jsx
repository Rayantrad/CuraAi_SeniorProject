import React from "react";
import { Stethoscope, RotateCcw, X, Bot } from "lucide-react";
import "../../styles/chatbot.css";

export default function ChatHeader({ mode, onNewChat, onCycleMode, onClose, isSpeaking }) {
  return (
    <div
      className="flex items-center justify-between px-6 py-4 flex-shrink-0 relative overflow-hidden"
      style={{ background: "#064e3b", borderTop: "3px solid #10b981" }}
    >
      {/* Subtle bg orbs */}
      <div className="absolute -top-6 -right-4 w-24 h-24 rounded-full pointer-events-none" style={{ background: "rgba(255,255,255,0.04)" }} />
      <div className="absolute -bottom-6 -left-3 w-16 h-16 rounded-full pointer-events-none" style={{ background: "rgba(255,255,255,0.03)" }} />

      {/* Left */}
      <div className="flex items-center gap-3 relative z-10">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: isSpeaking ? "rgba(52,211,153,0.3)" : "rgba(16,185,129,0.22)",
            border: "1.5px solid rgba(52,211,153,0.35)",
            boxShadow: isSpeaking ? "0 0 12px rgba(52,211,153,0.4)" : "0 0 0 3px rgba(52,211,153,0.1)",
            transition: "all 0.3s ease"
          }}>
          {isSpeaking ? (
            <Bot size={18} color="#6ee7b7" className="cb-rotate" />
          ) : (
            <Stethoscope size={17} color="#6ee7b7" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-white tracking-wide">Health Assistant</span>
            <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full tracking-widest uppercase flex items-center gap-1"
              style={{ background: "rgba(52,211,153,0.2)", border: "1px solid rgba(52,211,153,0.4)", color: "#6ee7b7" }}>
              AI
              {isSpeaking && <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full cb-blink"
              style={{ background: "#34d399", boxShadow: "0 0 4px rgba(52,211,153,0.9)" }} />
            <span className="text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>
              Online — ready to help
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1 relative z-10">
        <CtrlBtn icon={<RotateCcw size={15} />} onClick={onNewChat} title="New chat" />
        <CtrlBtn icon={<X size={15} />} onClick={onClose} title="Close" danger />
      </div>
    </div>
  );
}

function CtrlBtn({ icon, onClick, title, danger }) {
  return (
    <button onClick={onClick} title={title}
      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-150 ${danger ? "hover:bg-red-500/30 hover:text-red-300" : "hover:bg-white/15 hover:text-white"}`}
      style={{ color: "rgba(255,255,255,0.55)", background: "transparent" }}>
      {icon}
    </button>
  );
}