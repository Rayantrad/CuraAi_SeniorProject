/**
 * Voice Service - Centralized speech synthesis for chatbot
 * Provides calm, professional female voice for medical assistant
 * Ensures only one active speech instance at a time
 */

class VoiceService {
  constructor() {
    this.currentUtterance = null;
    this.isEnabled = true;
    this.isSpeaking = false;
    this.isPaused = false;
    this.cachedVoice = null;
    
    // Cleanup tracking
    this.pendingCallbacks = [];
    this.eventListeners = [];

    // Pre-load and cache voices immediately
    if (typeof window !== "undefined" && window.speechSynthesis) {
      // Warm up the synthesis engine
      window.speechSynthesis.getVoices();

      const updateCache = () => {
        this.cachedVoice = this.getBestVoice();
        if (this.cachedVoice) {
          console.log("🔊 Premium Voice Cached:", this.cachedVoice.name);
        }
      };

      window.speechSynthesis.onvoiceschanged = updateCache;
      updateCache();
    }
  }

  // Internal helper: detach and clear any existing utterance and callbacks
  _clearCurrentUtterance() {
    try {
      if (this.currentUtterance) {
        this.currentUtterance.onstart = null;
        this.currentUtterance.onend = null;
        this.currentUtterance.onerror = null;
        this.currentUtterance.onpause = null;
        this.currentUtterance.onresume = null;
        this.currentUtterance = null;
      }
    } catch (err) {
      console.warn("Error clearing current utterance:", err);
    }
    // Clear tracked callbacks to avoid stale closures
    this.pendingCallbacks = [];
  }

  scoreVoice(voice) {
    let score = 0;
    const name = voice.name.toLowerCase();
    const uri = voice.voiceURI.toLowerCase();

    // PREMIUM NEURAL VOICES (Highest Priority)
    if (name.includes("aria") || uri.includes("aria")) score += 100;
    if (name.includes("libby") || uri.includes("libby")) score += 90;
    if (name.includes("sonia") || uri.includes("sonia")) score += 90;

    // HIGH-QUALITY FLAGS
    if (name.includes("natural") || uri.includes("natural")) score += 50;
    if (name.includes("neural") || uri.includes("neural")) score += 50;
    if (name.includes("google") || uri.includes("google")) score += 20;

    // FEMALE / REGION FLAGS
    if (name.includes("female") || uri.includes("female")) score += 10;
    if (name.includes("samantha") || name.includes("victoria")) score += 30;
    if (voice.lang.startsWith("en-US")) score += 10;

    return score;
  }

  getBestVoice() {
    if (typeof window === "undefined" || !window.speechSynthesis) return null;

    let voices = window.speechSynthesis.getVoices();

    // Fallback: If voices haven't loaded yet, try again
    if (!voices || voices.length === 0) {
      voices = window.speechSynthesis.getVoices();
    }

    if (!voices || voices.length === 0) return null;

    // Find the voice with the highest score
    let bestVoice = voices[0];
    let maxScore = -1;

    for (const voice of voices) {
      const score = this.scoreVoice(voice);
      if (score > maxScore) {
        maxScore = score;
        bestVoice = voice;
      }
    }

    console.log("🎯 Selected Premium Voice:", bestVoice.name);
    return bestVoice;
  }

  /**
   * Speak text with medical assistant voice (Aggressive instant-start)
   */
  speak(text, callbacks = {}) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    // RULE 1: Instant Click Responsiveness (Wipe everything)
    window.speechSynthesis.cancel();

    if (!text || !text.trim() || !this.isEnabled) {
      this.isSpeaking = false;
      return;
    }

    // Ensure any previous utterance and callbacks are fully cleared
    this._clearCurrentUtterance();

    // RULE 3: Visual Sync (Instant state change)
    this.isSpeaking = true;
    this.isPaused = false;

    const { onStart, onEnd, onError } = callbacks;

    try {
      const u = new SpeechSynthesisUtterance(text);

      // RULE 2: Use Cached Voice
      const selectedVoice = this.cachedVoice || this.getBestVoice();
      if (selectedVoice) u.voice = selectedVoice;

      u.rate = 0.9;
      u.pitch = 1.1;
      u.volume = 0.95;
      u.lang = "en-US";

      let finished = false;

      // Wrap callbacks to track and clean them up later
      const wrappedOnStart = () => {
        try {
          console.log("🔊 Snipe-start speaking...");
          onStart?.();
        } catch (e) {
          console.warn('Error in onStart callback', e);
        }
      };

      const wrappedOnEnd = () => {
        if (!finished) {
          finished = true;
          this.isSpeaking = false;
          // Detach handlers and clear current utterance
          try {
            if (this.currentUtterance) {
              this.currentUtterance.onstart = null;
              this.currentUtterance.onend = null;
              this.currentUtterance.onerror = null;
            }
          } catch (e) {
            /* ignore */
          }
          this.currentUtterance = null;
          // Clear tracked callbacks to avoid stale closures
          this.pendingCallbacks = this.pendingCallbacks.filter(
            (cb) => cb !== wrappedOnStart && cb !== wrappedOnEnd && cb !== wrappedOnError
          );
          try { onEnd?.(); } catch(e){ console.warn('Error in onEnd callback', e); }
        }
      };

      const wrappedOnError = (event) => {
        console.warn("Speech error:", event && event.error);
        if (!finished) {
          finished = true;
          this.isSpeaking = false;
          try {
            if (this.currentUtterance) {
              this.currentUtterance.onstart = null;
              this.currentUtterance.onend = null;
              this.currentUtterance.onerror = null;
            }
          } catch (e) {
            /* ignore */
          }
          this.currentUtterance = null;
          this.pendingCallbacks = this.pendingCallbacks.filter(
            (cb) => cb !== wrappedOnStart && cb !== wrappedOnEnd && cb !== wrappedOnError
          );
          try { onError?.(event && event.error); } catch(e){ console.warn('Error in onError callback', e); }
        }
      };

      u.onstart = wrappedOnStart;
      u.onend = wrappedOnEnd;
      u.onerror = wrappedOnError;

      // Track callbacks for cleanup
      this.pendingCallbacks.push(wrappedOnStart, wrappedOnEnd, wrappedOnError);

      this.currentUtterance = u;
      window.speechSynthesis.speak(u);

    } catch (err) {
      console.error("Failed to speak:", err);
      this.isSpeaking = false;
    }
  }

  /**
   * Stop speech immediately
   */
  stop() {
    // RULE 1: Aggressive cancel
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (err) {
      console.warn("Error cancelling speech synthesis:", err);
    }

    // Detach and clear any current utterance and callbacks
    this._clearCurrentUtterance();

    // RULE 3: Instant state change
    this.isSpeaking = false;
    this.isPaused = false;
    console.log("⏹ Instant stop");
  }

  /**
   * Pause speech
   */
  pause() {
    // RULE 3: Instant state change
    this.isPaused = true;

    try {
      // RULE 1: Aggressive cancel (Follows user instruction for all handlers)
      // Note: This effectively stops the audio to ensure zero lag
      window.speechSynthesis.pause();
      console.log("⏸ Instant pause");
    } catch (err) {
      console.error("Failed to pause:", err);
    }
  }

  /**
   * Resume speech
   */
  resume() {
    this.isPaused = false;
    try {
      window.speechSynthesis.resume();
      console.log("▶ Instant resume");
    } catch (err) {
      console.error("Failed to resume:", err);
    }
  }

  /**
   * Set auto-read enabled/disabled
   */
  setEnabled(enabled) {
    this.isEnabled = !!enabled;
    if (!enabled) this.stop();
  }

  /**
   * Get current state
   */
  getState() {
    return {
      isSpeaking: this.isSpeaking,
      isPaused: this.isPaused,
      isEnabled: this.isEnabled,
    };
  }

  /**
   * GUARANTEED CLEANUP - Stops ALL voice operations immediately
   * Called when chatbot closes/unmounts
   */
  cleanup() {
    console.log("🧹 Voice Service: GUARANTEED CLEANUP initiated");

    // 1. IMMEDIATELY STOP ALL SPEECH SYNTHESIS
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        // Pause first (if supported)
        if (window.speechSynthesis.pause) {
          window.speechSynthesis.pause();
        }
        // Cancel all pending utterances (triple-cancel ensures complete stop)
        window.speechSynthesis.cancel();
        window.speechSynthesis.cancel();
        window.speechSynthesis.cancel();
        console.log("✅ Speech synthesis: STOPPED");
      } catch (err) {
        console.warn("Error stopping speech synthesis:", err);
      }
    }

    // 2. CLEAR THE CURRENT UTTERANCE OBJECT
    if (this.currentUtterance) {
      try {
        // Remove all event handlers to prevent callbacks from executing
        this.currentUtterance.onstart = null;
        this.currentUtterance.onend = null;
        this.currentUtterance.onerror = null;
        this.currentUtterance.onpause = null;
        this.currentUtterance.onresume = null;
        this.currentUtterance = null;
        console.log("✅ Current utterance: CLEARED");
      } catch (err) {
        console.warn("Error clearing utterance:", err);
      }
    }

    // 3. CLEAR ALL PENDING CALLBACKS
    try {
      this.pendingCallbacks = [];
      console.log("✅ Pending callbacks: CLEARED");
    } catch (err) {
      console.warn("Error clearing callbacks:", err);
    }

    // 4. RESET ALL STATE FLAGS
    try {
      this.isSpeaking = false;
      this.isPaused = false;
      this.isEnabled = true;
      console.log("✅ Voice state: RESET to default");
    } catch (err) {
      console.warn("Error resetting state:", err);
    }

    // 5. REMOVE ALL EVENT LISTENERS (future-proofing)
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
      this.eventListeners = [];
      console.log("✅ Event listeners: REMOVED");
    } catch (err) {
      console.warn("Error removing listeners:", err);
    }

    console.log("🧹 Voice Service: CLEANUP COMPLETE - All voice operations stopped");
  }
}

// Export singleton instance
export const voiceService = new VoiceService();
