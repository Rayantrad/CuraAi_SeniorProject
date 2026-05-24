import React from "react";
import { Stethoscope } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5 animate-slide-up">
      <div className="h-7 w-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
        <Stethoscope className="h-3.5 w-3.5 text-white" />
      </div>
      <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-emerald-400 typing-dot" />
          <div className="h-2 w-2 rounded-full bg-emerald-400 typing-dot" />
          <div className="h-2 w-2 rounded-full bg-emerald-400 typing-dot" />
        </div>
      </div>
    </div>
  );
}