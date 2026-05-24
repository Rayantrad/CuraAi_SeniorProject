import React, { useState } from "react";
import { SendHorizontal, Mic } from "lucide-react";

export default function ChatInput({ onSend, isLoading }) {
  const [input, setInput] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm focus-within:border-emerald-300 focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Describe your symptoms..."
        disabled={isLoading}
        className="flex-1 text-sm text-slate-700 placeholder:text-slate-400 bg-transparent focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
      />
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className="h-8 w-8 rounded-full flex items-center justify-center text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 transition-colors"
          tabIndex={-1}
        >
          <Mic className="h-4 w-4" />
        </button>
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="h-8 w-8 rounded-full flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <SendHorizontal className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}