import React, { useState, useEffect, useRef } from "react";
import { voiceService } from "../../services/voiceService";

const SCRIPT = [
  "Hello, I'm your AI Health Assistant. How can I help you today?",
  "I am here to help you understand your symptoms and guide you toward the right specialist. Please describe how you're feeling — be as specific as you can."
];

export default function RobotIntro({ onDone }) {
  const [voicesReady, setVoicesReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [scriptIndex, setScriptIndex] = useState(0);
  const [typingFinished, setTypingFinished] = useState(false);
  const voiceStarted = useRef(false);

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) setVoicesReady(true);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // start intro after delay
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 1200);
    return () => clearTimeout(t);
  }, []);

  // TYPEWRITER ENGINE
  useEffect(() => {
    if (!started) return;

    const currentText = SCRIPT[scriptIndex];
    let i = 0;
    setTypedText("");
    setTypingFinished(false);
    voiceStarted.current = false;

    const interval = setInterval(() => {
      i++;
      setTypedText(currentText.slice(0, i));
      if (i >= currentText.length) {
        clearInterval(interval);
        setTypingFinished(true);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [started, scriptIndex]);

  // VOICE ENGINE
  useEffect(() => {
    if (!typingFinished || !voicesReady || voiceStarted.current) return;

    voiceStarted.current = true;
    const currentText = SCRIPT[scriptIndex];

    voiceService.speak(currentText, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);

        if (scriptIndex < SCRIPT.length - 1) {
          // Move to next sentence after a short pause
          setTimeout(() => {
            setScriptIndex(scriptIndex + 1);
          }, 600);
        } else {
          // Final sentence finished: Signal done immediately
          setDone(true);
          onDone?.();
        }
      },
      onError: () => {
        setIsSpeaking(false);
        setDone(true);
        onDone?.();
      },
    });
  }, [typingFinished, voicesReady, scriptIndex, onDone]);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[100]"
      style={{
        background: "#0a2e25",
        opacity: done ? 0 : 1,
        transition: "opacity 0.5s ease",
      }}
    >
      <div className="text-white text-center px-6 max-w-lg">
        <h2 className="text-emerald-400 text-sm font-black uppercase tracking-widest mb-8 animate-pulse">
          Clinical System Initializing
        </h2>

        {/* Typewriter Text Display */}
        <div className="min-h-[80px] mb-8">
          <p className="text-2xl md:text-3xl font-medium leading-relaxed">
            {typedText}
            {!typingFinished && (
              <span className="inline-block w-1 h-6 ml-1 bg-emerald-400 animate-blink" />
            )}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center relative">
          {/* 🤖 FLOATING ROBOT */}
          <div
            className={`transition-all duration-1000 ${started ? "scale-110 opacity-100" : "scale-0 opacity-0"
              } ${isSpeaking ? "animate-robot-bounce" : ""}`}
          >
            <div className="relative">
              {/* glow ring */}
              <div className="absolute inset-0 rounded-full bg-emerald-400/30 blur-2xl animate-pulse" />

              {/* robot core */}
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 
                flex items-center justify-center shadow-[0_0_50px_rgba(52,211,153,0.5)] text-5xl relative z-10">
                🤖
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
        .animate-blink { animation: blink 1s step-end infinite; }
        @keyframes robot-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .animate-robot-bounce { animation: robot-bounce 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
