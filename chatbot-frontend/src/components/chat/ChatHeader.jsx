import React from "react";
import { Stethoscope, RotateCcw } from "lucide-react";

export default function ChatHeader({ messageCount, onNewChat }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-emerald-500 rounded-t-2xl">
      <div className="flex items-center gap-2.5">
        <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
          <Stethoscope className="h-4 w-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-white leading-tight">Health Assistant</h1>
          <div className="flex items-center gap-1.5">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-200 animate-pulse" />
            <p className="text-[11px] text-emerald-100">
              {messageCount === 0 ? "Online — ready to help" : `${messageCount} messages`}
            </p>
          </div>
        </div>
      </div>
      {messageCount > 0 && (
        <button
          onClick={onNewChat}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-medium transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          New Chat
        </button>
      )}
    </div>
  );
}