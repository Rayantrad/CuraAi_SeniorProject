"use client";
// @ts-nocheck
import { useState, useRef, useEffect } from "react";
import { callGemini } from "../services/geminiApi";
import { loadMessages, saveMessages } from "../utils/chatStorage";
import {
  fetchMedicalImages,
  extractConditionKeyword,
} from "../services/wikimediaApi";
import { getDiagnosisImage } from "../services/wikimediaApi";
import { voiceService } from "../services/voiceService";

// Backend API endpoint for doctor recommendations
const CHATBOT_BACKEND_URL = "http://localhost:5001";

/* =========================
   HELPERS
   ========================= */
function nowTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Normalizes specialty names to standard titles for backend matching.
 * Handles department names (neurology) and variations.
 * @param {string} input 
 * @returns {string|null}
 */
function normalizeSpecialty(input) {
  if (!input) return null;
  const s = input.trim().toLowerCase();

  // If it's already a title-like string, capitalize it
  if (s.endsWith("ist") || s.endsWith("ian") || s === "general" || s.includes("practitioner")) {
    return s.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  }

  // Map department names to titles
  const map = {
    "neurology": "Neurologist",
    "cardiology": "Cardiologist",
    "gastroenterology": "Gastroenterologist",
    "orthopedics": "Orthopedist",
    "orthopaedic": "Orthopedist",
    "pulmonology": "Pulmonologist",
    "urology": "Urologist",
    "rheumatology": "Rheumatologist",
    "dermatology": "Dermatologist",
    "ophthalmology": "Ophthalmologist",
    "otolaryngology": "Otolaryngologist",
    "ent": "Otolaryngologist",
    "oncology": "Oncologist",
    "psychiatry": "Psychiatrist",
    "pediatrics": "Pediatrician",
    "emergency": "Emergency Physician",
    "emergency medicine": "Emergency Physician",
    "general practice": "General Practitioner"
  };

  return map[s] || (s.charAt(0).toUpperCase() + s.slice(1));
}

/* =========================
   CONSTANTS
   ========================= */


export const WELCOME_MSG = {
  id: "welcome",
  role: "bot",
  content:
    "Your AI Health Assistant is  here to help you understand your symptoms and guide you toward the right specialist.\n\nPlease describe how you're feeling — be as specific as you can.",
  timestamp: nowTime(),
};

export const SYMPTOM_CHIPS = [
  "Headache & fatigue",
  "Chest pain",
  "Stomach ache",
  "Shortness of breath",
  "Fever & chills",
  "Back pain",
];

/* =========================
   MAIN HOOK
   ========================= */
export function useChatbot(userId = "guest") {
  const [chatReady, setChatReady] = useState(false);


  console.log("🔥 CHATBOT RECEIVED USERID:", userId);

  console.log("🧠 CHATBOT USER OBJECT:", localStorage.getItem("user"));
  console.log("🧠 CHATBOT FINAL USERID:", userId);
  const [mode] = useState("fullscreen");


  const [messages, setMessages] = useState(() => {
    if (userId === "guest") return [WELCOME_MSG];

    const saved = loadMessages(userId);
    return saved && saved.length > 0 ? saved : [WELCOME_MSG];
  });

  useEffect(() => {
    // only trigger once when welcome screen is shown
    if (messages.length === 1 && messages[0].id === "welcome") {
      const timer = setTimeout(() => {
        setChatReady(true);
      }, 7000); // wait 7 seconds after landing

      return () => clearTimeout(timer);
    }
  }, [messages]);


  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [autoRead, setAutoRead] = useState(false); // Auto-read bot messages
  const [voiceState, setVoiceState] = useState({ isSpeaking: false, isPaused: false });
  const [recommendedDoctors, setRecommendedDoctors] = useState({});  // messageId -> doctors array
  const scrollRef = useRef(null);
  const lastBotMessageRef = useRef(null);

  /* =========================
   Load chat
     ========================= */

  useEffect(() => {
    const saved = loadMessages(userId);
    if (saved?.length) setMessages(saved);
  }, [userId]);


  /* =========================
   Save chat
     ========================= */
  useEffect(() => {
    if (!userId || userId === "guest") return;
    saveMessages(userId, messages);
  }, [messages, userId]);


  /* =========================
     AUTO SCROLL
     ========================= */

  useEffect(() => {
    const element = scrollRef?.current;
    if (element) {
      try {
        setTimeout(() => {
          const el = scrollRef?.current;
          if (el) {
            // @ts-ignore - type inference issue with ref
            el.scrollTop = el.scrollHeight;
          }
        }, 0);
      } catch (e) {
        // scroll silently failed
      }
    }
  }, [messages, isLoading]);

  /* =========================
     AUTO-READ BOT MESSAGES
     ========================= */

  useEffect(() => {
    if (!autoRead || messages.length === 0) return;

    const lastBotMsg = [...messages]
      .reverse()
      .find((m) => m.role === "bot");

    if (!lastBotMsg) return;

    // 🚨 DO NOT READ THE INITIAL WELCOME MESSAGE
    if (lastBotMsg.id === "welcome") return;

    // prevent duplicate speaking
    if (lastBotMessageRef.current === lastBotMsg.id) return;

    lastBotMessageRef.current = lastBotMsg.id;

    voiceService.speak(lastBotMsg.content, {
      onStart: () =>
        setVoiceState({
          isSpeaking: true,
          isPaused: false,
        }),

      onEnd: () =>
        setVoiceState({
          isSpeaking: false,
          isPaused: false,
        }),

      onError: (err) => {
        console.error("Voice error:", err);

        setVoiceState({
          isSpeaking: false,
          isPaused: false,
        });
      },
    });
  }, [messages, autoRead]);


  /* =========================
     SEND MESSAGE (ONLY API LOGIC)
     ========================= */

  const sendMessage = async (text = "") => {
    if (isSending) return; //  BLOCK SPAM REQUESTS
    setIsSending(true);
    const trimmed = text.trim();

    console.log("📤 [SEND] raw input:", text);
    console.log("📤 [SEND] trimmed input:", trimmed);

    if (!trimmed || isLoading) return;

    setInput("");
    console.log("🧹 [SEND] input cleared");

    const userMsg = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()),
      role: "user",
      content: trimmed,
      timestamp: nowTime(),
    };
    console.log("👤 [SEND] user message created:", userMsg);
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {

      const result = (await callGemini(trimmed, updatedMessages)) || "No response received";

      console.log("🤖 [SEND] bot raw response:", result);

      let botContent = "";
      let botImage = null;
      let specialty = null;

      if (typeof result === "string") {
        botContent = result;
        const keyword = extractConditionKeyword(botContent) || botContent;
        try {
          botImage = await getDiagnosisImage(keyword);
        } catch (e) {
          botImage = "/default-medical.svg";
        }
      } else {
        botContent = result.description || result.diagnosis || JSON.stringify(result);
        botImage = result.image || (await getDiagnosisImage(result.diagnosis || botContent));
        specialty = result.specialty || null;  // Extract specialty from Gemini response
      }

      const botMsg = {
        id: crypto.randomUUID(),
        role: "bot",
        content: botContent,
        image: botImage,
        timestamp: nowTime(),
      };

      setMessages([...updatedMessages, botMsg]);

      // Fetch recommended doctors if specialty is available
      if (specialty) {
        console.log(`🏥 Fetching doctors for specialty: ${specialty}`);
        fetchRecommendedDoctors(specialty, botMsg.id);
      }


    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      setMessages([
        ...updatedMessages,
        {
          id: crypto.randomUUID(),
          role: "bot",
          content: errorMsg || "Unknown error occurred",
          timestamp: nowTime(),
        },
      ]);
      /*Without this:
    user clicks twice → 2 API calls
    Enter + button → duplicate calls
    chip + Enter → overlap */
    } finally {
      setIsLoading(false); //  VERY IMPORTANT
      setIsSending(false);
    }
  };

  /* =========================
     HANDLERS (OUTSIDE sendMessage)
     ========================= */

  const handleSend = () => {
    if (isSending || isLoading) return;
    sendMessage(input);
  };

  /** @param {any} e */
  const handleKeyDown = (e) => {
    const event = e;
    if (event?.key === "Enter" && !event?.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleChip = (chip = "") => {
    if (isSending || isLoading) return;
    sendMessage(chip);
  };

  const handleNewChat = () => {
    setMessages([WELCOME_MSG]);
    setInput("");
  };

  const cycleMode = () => { };

  // ===== VOICE CONTROLS (INSTANT STATE UPDATES) =====
  const playLastMessage = () => {
    const lastBotMsg = [...messages].reverse().find((m) => m.role === "bot");
    if (lastBotMsg) {
      // RULE 3: Visual Sync (Instant state change)
      setVoiceState({ isSpeaking: true, isPaused: false });

      voiceService.speak(lastBotMsg.content, {
        onEnd: () => setVoiceState({ isSpeaking: false, isPaused: false }),
        onError: () => setVoiceState({ isSpeaking: false, isPaused: false }),
      });
    }
  };

  const pauseVoice = () => {
    // RULE 3: Visual Sync (Instant state change)
    setVoiceState((prev) => ({ ...prev, isPaused: true }));
    voiceService.pause();
  };

  const resumeVoice = () => {
    // RULE 3: Visual Sync (Instant state change)
    setVoiceState((prev) => ({ ...prev, isPaused: false }));
    voiceService.resume();
  };

  const stopVoice = () => {
    // RULE 3: Visual Sync (Instant state change)
    setVoiceState({ isSpeaking: false, isPaused: false });
    voiceService.stop();
  };

  const toggleAutoRead = () => {
    const newAutoRead = !autoRead;
    setAutoRead(newAutoRead);
    voiceService.setEnabled(newAutoRead);
    if (!newAutoRead) {
      stopVoice();
    }
  };

  // ===== END VOICE CONTROLS =====
  /** @param {any} message */
  

  // ===== FETCH RECOMMENDED DOCTORS =====
  /** @param {string} specialty 
      @param {string} messageId */
  const fetchRecommendedDoctors = async (specialty, messageId) => {
    if (!specialty || !messageId) return;

    try {
      const normalizedSpecialty = normalizeSpecialty(specialty);
      console.log(`🏥 Fetching doctors for: ${normalizedSpecialty} (Original: ${specialty})`);

      const response = await fetch(
        `${CHATBOT_BACKEND_URL}/chatbot/recommend?specialty=${encodeURIComponent(normalizedSpecialty)}`
      );

      if (!response.ok) {
        console.warn(`Doctor recommendation API failed: ${response.status}`);
        return;
      }

      const data = await response.json();
      console.log("API response:", data);
      const doctors = data.doctors || [];

      console.log(`✅ Fetched ${doctors.length} doctors for ${specialty}`);

      // Store doctors for this message
      if (doctors.length > 0) {
        setRecommendedDoctors((prev) => ({
          ...prev,
          [messageId]: doctors,
        }));
      }
    } catch (error) {
      console.warn("Error fetching recommended doctors:", error);
    }
  };

  /* =========================
     EXPORT
     ========================= */
  return {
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
 
    isSending,

    recommendedDoctors,

    // Voice system
    autoRead,
    toggleAutoRead,
    voiceState,
    playLastMessage,
    pauseVoice,
    resumeVoice,
    stopVoice,
    chatReady,

  };
}