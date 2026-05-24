import React from "react";
import { Stethoscope } from "lucide-react";
import "../../styles/chatbot.css";

export default function ChatFAB({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Open Health Assistant"
      className="fixed bottom-7 right-7 z-[9999] w-14 h-14 rounded-full flex items-center justify-center text-white transition-all duration-200 hover:scale-110 active:scale-95 group"
      style={{
        background: "linear-gradient(145deg, #0d9488, #10b981)",
        boxShadow: "0 6px 24px rgba(13,148,136,0.42), 0 2px 8px rgba(13,148,136,0.2)",
      }}
    >
      <span className="cb-fab-ring" />
      <Stethoscope size={22} />
      {/* Tooltip */}
      <span className="pointer-events-none absolute right-16 top-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-semibold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 uppercase tracking-wider text-white"
        style={{ background: "#0d1f1a", boxShadow: "0 2px 10px rgba(0,0,0,0.25)" }}>
        Health Assistant
      </span>
    </button>
  );
}