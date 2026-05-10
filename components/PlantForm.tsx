"use client";

import { useEffect, useRef, useState } from "react";
import { getGenome, genomeText } from "@/lib/genome";
import FlowerSVG from "./FlowerSVG";

interface Props {
  gardenId: string;
  plantedBy?: string;
  onClose: () => void;
  onPlanted: (memory: {
    id: string;
    garden_id: string;
    title: string;
    story: string | null;
    year: string | null;
    image_url: string | null;
    planted_by: string;
    slot_index: number | null;
    created_at: string;
  }) => void;
  nextSlotIndex: number;
}

export default function PlantForm({ gardenId, plantedBy = "mom", onClose, onPlanted, nextSlotIndex }: Props) {
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [year, setYear] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showHint, setShowHint] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const hasInput = title.length > 0 || story.length > 0;
  const genome = getGenome(genomeText(title || "memory", story || undefined));

  useEffect(() => {
    if (hasInput) setShowHint(true);
  }, [hasInput]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  async function resizeImage(file: File, maxPx = 1200): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
        canvas.toBlob(b => b ? resolve(b) : reject(new Error("canvas failed")), "image/jpeg", 0.88);
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const { createBrowserSupabase } = await import("@/lib/supabase");
      const supabase = createBrowserSupabase();

      let imageUrl: string | null = null;

      // Insert memory first to get its ID
      const { data: mem, error: memErr } = await supabase
        .from("memories")
        .insert({
          garden_id: gardenId,
          title: title.trim(),
          story: story.trim() || null,
          year: year.trim() || null,
          planted_by: plantedBy,
          slot_index: nextSlotIndex,
        })
        .select()
        .single();

      if (memErr || !mem) throw new Error(memErr?.message ?? "Insert failed");

      // Upload image if provided
      if (imageFile) {
        const ext = imageFile.name.split(".").pop() ?? "jpg";
        const resized = await resizeImage(imageFile);
        const path = `${gardenId}/${mem.id}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("memory-images")
          .upload(path, resized, { contentType: "image/jpeg", upsert: true });
        if (upErr) {
          setError(`Photo upload failed: ${upErr.message}`);
        } else {
          const { data: pub } = supabase.storage.from("memory-images").getPublicUrl(path);
          imageUrl = pub.publicUrl;
          await supabase.from("memories").update({ image_url: imageUrl }).eq("id", mem.id);
        }
      }

      onPlanted({ ...mem, image_url: imageUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: "rgba(61,43,31,0.45)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl sm:rounded-2xl shadow-2xl p-6"
        style={{ background: "#faf6ed" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Live flower preview */}
        <div className="flex flex-col items-center mb-4">
          <FlowerSVG genome={genome} size={80} />
          <p
            className="text-xs mt-1 transition-opacity duration-500"
            style={{ color: "#a06050", opacity: showHint ? 1 : 0, fontFamily: "var(--font-caveat)" }}
          >
            the flower above is unique to your words ↑
          </p>
        </div>

        <h2
          className="text-xl font-semibold mb-4 text-center italic"
          style={{ color: "#3d2b1f", fontFamily: "var(--font-playfair)" }}
        >
          Plant a memory
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="A title for this memory *"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            maxLength={120}
            className="w-full rounded-lg border px-4 py-2.5 text-base focus:outline-none focus:ring-2"
            style={{ borderColor: "#c4a56e", background: "#fffdf7", color: "#3d2b1f", fontFamily: "var(--font-caveat)", fontSize: "1.05rem" }}
          />
          <textarea
            placeholder="Tell the story…"
            value={story}
            onChange={e => setStory(e.target.value)}
            rows={3}
            maxLength={1200}
            className="w-full rounded-lg border px-4 py-2.5 text-base focus:outline-none focus:ring-2 resize-none"
            style={{ borderColor: "#c4a56e", background: "#fffdf7", color: "#3d2b1f", fontFamily: "var(--font-caveat)", fontSize: "1.05rem" }}
          />
          <input
            type="text"
            placeholder="Year (optional)"
            value={year}
            onChange={e => setYear(e.target.value)}
            maxLength={10}
            className="w-full rounded-lg border px-4 py-2.5 text-base focus:outline-none focus:ring-2"
            style={{ borderColor: "#c4a56e", background: "#fffdf7", color: "#3d2b1f", fontFamily: "var(--font-caveat)", fontSize: "1.05rem" }}
          />

          <div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="text-sm underline"
              style={{ color: "#a06050" }}
            >
              {imageFile ? `📷 ${imageFile.name}` : "Add a photo (optional)"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={e => setImageFile(e.target.files?.[0] ?? null)}
            />
          </div>

          {error && <p className="text-sm" style={{ color: "#c04040" }}>{error}</p>}

          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50"
            style={{ background: "#5a9940" }}
          >
            {submitting ? "Planting…" : "Plant this memory 🌸"}
          </button>
        </form>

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
