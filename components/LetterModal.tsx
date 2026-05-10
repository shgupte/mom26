"use client";

import { useEffect } from "react";

interface Props {
  fromName: string;
  letter: string | null;
  onClose: () => void;
}

export default function LetterModal({ fromName, letter, onClose }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  if (!letter) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(61,43,31,0.45)" }}
      onClick={onClose}
    >
      <div
        className="relative max-w-md w-full rounded-lg shadow-2xl p-8"
        style={{
          background: "#faf6ed",
          transform: "rotate(0.8deg)",
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Washi tape */}
        <div
          className="absolute left-1/2"
          style={{
            top: -10,
            width: 72,
            height: 22,
            background: "rgba(196,165,110,0.38)",
            borderRadius: 3,
            transform: "translateX(-50%) rotate(-2deg)",
          }}
        />

        <p
          className="text-sm mb-4"
          style={{ color: "#a06050", fontFamily: "var(--font-caveat)" }}
        >
          💌 a note from {fromName}
        </p>

        <p
          className="leading-relaxed whitespace-pre-wrap"
          style={{
            color: "#3d2b1f",
            fontFamily: "var(--font-caveat)",
            fontSize: "1.25rem",
            lineHeight: 1.6,
          }}
        >
          {letter}
        </p>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-xl"
          style={{ color: "#5a4030" }}
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  );
}
