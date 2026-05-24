import React from "react";
import { ShieldCheck } from "lucide-react";

export default function ChatDisclaimer() {
  return (
    <div className="flex items-center justify-center gap-1.5 px-4 py-2 flex-shrink-0 text-xs font-medium tracking-wide text-center"
      style={{ background: "#edf7f4", borderTop: "1px solid #c2ddd6", color: "#4d7268" }}>
      <ShieldCheck size={10} />
      For informational guidance only — not a substitute for professional medical advice.
    </div>
  );
}