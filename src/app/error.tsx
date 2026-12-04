"use client";

export default function ErrorScreen({ reset }: { reset: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-title2">Couldn’t Load Your Expenses</h1>
      <p className="text-secondary">Notion may be unavailable. Try again in a moment.</p>
      <button type="button" onClick={reset} className="min-h-11 px-4 text-tint">Try Again</button>
    </div>
  );
}
