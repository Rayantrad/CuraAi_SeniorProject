import React from "react";
import { Send } from "lucide-react";

export default function ChatInput({ input, onChange, onKeyDown, onSend, isLoading }) {
  const canSend = input.trim().length > 0 && !isLoading;

  return (
    <div className="flex items-center gap-3 px-4 pt-4 pb-8 flex-shrink-0 z-10"
      style={{
        background: "#ffffff",
        borderTop: "2px solid #e5e7eb",
        boxShadow: "0 -4px 12px rgba(0,0,0,0.03)"
      }}>
      <div className="w-full max-w-3xl mx-auto flex items-center gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={isLoading}
          placeholder="Type your symptoms..."
          aria-label="Describe your symptoms"
          className="flex-1 min-w-0 text-base px-4 py-3 rounded-xl outline-none transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: "#f2f6f5",
            border: "1.5px solid #ccddd8",
            color: "#0d1f1a",
            fontFamily: "inherit",
          }}
          onFocus={e => { e.target.style.borderColor = "#10b981"; e.target.style.background = "#fff"; e.target.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.1)"; }}
          onBlur={e => { e.target.style.borderColor = "#ccddd8"; e.target.style.background = "#f2f6f5"; e.target.style.boxShadow = "none"; }}
        />
        <button
          onClick={onSend}
          disabled={!canSend}
          aria-label="Send message"
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 hover:scale-105 active:scale-95"
          style={{
            background: "linear-gradient(135deg, #10b981, #0d9488)",
            boxShadow: canSend ? "0 2px 10px rgba(16,185,129,0.35)" : "none",
            color: "#fff",
          }}
        >
          <Send size={17} />
        </button>
      </div>
    </div>
  );
}