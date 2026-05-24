import { useCallback, useEffect, useRef } from "react";

const DRAG_TARGET_SELECTOR = "button, input, textarea, a, select, [role='button']";

function isInteractiveDragTarget(target) {
  return target?.closest?.(DRAG_TARGET_SELECTOR);
}

export default function Layout({ children }) {
  const isDraggingRef = useRef(false);
  const containerRef = useRef(null);
  const rafIdRef = useRef(null);
  const pendingDragMoveRef = useRef(null);

  const postToParent = useCallback((payload) => {
    if (typeof window !== "undefined" && window.parent !== window) {
      window.parent.postMessage(payload, "*");
    }
  }, []);

  const handleMouseMove = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;

      // Batch mousemove messages using RAF for smoother dragging
      pendingDragMoveRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
      };

      if (rafIdRef.current !== null) return;

      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const pending = pendingDragMoveRef.current;
        if (!pending || !isDraggingRef.current) return;

        postToParent({
          type: "DRAG_MOVE",
          clientX: pending.clientX,
          clientY: pending.clientY,
        });
      });
    },
    [postToParent]
  );

  const handleMouseUp = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;

    // Clear any pending RAF
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    postToParent({ type: "DRAG_END" });
    window.removeEventListener("mousemove", handleMouseMove, false);
    window.removeEventListener("mouseup", handleMouseUp, false);
  }, [handleMouseMove, postToParent]);

  const handleMouseDown = useCallback(
    (e) => {
      // Only allow left-click, and skip if target is interactive
      if (e.button !== 0) return;
      if (isInteractiveDragTarget(e.target)) return;

      // Prevent default drag behavior
      e.preventDefault();

      isDraggingRef.current = true;
      postToParent({
        type: "DRAG_START",
        clientX: e.clientX,
        clientY: e.clientY,
      });

      // Use capture phase and explicit false for consistency
      window.addEventListener("mousemove", handleMouseMove, false);
      window.addEventListener("mouseup", handleMouseUp, false);
    },
    [handleMouseMove, handleMouseUp, postToParent]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Use capture phase to ensure we catch mousedown before nested elements consume it
    // This allows dragging from any part of the layout, including nested content
    container.addEventListener("mousedown", handleMouseDown, true);

    return () => {
      container.removeEventListener("mousedown", handleMouseDown, true);
      isDraggingRef.current = false;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      window.removeEventListener("mousemove", handleMouseMove, false);
      window.removeEventListener("mouseup", handleMouseUp, false);
    };
  }, [handleMouseDown, handleMouseMove, handleMouseUp]);

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-background text-foreground"
      style={{ 
        minHeight: "100%",
        touchAction: "none",
        WebkitUserSelect: "none",
        userSelect: "none"
      }}
    >
      {children}
    </div>
  );
}
