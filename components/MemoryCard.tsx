"use client";

import { useEffect } from "react";
import { Memory } from "@/lib/supabase";
import { FlowerGenome } from "@/lib/genome";
import FlowerSVG from "./FlowerSVG";
import Image from "next/image";

interface Props {
  memory: Memory;
  genome: FlowerGenome;
  onClose: () => void;
  onDelete?: () => void;
}

export default function MemoryCard({ memory, genome, onClose, onDelete }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(61,43,31,0.45)" }}
      onClick={onClose}
    >
      <div
        className="relative max-w-sm w-full rounded-lg p-6 pt-8 shadow-2xl"
        style={{
          background: "#faf6ed",
          transform: "rotate(-1deg)",
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Washi tape decoration */}
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{
            top: -10,
            width: 64,
            height: 22,
            background: "rgba(196,165,110,0.38)",
            borderRadius: 3,
            transform: "translateX(-50%) rotate(-1.5deg)",
          }}
        />

        {/* Flower preview */}
        <div className="flex justify-center mb-3">
          <FlowerSVG genome={genome} size={54} hasImage={!!memory.image_url} />
        </div>

        {/* Photo */}
        {memory.image_url && (
          <div className="mb-4 rounded overflow-hidden relative" style={{ height: 200 }}>
            <Image
              src={memory.image_url}
              alt={memory.title}
              fill
              className="object-cover"
              sizes="384px"
            />
          </div>
        )}

        {/* Year */}
        {memory.year && (
          <p className="text-center text-sm mb-1" style={{ color: "#a06050", fontFamily: "var(--font-caveat)" }}>
            {memory.year}
          </p>
        )}

        {/* Title */}
        <h2
          className="text-2xl text-center mb-3 italic"
          style={{ color: "#3d2b1f", fontFamily: "var(--font-playfair)" }}
        >
          {memory.title}
        </h2>

        {/* Story */}
        {memory.story && (
          <p className="text-base leading-relaxed" style={{ color: "#5a4030", fontFamily: "var(--font-caveat)", fontSize: "1.1rem" }}>
            {memory.story}
          </p>
        )}

        {/* Planted by badge */}
        <p className="mt-4 text-xs text-center" style={{ color: "#a06050" }}>
          {memory.planted_by === "mom" ? "planted by you" : "planted for you"}
        </p>

        {/* Delete button */}
        {onDelete && (
          <button
            onClick={onDelete}
            className="mt-4 w-full text-sm py-1.5 rounded border transition-colors"
            style={{ color: "#a06050", borderColor: "#a06050" }}
          >
            Remove this memory
          </button>
        )}

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-xl leading-none"
          style={{ color: "#5a4030" }}
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  );
}
