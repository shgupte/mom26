"use client";

import { Memory } from "@/lib/supabase";
import { getGenome, genomeText } from "@/lib/genome";
import { SLOTS } from "@/lib/slots";
import FlowerSVG from "./FlowerSVG";
import CloudLayer from "./CloudLayer";

interface Props {
  memories: Memory[];
  onFlowerClick: (memory: Memory) => void;
  onPlantClick: () => void;
  onLetterClick: () => void;
  isEdit?: boolean;
}

export default function GardenScene({ memories, onFlowerClick, onPlantClick, onLetterClick, isEdit = false }: Props) {
  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        minHeight: "100svh",
        background: "linear-gradient(180deg, #fde8d0 0%, #fef5e8 42%, #dff0cc 74%, #5fa838 100%)",
      }}
    >
      {/* Clouds */}
      <CloudLayer />

      {/* Grass layers */}
      <div className="absolute bottom-0 left-0 right-0" style={{ height: "36%" }}>
        <svg
          className="w-full h-full"
          viewBox="0 0 100 36"
          preserveAspectRatio="none"
        >
          {/* Back grass */}
          <rect x="0" y="18" width="100" height="18" fill="#4a8830" />
          {/* Mid grass */}
          <ellipse cx="50" cy="24" rx="55" ry="6" fill="#5a9940" />
          {/* Front grass */}
          <ellipse cx="50" cy="34" rx="60" ry="5" fill="#72ba50" />
        </svg>
      </div>

      {/* Flowers */}
      <div className="absolute bottom-0 left-0 right-0" style={{ height: "60%" }}>
        {memories.map((memory, idx) => {
          const slotIdx = memory.slot_index ?? idx;
          const slot = SLOTS[slotIdx % SLOTS.length];
          const genome = getGenome(genomeText(memory.title, memory.story));
          const delay = idx * 210;
          const swayDuration = 3100 + (idx % 4) * 650;

          return (
            <div
              key={memory.id}
              className="absolute"
              style={{
                left: `${slot.x}%`,
                bottom: `${slot.bottom}%`,
                transform: "translateX(-50%)",
                zIndex: slot.zIndex,
              }}
            >
              <div
                style={{
                  animation: `bloom 0.7s ${delay}ms both ease-out`,
                  transformOrigin: "bottom center",
                }}
              >
                <div
                  style={{
                    animation: `sway ${swayDuration}ms ${delay}ms ease-in-out infinite`,
                    transformOrigin: "bottom center",
                  }}
                >
                  <button
                    onClick={() => onFlowerClick(memory)}
                    className="focus:outline-none cursor-pointer block hover:scale-110 transition-transform duration-200"
                    aria-label={memory.title}
                    title={memory.title}
                  >
                    <FlowerSVG genome={genome} size={slot.size} hasImage={!!memory.image_url} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* HUD buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
        <button
          onClick={onPlantClick}
          className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-2xl transition-transform hover:scale-110 active:scale-95"
          style={{ background: "#5a9940", color: "white" }}
          title="Plant a memory"
        >
          🌱
        </button>
        <button
          onClick={onLetterClick}
          className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-2xl transition-transform hover:scale-110 active:scale-95"
          style={{ background: "#faf6ed", color: "#3d2b1f" }}
          title="Read the letter"
        >
          💌
        </button>
        {isEdit && (
          <a
            href="."
            className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-2xl transition-transform hover:scale-110 active:scale-95"
            style={{ background: "#a06050", color: "white" }}
            title="View as mom"
          >
            👁
          </a>
        )}
      </div>
    </div>
  );
}
