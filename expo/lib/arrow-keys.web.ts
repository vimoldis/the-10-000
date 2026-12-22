import { useEffect, useRef } from "react";

/** Left and right arrow keys, unless the person is typing in a field. */
export function useArrowKeys(onLeft: () => void, onRight: () => void, enabled = true) {
  const handlers = useRef({ onLeft, onRight });
  handlers.current = { onLeft, onRight };
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (event.key === "ArrowLeft") handlers.current.onLeft();
      if (event.key === "ArrowRight") handlers.current.onRight();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}
