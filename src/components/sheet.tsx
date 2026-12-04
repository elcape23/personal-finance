"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

/** A panel that slides up from the bottom. Drag it down, or tap outside, to close it. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: (close: () => void) => ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const { offset, dragged, handlers } = useDragDown(() => setClosing(true));

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    if (!closing) return;
    const timeout = setTimeout(onClose, 300); // Matches the .sheet transition.
    return () => clearTimeout(timeout);
  }, [closing, onClose]);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      data-closing={closing || undefined}
      onCancel={(event) => { event.preventDefault(); setClosing(true); }}
      onClick={(event) => { if (event.target === event.currentTarget && !dragged()) setClosing(true); }}
      {...handlers}
      style={offset !== null && !closing ? { transform: `translateY(${offset}px)`, transition: "none" } : undefined}
      className="sheet mx-auto mt-auto mb-0 w-full max-w-column touch-none rounded-t-[34px] bg-sheet text-label select-none [--color-card:var(--color-sheet-card)] [--color-separator:var(--color-sheet-separator)] [@media(max-height:500px)]:touch-auto"
    >
      <div className="flex flex-col gap-[18px] px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <span className="h-[5px] w-9 self-center rounded-full bg-faint" />
        {children(() => setClosing(true))}
      </div>
    </dialog>
  );
}

/** Follows a downward drag. A long or fast one calls `onRelease`; otherwise the element returns to its place. */
function useDragDown(onRelease: () => void) {
  const drag = useRef({ down: false, moved: false, startY: 0, startTime: 0, distance: 0 });
  const [offset, setOffset] = useState<number | null>(null);

  function end(event: PointerEvent<HTMLElement>) {
    const { down, moved, distance, startTime } = drag.current;
    drag.current.down = false;
    if (!down || !moved) return;
    setOffset(null);
    const speed = distance / Math.max(1, event.timeStamp - startTime);
    if (event.type !== "pointercancel" && (distance > 120 || speed > 0.6)) onRelease();
  }

  return {
    offset,
    /** Whether the last press was a drag, so the click that follows it can be ignored. */
    dragged: () => drag.current.moved,
    handlers: {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        drag.current = { down: !(event.target as Element).matches("dialog, input:not([type=radio]), select"), moved: false, startY: event.clientY, startTime: event.timeStamp, distance: 0 };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const current = drag.current;
        if (!current.down) return;
        current.distance = Math.max(0, event.clientY - current.startY);
        if (!current.moved && current.distance > 6) {
          current.moved = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        if (current.moved) setOffset(current.distance);
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}
