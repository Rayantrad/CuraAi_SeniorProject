import React, { useState, useCallback, useEffect } from "react";

import { useChatbot, WELCOME_MSG } from "../hooks/useChatbot";

import ChatHeader from "../components/chatbot/ChatHeader";
import ChatWelcome from "../components/chatbot/ChatWelcome";
import {
  UserBubble,
  BotBubble,
  TypingBubble,
} from "../components/chatbot/ChatBubble";
import ChatInput from "../components/chatbot/ChatInput";
import ChatDisclaimer from "../components/chatbot/ChatDisclaimer";
import RobotIntro from "../components/chatbot/RobotIntro";
import DoctorCard from "../components/DoctorCard";
import { voiceService } from "../services/voiceService";

// @ts-ignore
import "../styles/chatbot.css";


export default function Chat() {

  const userId = "guest";

  const [showIntro, setShowIntro] = useState(true);
  const [isIntroComplete, setIsIntroComplete] = useState(false);

  const handleIntroDone = useCallback(() => {
    setShowIntro(false);
  }, []);

  const {
    mode,
    cycleMode,
    messages,
    isLoading,
    input,
    setInput,
    handleSend,
    handleKeyDown,
    handleChip,
    handleNewChat,
    scrollRef,
   // visualErrors,
    // visual system from hook
    //visualImages,
   // visualLoading,
   


    // voice system
    autoRead,
    toggleAutoRead,
    voiceState,
    playLastMessage,
    pauseVoice,
    resumeVoice,
    stopVoice,
    recommendedDoctors,
  } = useChatbot(userId);

  const handleClose = () => {
    // Ensure complete voice cleanup before navigation
    voiceService.cleanup();
    
    // 1. Force absolute immediate hardware silence across all browsers
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.pause();
      window.speechSynthesis.cancel();
      window.speechSynthesis.cancel(); // Double-cancel clears the browser queue instantly
    }

    // 2. Clear our internal state sync
    if (typeof stopVoice === "function") {
      stopVoice();
    }

    // 3. Navigate away only after silence is enforced
    window.history.back();
  };

  // Cleanup voice when chat window unmounts (closes)
  useEffect(() => {
    return () => {
      voiceService.cleanup();
    };
  }, []);

  const showWelcome =
    messages.length === 1 &&
    messages[0].id === "welcome";

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden"
      style={{
        background: "#ffffff",
        maxHeight: "100dvh",
        maxWidth: "100vw",
      }}
    >
      {/* The Main Chat Area (Rendered immediately to prevent white flash) */}
      <div className="flex-1 flex flex-col relative z-0 min-h-0">
        <div className="w-full flex-shrink-0 relative z-20">
          <ChatHeader
            mode={mode}
            onNewChat={handleNewChat}
            onCycleMode={cycleMode}
            onClose={handleClose}
            isSpeaking={voiceState.isSpeaking}
          />
        </div>

        {/* Messages Container (Forced scrollable area) */}
        <div
          className="flex-1 flex flex-col min-h-0 relative overflow-hidden"
          style={{ maxHeight: "calc(100vh - 180px)" }}
        >
          <div
            ref={scrollRef}
            className="cb-messages flex-1 overflow-y-auto py-8"
            style={{
              background: "#f8fafc",
              scrollBehavior: "smooth"
            }}
          >
            <div className="w-full max-w-3xl mx-auto px-4 md:px-6">
              {showWelcome ? (
                <ChatWelcome
                  onChip={handleChip}
                  onComplete={() => setIsIntroComplete(true)}
                  isActive={!showIntro}
                  isSpeaking={voiceState.isSpeaking}
                />
              ) : (
                <>
                  {messages.map((msg, i) => {
                    const msgId = msg.id || i;
                    return msg.role === "user" ? (
                      <UserBubble key={msgId} message={msg} />
                    ) : (
                      <div key={msgId}>
                        <BotBubble
                          message={msg}
                         

                          // Voice props
                          playLastMessage={playLastMessage}
                          pauseVoice={pauseVoice}
                          resumeVoice={resumeVoice}
                          stopVoice={stopVoice}
                          voiceState={voiceState}
                        />


                        {/* Recommended Doctors */}
                        {msgId && recommendedDoctors[msgId]?.length > 0 && (
                          <div className="mt-6 mb-4">
                            <div className="max-w-3xl mx-auto px-4 md:px-6">
                              <div className="mb-4">
                                <h1
                                  className=" font-black uppercase tracking-widest"
                                  style={{ color: "#065f46" }}
                                >
                                   Recommended Specialists
                                </h1>

                                <p className="text-xs text-gray-600 mt-1">
                                  Connect with qualified doctors who can help with your condition
                                </p>
                              </div>

                              {/* Doctor Cards Grid */}
                            

                              <div 
  className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-fade-in" 
  style={{ minWidth: 0 }}
>
  {recommendedDoctors[msgId].map((doctor) => (
    <DoctorCard key={doctor.id} doctor={doctor} />
  ))}
</div>
                            </div>
                          </div>
                        )}
                      </div>

                    );
                  })}
                  {isLoading && <TypingBubble />}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <ChatDisclaimer />

        {(!showWelcome || isIntroComplete) && (
          <ChatInput
            input={input}
            onChange={setInput}
            onKeyDown={handleKeyDown}
            onSend={handleSend}
            isLoading={isLoading}
          />
        )}
      </div>

      {/* The Robot Intro Overlay (Z-Index 100) */}
      <div
        className="fixed inset-0 z-[100] transition-opacity duration-500 ease-in-out"
        style={{
          opacity: showIntro ? 1 : 0,
          pointerEvents: showIntro ? "auto" : "none",
          visibility: showIntro ? "visible" : "hidden"
        }}
      >
        <RobotIntro onDone={handleIntroDone} />
      </div>
    </div>
  );
}