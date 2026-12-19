import { useEffect } from "react";

/**
 * A pressed control dips toward the pointer. The press rule in index.css scales a control to
 * 0.97 about its transform origin; left at the centre, the shrunken box pulls 1.5% in from
 * every edge, so a press that began there ends outside the control and its release is dropped
 * (a 344px-wide link lost presses within 5px of its edge). The origin is set where the press
 * began, so that point stays inside the box wherever it was. A keyboard press sets no origin
 * and keeps the centre. The origin stays after the release: nothing transforms a control at
 * rest, so it is never seen.
 */
export const PressOrigin = () => {
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const control = (event.target as Element | null)?.closest?.("a, button");
      if (!(control instanceof HTMLElement) || control.matches(":disabled, [aria-disabled='true']")) return;
      const box = control.getBoundingClientRect();
      control.style.transformOrigin = `${event.clientX - box.left}px ${event.clientY - box.top}px`;
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return null;
};
