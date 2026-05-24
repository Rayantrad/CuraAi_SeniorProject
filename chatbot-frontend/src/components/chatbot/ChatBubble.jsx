import React, { useState } from "react";
import { Stethoscope, RotateCcw } from "lucide-react";
// @ts-nocheck
import "../../styles/chatbot.css";
import {
  Volume2,
  Pause,
  Play,
  Square
} from "lucide-react";
/* ─── Image Loading Skeleton ────────────────────────────────────── */
function ImageSkeleton() {
  return (
    <div
      className="mt-3 rounded-2xl overflow-hidden"
      style={{
        background: "linear-gradient(90deg, #e0f7f4 0%, #aaf0d1 50%, #e0f7f4 100%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 2s infinite",
      }}
    >
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
      <div className="w-full h-60 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block mb-3">
            <div
              className="w-12 h-12 rounded-full border-3 border-transparent"
              style={{
                borderTopColor: "#10b981",
                borderRightColor: "#06b6d4",
                animation: "spin 1s linear infinite",
              }}
            />
          </div>
          <p className="text-sm font-medium text-teal-700">Searching medical images...</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Enhanced Image Card ────────────────────────────────────────── */
function MedicalImageCard({ imageSrc, onRetry, caption = "AI-generated medical visual reference" }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleImageLoad = () => {
    setImageLoaded(true);
    setImageError(false);
  };

  const handleImageError = (e) => {
    setImageError(true);
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/default-medical.svg";
    setImageLoaded(true);
  };

  return (
    <div className="mt-3 group">
      {/* Medical Card with Glassmorphism */}
      <div
        className="rounded-2xl overflow-hidden backdrop-blur-sm transition-all duration-300 hover:shadow-lg"
        style={{
          background: "rgba(255, 255, 255, 0.6)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(52, 211, 153, 0.2)",
          boxShadow: "0 8px 32px rgba(16, 185, 129, 0.1)",
        }}
      >
        {/* Image Container */}
        <div
          className="relative bg-gradient-to-br from-emerald-50 to-teal-50 overflow-hidden"
          style={{ aspectRatio: "16/10" }}
        >
          {/* Fade-in Animation */}
          <img
            src={imageSrc}
            alt="Medical visual reference"
            className="w-full h-full object-cover transition-opacity duration-500"
            style={{
              opacity: imageLoaded ? 1 : 0,
            }}
            onLoad={handleImageLoad}
            onError={handleImageError}
          />

          {/* Loading Overlay */}
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
              <div className="text-center">
                <div
                  className="w-10 h-10 rounded-full border-3 border-transparent mx-auto mb-2"
                  style={{
                    borderTopColor: "#10b981",
                    borderRightColor: "#06b6d4",
                    animation: "spin 1s linear infinite",
                  }}
                />
                <p className="text-xs text-teal-700 font-medium">Loading...</p>
              </div>
            </div>
          )}

          {/* Medical Badge */}
          <div
            className="absolute top-3 right-3 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md"
            style={{
              background: "rgba(16, 185, 129, 0.85)",
              color: "#fff",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              boxShadow: "0 4px 12px rgba(16, 185, 129, 0.2)",
            }}
          >
            Medical Reference
          </div>

          {/* Error Overlay with Retry Button */}
          {imageError && onRetry && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center backdrop-blur-sm">
              <button
                onClick={onRetry}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
                style={{
                  background: "rgba(255, 255, 255, 0.95)",
                  color: "#065f46",
                  border: "1px solid #6ee7b7",
                }}
              >
                <RotateCcw size={16} />
                Retry
              </button>
            </div>
          )}
        </div>

        {/* Caption Section */}
        <div
          className="px-4 py-3 border-t"
          style={{
            background: "rgba(240, 253, 250, 0.8)",
            borderColor: "rgba(52, 211, 153, 0.15)",
          }}
        >
          <p className="text-xs text-teal-700 text-center leading-relaxed font-medium">
            {caption}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── User Bubble ──────────────────────────────────────────────── */
export function UserBubble({ message }) {
  return (
    <div className="flex justify-end items-end gap-3 mb-4 cb-slide-up">
      <div className="max-w-[70%]">
        <div
          className="rounded-2xl rounded-br-sm px-5 py-3 text-base leading-relaxed shadow-sm"
          style={{
            background: "#e0f7f4",
            color: "#0d1f1a",
            border: "1px solid #b2ddd6",
          }}
        >
          <p className="m-0 whitespace-pre-wrap break-words">
            {message.content}
          </p>
        </div>

        <span
          className="block text-right text-xs mt-1 mr-1"
          style={{ color: "#9dbdb6" }}
        >
          {message.timestamp}
        </span>
      </div>

      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
        style={{
          background: "#d1fae5",
          color: "#065f46",
          border: "1.5px solid #6ee7b7",
        }}
      >
        You
      </div>
    </div>
  );
}

/* ─── Bot Bubble (HOOK CONTROLLED) ─────────────────────────────── */
export function BotBubble({
  message,
   playLastMessage,
  pauseVoice,
  resumeVoice,
  stopVoice,
  voiceState,
}) {

  // Check if this is a welcome/intro message
  const isWelcomeMessage = 
    message.content.includes("I'm your AI Health Assistant") ||
    message.content.includes("Please describe how you're feeling") ||
    message.content.includes("welcome") ||
    message.content.toLowerCase().includes("hello");


  
  //const hasImage = message.image || visualImage;
  
  return (
    <div className="flex items-end gap-3 mb-4 cb-slide-up">
      {/* AI icon */}
      <div className="flex flex-col items-center gap-1 flex-shrink-0">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shadow-md"
          style={{
            background: "linear-gradient(135deg, #0f766e, #10b981)",
            border: "1.5px solid rgba(52,211,153,0.4)",
          }}
        >
          <Stethoscope size={20} color="#fff" />
        </div>
        <span className="text-[9px] font-semibold uppercase text-teal-400">
          AI
        </span>
      </div>

      {/* Message */}
      <div className="max-w-[70%] min-w-0">
        <div
          className="rounded-2xl rounded-bl-sm px-5 py-3 text-base leading-relaxed shadow-sm"
          style={{
            background: "#aaf0d1",
            color: "#1b3830",
            border: "1px solid #7de0b5",
          }}
        >
          <p className="m-0 whitespace-pre-wrap break-words">
            {message.content}
          </p>

        
                  <div className="mt-4 flex items-center gap-2 flex-wrap">

  {/* Read */}
  <button
    onClick={playLastMessage}
    className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center hover:bg-emerald-100 transition"
 //   className="w-10 h-10 rounded-full shadow-sm ..."
  >
    <Volume2 size={16} className="text-emerald-700" />
  </button>

  {/* Pause */}
  <button
    onClick={pauseVoice}
    disabled={!voiceState.isSpeaking || voiceState.isPaused}
    className="w-9 h-9 rounded-full bg-yellow-50 border border-yellow-200 flex items-center justify-center disabled:opacity-50"
  >
    <Pause size={16} className="text-yellow-700" />
  </button>

  {/* Resume */}
  <button
    onClick={resumeVoice}
    disabled={!voiceState.isPaused}
    className="w-9 h-9 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center disabled:opacity-50"
  >
    <Play size={16} className="text-blue-700" />
  </button>

  {/* Stop */}
  <button
    onClick={stopVoice}
    disabled={!voiceState.isSpeaking}
    className="w-9 h-9 rounded-full bg-red-50 border border-red-200 flex items-center justify-center disabled:opacity-50"
  >
    <Square size={16} className="text-red-700" />
  </button>

</div>
        </div>


       

       

        {/* Diagnosis Image (Always shown when available) */}
        {message.image && (
          <MedicalImageCard
            imageSrc={message.image}
            onRetry={null}
            caption="AI-generated medical visual reference"
          />
        )}

        

        <span className="block text-xs mt-2 ml-1 text-gray-400">
          {message.timestamp}
        </span>
      </div>
    </div>
  );
}

/* ─── Typing Bubble ────────────────────────────────────────────── */
export function TypingBubble() {
  return (
    <div className="flex items-end gap-3 mb-4 cb-fade-in">
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shadow-md"
        style={{
          background: "linear-gradient(135deg, #0f766e, #10b981)",
          border: "1.5px solid rgba(52,211,153,0.4)",
        }}
      >
        <Stethoscope size={20} color="#fff" />
      </div>

      <div
        className="flex items-center gap-1.5 px-5 py-3.5 rounded-2xl rounded-bl-sm"
        style={{ background: "#aaf0d1", border: "1px solid #7de0b5" }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
      </div>
    </div>
  );
}