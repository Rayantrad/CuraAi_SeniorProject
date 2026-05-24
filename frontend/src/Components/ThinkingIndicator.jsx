import React from 'react';
import './chatbot.css';

export default function ThinkingIndicator({ isThinking }) {
  if (!isThinking) return null;
  return (
    <div className="thinking-indicator" aria-hidden>
      <span className="dot" />
      <span className="dot" />
      <span className="dot" />
    </div>
  );
}
