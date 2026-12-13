"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode, type TouchEvent } from "react";

/** A panel that slides up from the bottom. Drag it down, or tap outside, to close it. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: (close: () => void) => ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const { offset, dragged, handlers } = useDragDown(() => setClosing(true));
  const aboveKeyboard = useAreaAboveKeyboard();

  // A layout effect, so the field is focused during the tap that opened the sheet and the keyboard comes up.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    // Without this, opening focuses the first field the native way, and iPhones push the whole page up for the keyboard.
    element.setAttribute("autofocus", "");
    element.showModal();
    const field = element.querySelector<HTMLElement>("[data-autofocus]");
    if (field) focusInPlace(field);
    return () => element.close();
  }, []);

  useLockedPage();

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
      data-keyboard={aboveKeyboard ? true : undefined}
      onCancel={(event) => { event.preventDefault(); setClosing(true); }}
      onClick={(event) => { if (event.target === event.currentTarget && !dragged()) setClosing(true); }}
      onTouchEnd={focusTappedField}
      {...handlers}
      style={aboveKeyboard}
      className="sheet mx-auto h-full max-h-none w-full max-w-column touch-none flex-col justify-end overflow-visible bg-transparent text-label select-none open:flex [--color-card:var(--color-sheet-card)] [--color-separator:var(--color-sheet-separator)]"
    >
      {/* The shadows continue the sheet behind the keyboard, which is see-through at its edges. */}
      <div
        style={offset !== null && !closing ? { transform: `translateY(${offset}px)`, transition: "none" } : undefined}
        className="flex max-h-full touch-none flex-col gap-[18px] overflow-y-auto rounded-t-[34px] bg-sheet px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+24px)] shadow-[0_200px_var(--color-sheet),0_400px_var(--color-sheet)] in-data-keyboard:pb-3 [@media(max-height:500px)]:touch-auto"
      >
        <span className="h-[5px] w-9 shrink-0 self-center rounded-full bg-faint" />
        {children(() => setClosing(true))}
      </div>
    </dialog>
  );
}

const TYPED_FIELD = "input:not([type=radio],[type=checkbox],[type=date],[type=button]), textarea";

/**
 * Focuses a text field without the page moving. iPhones scroll the whole page up to keep
 * a focused field above the keyboard; one that is at the top of the screen as it gets focus
 * is already above it, so for that moment it is moved there. The sheet then fits itself above the keyboard.
 */
export function focusInPlace(field: HTMLElement) {
  field.style.transform = "translateY(-2000px)";
  field.focus({ preventScroll: true });
  requestAnimationFrame(() => { field.style.transform = ""; });
}

/** Tapping a text field focuses it in place, instead of the browser's way. */
function focusTappedField(event: TouchEvent<HTMLElement>) {
  const field = event.target as HTMLElement;
  if (!field.matches(TYPED_FIELD) || field === document.activeElement || (field as HTMLInputElement).disabled) return;
  event.preventDefault(); // Stops the browser focusing it.
  focusInPlace(field);
}

/** Keeps the page behind a sheet from scrolling. */
function useLockedPage() {
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = before; };
  }, []);
}

/**
 * The part of the screen above the on-screen keyboard, while it is open. iPhones
 * don't resize the page for the keyboard; they scroll it, which can hide the sheet's top.
 */
function useAreaAboveKeyboard() {
  const [area, setArea] = useState<{ top: number; height: number }>();

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      // Multiplied by the scale, so zooming in doesn't count as a keyboard.
      const open = document.documentElement.clientHeight - viewport.height * viewport.scale > 150;
      setArea(open ? { top: viewport.offsetTop, height: viewport.height } : undefined);
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, []);

  return area;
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
