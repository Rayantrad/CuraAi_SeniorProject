
import { Bot, X, Minus, Maximize2, Maximize, Minimize, Grip } from "lucide-react";

import { useState, useEffect, useRef, useCallback } from "react";
import ThinkingIndicator from "./ThinkingIndicator";
export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [sizeMode, setSizeMode] = useState("normal"); // "compact", "normal", "expanded", "fullscreen"
  const [showTip, setShowTip] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [customSize, setCustomSize] = useState({ width: 380, height: 600 }); // Track custom resize
  const [isResizing, setIsResizing] = useState(false);
  // PREMIUM THINKING INDICATOR STATE
  const [isAIThinking, setIsAIThinking] = useState(false);
  
  const dragRef = useRef({ startX: 0, startY: 0, initialX: 0, initialY: 0 });
  const positionRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  
  const resizeRef = useRef({ 
    startX: 0, 
    startY: 0, 
    initialWidth: 380, 
    initialHeight: 600,
    edge: null // "right", "bottom", "corner"
  });
  const isResizingRef = useRef(false);
  const previousStateRef = useRef(null); // Store state before edge maximize
  
  const panelRef = useRef(null);
  const rafIdRef = useRef(null);
  const resizeRafIdRef = useRef(null);
  const pendingPositionRef = useRef(null);
  const pendingSizeRef = useRef(null);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  // receive AI thinking signals from iframe (postMessage)
  useEffect(() => {
    const handleMessage = (e) => {
      try {
        const data = e.data;
        if (!data || typeof data !== "object") return;
        if (data.type === "AI_THINKING_START") {
          setIsAIThinking(true);
        } else if (data.type === "AI_THINKING_STOP") {
          setIsAIThinking(false);
        }
      } catch (err) {
        // ignore malformed messages
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const applyDragTransform = useCallback((x, y) => {
    positionRef.current = { x, y };
    if (panelRef.current) {
      panelRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  }, []);

  const scheduleDragTransform = useCallback(
    (x, y) => {
      pendingPositionRef.current = { x, y };
      if (rafIdRef.current !== null) return;

      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const next = pendingPositionRef.current;
        if (!next || !isDraggingRef.current) return;
        applyDragTransform(next.x, next.y);
      });
    },
    [applyDragTransform]
  );

  const commitDragPosition = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    setPosition({ ...positionRef.current });
  }, []);

  const restoreFromMaximize = useCallback(() => {
    if (previousStateRef.current) {
      const prev = previousStateRef.current;
      setSizeMode(prev.sizeMode);
      setCustomSize(prev.customSize);
      applyDragTransform(prev.position.x, prev.position.y);
      setPosition(prev.position);
      previousStateRef.current = null;
    } else {
      // Default restore to normal if no previous state
      setSizeMode("normal");
      applyDragTransform(20, 20); // Default offset
      setPosition({ x: 20, y: 20 });
    }
  }, [applyDragTransform]);

  const handleMouseMove = useCallback((e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    scheduleDragTransform(
      dragRef.current.initialX + dx,
      dragRef.current.initialY + dy
    );
  }, [scheduleDragTransform]);

  const handleMouseUp = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    window.removeEventListener("mousemove", handleMouseMove);
    window.removeEventListener("mouseup", handleMouseUp);
    commitDragPosition();
    setIsDragging(false);
  }, [handleMouseMove, commitDragPosition]);

  const handleMouseDown = (e) => {
    // Only allow left-click
    if (e.button !== 0) return;

    // Skip if clicking on interactive elements
    if (
      e.target.closest("button") ||
      e.target.closest("input") ||
      e.target.closest("textarea") ||
      e.target.closest("select") ||
      e.target.closest("[role='button']")
    ) {
      return;
    }

    e.preventDefault();

    isDraggingRef.current = true;
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: positionRef.current.x,
      initialY: positionRef.current.y,
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // ═══════════════════════════════════════════════════════════════════
  // RESIZE HANDLERS (Separate from dragging - do NOT modify drag logic)
  // ═══════════════════════════════════════════════════════════════════

  const RESIZE_EDGE_SIZE = 8; // pixels

  const detectResizeEdge = useCallback((e) => {
    if (!panelRef.current || sizeMode === "fullscreen" || sizeMode === "compact") return null;

    const rect = panelRef.current.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;

    // Check if cursor is near right edge
    const nearRight = x >= rect.right - RESIZE_EDGE_SIZE && x <= rect.right;
    // Check if cursor is near bottom edge
    const nearBottom = y >= rect.bottom - RESIZE_EDGE_SIZE && y <= rect.bottom;

    if (nearRight && nearBottom) return "corner";
    if (nearRight) return "right";
    if (nearBottom) return "bottom";
    return null;
  }, [sizeMode]);

  const handleResizeMouseMove = useCallback((e) => {
    if (!isResizingRef.current) return;

    const edge = resizeRef.current.edge;
    if (!edge) return;

    const dx = e.clientX - resizeRef.current.startX;
    const dy = e.clientY - resizeRef.current.startY;

    let newWidth = resizeRef.current.initialWidth;
    let newHeight = resizeRef.current.initialHeight;

    if (edge === "right" || edge === "corner") {
      newWidth = Math.max(280, resizeRef.current.initialWidth + dx);
    }
    if (edge === "bottom" || edge === "corner") {
      newHeight = Math.max(60, resizeRef.current.initialHeight + dy);
    }

    // Batch resize updates using RAF
    pendingSizeRef.current = { width: newWidth, height: newHeight };
    
    if (resizeRafIdRef.current !== null) return;

    resizeRafIdRef.current = requestAnimationFrame(() => {
      resizeRafIdRef.current = null;
      const pending = pendingSizeRef.current;
      if (!pending || !isResizingRef.current) return;
      
      setCustomSize(pending);
    });
  }, []);

  const handleResizeMouseUp = useCallback(() => {
    if (!isResizingRef.current) return;

    isResizingRef.current = false;
    setIsResizing(false);

    if (resizeRafIdRef.current !== null) {
      cancelAnimationFrame(resizeRafIdRef.current);
      resizeRafIdRef.current = null;
    }

    window.removeEventListener("mousemove", handleResizeMouseMove);
    window.removeEventListener("mouseup", handleResizeMouseUp);
  }, [handleResizeMouseMove]);

  const handlePanelMouseMove = useCallback((e) => {
    if (isResizingRef.current || isDraggingRef.current) return;

    const edge = detectResizeEdge(e);
    if (!panelRef.current) return;

    // Update cursor based on edge
    if (edge === "corner") {
      panelRef.current.style.cursor = "nwse-resize";
    } else if (edge === "right") {
      panelRef.current.style.cursor = "ew-resize";
    } else if (edge === "bottom") {
      panelRef.current.style.cursor = "ns-resize";
    } else {
      panelRef.current.style.cursor = isDraggingRef.current ? "grabbing" : "grab";
    }
  }, [detectResizeEdge]);

  const handlePanelMouseDown = useCallback((e) => {
    // Only allow left-click
    if (e.button !== 0) return;

    // Check if we're resizing from an edge
    const edge = detectResizeEdge(e);
    if (edge) {
      e.preventDefault();
      e.stopPropagation();

      isResizingRef.current = true;
      setIsResizing(true);

      resizeRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        initialWidth: customSize.width,
        initialHeight: customSize.height,
        edge: edge,
      };

      window.addEventListener("mousemove", handleResizeMouseMove);
      window.addEventListener("mouseup", handleResizeMouseUp);
    }
  }, [detectResizeEdge, customSize, handleResizeMouseMove, handleResizeMouseUp]);

  // Start resize from explicit edge handles (wired to DOM hit-zones)
  const startResize = useCallback((edge, e) => {
    // support pointer events and mouse events
    const ev = e || window.event;
    if (ev.button !== undefined && ev.button !== 0) return;
    ev.preventDefault();
    ev.stopPropagation();

    isResizingRef.current = true;
    setIsResizing(true);

    resizeRef.current = {
      startX: ev.clientX,
      startY: ev.clientY,
      initialWidth: customSize.width,
      initialHeight: customSize.height,
      edge,
    };

    window.addEventListener("mousemove", handleResizeMouseMove);
    window.addEventListener("mouseup", handleResizeMouseUp);
  }, [customSize, handleResizeMouseMove, handleResizeMouseUp]);

  useEffect(() => {
    return () => {
      isResizingRef.current = false;
      if (resizeRafIdRef.current !== null) {
        cancelAnimationFrame(resizeRafIdRef.current);
        resizeRafIdRef.current = null;
      }
      window.removeEventListener("mousemove", handleResizeMouseMove);
      window.removeEventListener("mouseup", handleResizeMouseUp);
    };
  }, [handleResizeMouseMove, handleResizeMouseUp]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

const combinedStyle = {
  animation: "float 2s ease-in-out infinite, pulseGlow 2s infinite"
};


const SIZE_CONFIG = {
  compact: { width: "280px", height: "60px" },//minimized mode
  normal: { width: "380px", height: "600px" },//default mode
  expanded: { width: "500px", height: "680px" },//larger mode
  fullscreen: { width: "90vw", height: "90vh" }//nearly full screen
  
};

const TOOLTIP_MESSAGES = [
  "Describe your symptoms",
  "I can help you understand your condition",
  "Not sure what’s wrong? I’m here",
  "Get guidance, not diagnosis"
];
const [tipIndex, setTipIndex] = useState(0);
useEffect(() => {
 
  const showTooltip = () => {
  if (open) return;

    // rotate message
  setTipIndex((prev) => (prev + 1) % TOOLTIP_MESSAGES.length);

  setShowTip(true);

  setTimeout(() => {
    setShowTip(false);
  }, 10000);
};
  // show immediately on load
  showTooltip();

  // repeat every 1 minute (60000 ms)
  const interval = setInterval(() => {
    showTooltip();
  }, 60000);

  return () => clearInterval(interval);
}, [open]);

  return (
    <>
      {/* Floating Button */}
{!open && (
  <div
    style={{
      position: "fixed",
      bottom: "20px",
      right: "20px",
      zIndex: 9999
    }}
  >
    <div style={{ position: "relative" }}>

      {/* Tooltip */}
  

      {showTip && (
  <div className="chat-tooltip">
    {TOOLTIP_MESSAGES[tipIndex]}
  </div>
)}

      {/* Button */}
      <button
    
        onClick={() => {
       setOpen(true);
       setShowTip(false);
       // trigger animation
setTimeout(() => {
  setAnimateIn(true);
}, 10);
}}
        style={{
          width: "70px",
          height: "70px",
          borderRadius: "50%",
          background: "#3EB489",
          color: "white",
          border: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
          cursor: "pointer",
          ...combinedStyle
          
        }}
      >
        <Bot size={46} />
      </button>

    </div>
  </div>
)}


      {/* Chat Window */}
      {open && (
        <div
          ref={panelRef}
          style={{
            position: "fixed",
           
            bottom: sizeMode === "fullscreen" ? "12px" : "20px",
right: sizeMode === "fullscreen" ? "12px" : "20px",
top: sizeMode === "fullscreen" ? "12px" : "auto",
left: sizeMode === "fullscreen" ? "12px" : "auto",
            width: sizeMode === "normal" ? `${customSize.width}px` : SIZE_CONFIG[sizeMode].width,
            height: sizeMode === "normal" ? `${customSize.height}px` : SIZE_CONFIG[sizeMode].height,
            background: "#fff",
            border: "1px solid rgba(255,255,255,0.15)",
backdropFilter: "blur(12px)",

           // borderRadius: sizeMode === "fullscreen" ? "20px": "16px",
           borderRadius:
  sizeMode === "compact"
    ? "18px"
    : sizeMode === "fullscreen"
      ? "28px"
      : "24px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            transition: isDragging || isResizing
              ? "none"
              : "width 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), height 0.3s cubic-bezier(0.25, 0.8, 0.25, 1), opacity 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)",
            zIndex: 9999,
            transform: isDragging
              ? `translate3d(${position.x}px, ${position.y}px, 0)`
              : animateIn
                ? `translate3d(${position.x}px, ${position.y}px, 0)`
                : `translate3d(${position.x}px, ${position.y}px, 0) translateY(30px) scale(0.95)`,
            opacity: animateIn ? 1 : 0,
            willChange: isDragging || isResizing ? (isResizing ? "width, height" : "transform") : "auto",
            cursor: isDragging ? "grabbing" : isResizing ? "inherit" : "grab",
            touchAction: "none",
            userSelect: "none",
          }}
        >
          {/* (ThinkingIndicator UI moved to a dedicated component) */}
          {/* Header */}
          <div
            onMouseDown={handleMouseDown}
            style={{
              width: "100%",
              boxSizing: "border-box",
              flexShrink: 0,
              background: "linear-gradient(135deg, #0f766e, #10b981)",
              color: "#fff",
              zIndex: 10003,
              padding: "10px 12px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontWeight: "500",
              cursor: "grab"
            }}
>
            <span style={{ pointerEvents: "none", flexShrink: 0 }}>
              Medical Assistant
            </span>
            <ThinkingIndicator isThinking={isAIThinking} />

            {/* Dead-center and gap clicks pass through to the header drag surface */}
            <div
              aria-hidden
              style={{
                flex: 1,
                alignSelf: "stretch",
                minWidth: 8,
                pointerEvents: "none",
              }}
            />

            <div
              style={{
                display: "flex",
                gap: "6px",
                alignItems: "center",
                flexShrink: 0,
                pointerEvents: "none",
              }}
            >
              {/* Size Controls */}
              {sizeMode !== "compact" && (
                <>
                  {sizeMode !== "fullscreen" && (
                    <button
                      onClick={() => setSizeMode("fullscreen")}
                      title="Fullscreen"
                      style={{
                     
                        background: "rgba(255,255,255,0.08)",
                        borderTopLeftRadius: "12px",
                        backdropFilter: "blur(4px)",
                        border: "none",
                        color: "#fff",
                        cursor: "pointer",
                        padding: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "auto",
                      }}
                    >
                      <Maximize size={16} />
                    </button>
                  )}
                  {sizeMode === "fullscreen" && (
                    <button
                      onClick={() => restoreFromMaximize()}
                      title="Exit Fullscreen"
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#fff",
                        cursor: "pointer",
                        padding: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "auto",
                      }}
                    >
                      <Minimize size={16} />
                    </button>
                  )}
                  {sizeMode === "normal" && (
                    <button
                      onClick={() => setSizeMode("expanded")}
                      title="Expand"
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#fff",
                        cursor: "pointer",
                        padding: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "auto",
                      }}
                    >
                      <Maximize2 size={16} />
                    </button>
                  )}
                  {sizeMode === "expanded" && (
                    <button
                      onClick={() => setSizeMode("normal")}
                      title="Reduce"
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#fff",
                        cursor: "pointer",
                        padding: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        pointerEvents: "auto",
                      }}
                    >
                      <Minimize size={16} />
                    </button>
                  )}
                </>
              )}

              {/* Minimize to Compact */}
              <button
                onClick={() => setSizeMode(sizeMode === "compact" ? "normal" : "compact")}
                title={sizeMode === "compact" ? "Restore" : "Minimize"}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#fff",
                  cursor: "pointer",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "auto",
                }}
              >
                {sizeMode === "compact" ? <Maximize2 size={16} /> : <Minus size={16} />}
              </button>

              {/* Close */}
              <button
                onClick={() => {
                  setOpen(false);
                  setAnimateIn(false);
                  setSizeMode("normal");
                }}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#fff",
                  cursor: "pointer",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  pointerEvents: "auto",
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Resize Hit Zones (right edge, bottom edge, bottom-right corner) */}
          {sizeMode === "normal" && (
            <>
              <div
                onMouseDown={(e) => startResize("right", e)}
                onPointerDown={(e) => startResize("right", e)}
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: 12,
                  height: "100%",
                  zIndex: 10001,
                  cursor: "ew-resize",
                  background: "transparent",
                  touchAction: "none",
                }}
              />

              <div
                onMouseDown={(e) => startResize("bottom", e)}
                onPointerDown={(e) => startResize("bottom", e)}
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: 0,
                  width: "100%",
                  height: 12,
                  zIndex: 10001,
                  cursor: "ns-resize",
                  background: "transparent",
                  touchAction: "none",
                }}
              />

              <div
                onMouseDown={(e) => startResize("corner", e)}
                onPointerDown={(e) => startResize("corner", e)}
                style={{
                  position: "absolute",
                  right: 0,
                  bottom: 0,
                  width: 18,
                  height: 18,
                  zIndex: 10002,
                  cursor: "nwse-resize",
                  background: "transparent",
                  touchAction: "none",
                }}
              />
            </>
          )}

          {/* Chatbot iframe */}
          {sizeMode !== "compact" && (
           <div
              style={{
                flex: 1,
                position: "relative",
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
              }}
            >
              {isDragging && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 50,
                    background: "transparent",
                    pointerEvents: "none",
                  }}
                />
              )}
              <iframe
                src="http://localhost:5173"
                title="chatbot"
                style={{
                  flex: 1,
                  width: "100%",
                  border: "none",
                  display: "block",
                }}
              />
               {/* Visible resize grip */}
    {(sizeMode === "normal" || sizeMode === "expanded") && (
      <div
        onMouseDown={(e) => startResize("corner", e)}
        onPointerDown={(e) => startResize("corner", e)}
        style={{
          position: "absolute",
          right: 10,
          bottom: 10,
          width: 28,
          height: 28,
          zIndex: 10002,
          cursor: "nwse-resize",

          display: "flex",
          alignItems: "center",
          justifyContent: "center",

          borderRadius: "10px",

          background: "rgba(255,255,255,0.82)",
          backdropFilter: "blur(10px)",

          boxShadow: "0 2px 10px rgba(0,0,0,0.18)",

          transition: "all 0.2s ease",

          touchAction: "none",
        }}
      >
             <Grip size={15} color="#0f766e" />
              </div>

          )}
        </div>
      )}
        </div>
      )}
    </>
  );
}