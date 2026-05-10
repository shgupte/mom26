"use client";

import { useState, useEffect } from "react";
import { Garden, Memory } from "@/lib/supabase";
import { getGenome, genomeText } from "@/lib/genome";
import { SLOTS } from "@/lib/slots";
import FlowerSVG from "@/components/FlowerSVG";
import GardenScene from "@/components/GardenScene";
import MemoryCard from "@/components/MemoryCard";
import PlantForm from "@/components/PlantForm";
import LetterModal from "@/components/LetterModal";

interface Props {
  garden: Garden;
  initialMemories: Memory[];
  editToken: string;
}

export default function EditClient({ garden, initialMemories, editToken }: Props) {
  const [memories, setMemories] = useState<Memory[]>(initialMemories);
  const [selected, setSelected] = useState<Memory | null>(null);
  const [showPlant, setShowPlant] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [copiedView, setCopiedView] = useState(false);
  const [copiedEdit, setCopiedEdit] = useState(false);
  const [showPanel, setShowPanel] = useState(true);

  // Persist token to localStorage so the user can bookmark /edit without ?key
  useEffect(() => {
    try {
      const map = JSON.parse(localStorage.getItem("ownedGardens") ?? "{}") as Record<string, string>;
      map[garden.slug] = editToken;
      localStorage.setItem("ownedGardens", JSON.stringify(map));
    } catch { /* ignore */ }
  }, [garden.slug, editToken]);

  const viewUrl = `/garden/${garden.slug}`;
  const editUrl = `/garden/${garden.slug}/edit?key=${editToken}`;

  async function handleDelete(memId: string) {
    const { createBrowserSupabase } = await import("@/lib/supabase");
    const supabase = createBrowserSupabase();
    await supabase.from("memories").delete().eq("id", memId);
    setMemories(prev => prev.filter(m => m.id !== memId));
    setSelected(null);
  }

  function handlePlanted(newMemory: Memory) {
    setMemories(prev => [...prev, newMemory]);
    setShowPlant(false);
  }

  async function copy(url: string, which: "view" | "edit") {
    await navigator.clipboard.writeText(`${window.location.origin}${url}`);
    if (which === "view") {
      setCopiedView(true);
      setTimeout(() => setCopiedView(false), 2000);
    } else {
      setCopiedEdit(true);
      setTimeout(() => setCopiedEdit(false), 2000);
    }
  }

  return (
    <div className="relative">
      <GardenScene
        memories={memories}
        onFlowerClick={setSelected}
        onPlantClick={() => setShowPlant(true)}
        onLetterClick={() => setShowLetter(true)}
        isEdit={true}
      />

      {/* Creator control panel */}
      <div
        className="fixed top-4 left-4 z-40 max-w-xs w-full rounded-2xl shadow-xl overflow-hidden"
        style={{ background: "#faf6ed" }}
      >
        <button
          className="w-full px-4 py-3 flex items-center justify-between text-sm font-semibold"
          style={{ color: "#3d2b1f", fontFamily: "var(--font-playfair)" }}
          onClick={() => setShowPanel(p => !p)}
        >
          <span>🌻 {garden.mom_name}&apos;s garden</span>
          <span>{showPanel ? "▲" : "▼"}</span>
        </button>

        {showPanel && (
          <div className="px-4 pb-4 space-y-3 border-t" style={{ borderColor: "#e8d8c0" }}>
            <p className="text-xs mt-3" style={{ color: "#5a4030" }}>
              {memories.length} {memories.length === 1 ? "memory" : "memories"} planted
            </p>

            {/* Share link for mom */}
            <div>
              <p className="text-xs mb-1 font-semibold" style={{ color: "#a06050" }}>
                Send to {garden.mom_name} 💌
              </p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={viewUrl}
                  className="flex-1 rounded border px-2 py-1.5 text-xs truncate"
                  style={{ borderColor: "#c4a56e", background: "#fffdf7", color: "#3d2b1f" }}
                />
                <button
                  onClick={() => copy(viewUrl, "view")}
                  className="px-3 py-1.5 rounded text-xs text-white font-semibold shrink-0"
                  style={{ background: "#5a9940" }}
                >
                  {copiedView ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Edit link to bookmark */}
            <div>
              <p className="text-xs mb-1 font-semibold" style={{ color: "#a06050" }}>
                Your edit link — bookmark this 🔖
              </p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={editUrl}
                  className="flex-1 rounded border px-2 py-1.5 text-xs truncate"
                  style={{ borderColor: "#c4a56e", background: "#fffdf7", color: "#3d2b1f" }}
                />
                <button
                  onClick={() => copy(editUrl, "edit")}
                  className="px-3 py-1.5 rounded text-xs text-white font-semibold shrink-0"
                  style={{ background: "#a06050" }}
                >
                  {copiedEdit ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Memory list */}
            <div className="max-h-44 overflow-y-auto space-y-1.5">
              {memories.length === 0 && (
                <p className="text-xs italic" style={{ color: "#a06050" }}>
                  No memories yet — click 🌱 to plant the first one!
                </p>
              )}
              {memories.map((m, idx) => {
                const slot = SLOTS[m.slot_index ?? idx] ?? SLOTS[0];
                const genome = getGenome(genomeText(m.title, m.story));
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelected(m)}
                    className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-amber-50 transition-colors"
                  >
                    <FlowerSVG genome={genome} size={slot.size * 0.4} hasImage={!!m.image_url} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "#3d2b1f", fontFamily: "var(--font-playfair)" }}>
                        {m.title}
                      </p>
                      {m.year && (
                        <p className="text-xs" style={{ color: "#a06050", fontFamily: "var(--font-caveat)" }}>{m.year}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setShowPlant(true)}
              className="w-full py-2 rounded-lg text-sm text-white font-semibold"
              style={{ background: "#5a9940" }}
            >
              + Add a memory
            </button>
          </div>
        )}
      </div>

      {selected && (
        <MemoryCard
          memory={selected}
          genome={getGenome(genomeText(selected.title, selected.story))}
          onClose={() => setSelected(null)}
          onDelete={selected.planted_by !== "mom" ? () => handleDelete(selected.id) : undefined}
        />
      )}

      {showPlant && (
        <PlantForm
          gardenId={garden.id}
          plantedBy="gift-giver"
          onClose={() => setShowPlant(false)}
          onPlanted={handlePlanted}
          nextSlotIndex={memories.length}
        />
      )}

      {showLetter && (
        <LetterModal
          fromName={garden.your_name}
          letter={garden.letter}
          onClose={() => setShowLetter(false)}
        />
      )}
    </div>
  );
}
