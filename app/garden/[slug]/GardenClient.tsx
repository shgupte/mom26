"use client";

import { useState } from "react";
import { Garden, Memory } from "@/lib/supabase";
import { getGenome, genomeText } from "@/lib/genome";
import GardenScene from "@/components/GardenScene";
import MemoryCard from "@/components/MemoryCard";
import PlantForm from "@/components/PlantForm";
import LetterModal from "@/components/LetterModal";

interface Props {
  garden: Garden;
  initialMemories: Memory[];
  isEdit: boolean;
}

export default function GardenClient({ garden, initialMemories, isEdit }: Props) {
  const [memories, setMemories] = useState<Memory[]>(initialMemories);
  const [selected, setSelected] = useState<Memory | null>(null);
  const [showPlant, setShowPlant] = useState(false);
  const [showLetter, setShowLetter] = useState(false);

  function handlePlanted(newMemory: Memory) {
    setMemories(prev => [...prev, newMemory]);
    setShowPlant(false);
  }

  return (
    <>
      <GardenScene
        memories={memories}
        onFlowerClick={setSelected}
        onPlantClick={() => setShowPlant(true)}
        onLetterClick={() => setShowLetter(true)}
        isEdit={isEdit}
      />

      {selected && (
        <MemoryCard
          memory={selected}
          genome={getGenome(genomeText(selected.title, selected.story))}
          onClose={() => setSelected(null)}
        />
      )}

      {showPlant && (
        <PlantForm
          gardenId={garden.id}
          plantedBy="mom"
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
    </>
  );
}
