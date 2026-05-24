import React from "react";
import { Info } from "lucide-react";

export default function DisclaimerBanner() {
  return (
    <div className="flex items-start gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl">
      <Info className="h-3.5 w-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
      <p className="text-[11px] text-slate-400 leading-relaxed">
        For informational guidance only — not a medical diagnosis. Please consult a qualified doctor for proper evaluation.
      </p>
    </div>
  );
}