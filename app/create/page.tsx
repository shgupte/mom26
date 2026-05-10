"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);
}

function saveOwnedGarden(slug: string, token: string) {
  try {
    const map = JSON.parse(localStorage.getItem("ownedGardens") ?? "{}") as Record<string, string>;
    map[slug] = token;
    localStorage.setItem("ownedGardens", JSON.stringify(map));
  } catch { /* localStorage unavailable */ }
}

export default function CreatePage() {
  const router = useRouter();
  const [momName, setMomName] = useState("");
  const [yourName, setYourName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [letter, setLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleMomNameChange(val: string) {
    setMomName(val);
    if (!slugEdited) {
      const year = new Date().getFullYear();
      setSlug(slugify(`for ${val} ${year}`));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!momName.trim() || !yourName.trim() || !slug.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const { createBrowserSupabase } = await import("@/lib/supabase");
      const supabase = createBrowserSupabase();

      const { data: garden, error: gardenErr } = await supabase
        .from("gardens")
        .insert({
          slug: slug.trim(),
          mom_name: momName.trim(),
          your_name: yourName.trim(),
          letter: letter.trim() || null,
        })
        .select()
        .single();

      if (gardenErr) {
        if (gardenErr.code === "23505") {
          throw new Error("That URL is already taken — try a different one.");
        }
        throw new Error(gardenErr.message);
      }

      saveOwnedGarden(garden.slug, garden.edit_token);
      router.push(`/garden/${garden.slug}/edit?key=${garden.edit_token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle = {
    borderColor: "#c4a56e",
    background: "#fffdf7",
    color: "#3d2b1f",
    fontFamily: "var(--font-caveat)",
    fontSize: "1.1rem",
  } as React.CSSProperties;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ background: "linear-gradient(180deg, #fde8d0 0%, #fef5e8 60%, #dff0cc 100%)" }}
    >
      <div
        className="w-full max-w-lg rounded-2xl shadow-xl p-8"
        style={{ background: "#faf6ed" }}
      >
        {/* Washi tape */}
        <div
          className="mx-auto mb-6"
          style={{
            width: 80,
            height: 22,
            background: "rgba(196,165,110,0.38)",
            borderRadius: 4,
            transform: "rotate(-1.5deg)",
          }}
        />

        <h1
          className="text-3xl italic text-center mb-2"
          style={{ color: "#3d2b1f", fontFamily: "var(--font-playfair)" }}
        >
          Create a garden
        </h1>
        <p
          className="text-center mb-8"
          style={{ color: "#5a4030", fontFamily: "var(--font-caveat)", fontSize: "1.1rem" }}
        >
          You&apos;ll get a link to share with your mom after planting the first memories.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1" style={{ color: "#a06050" }}>Her name *</label>
            <input
              type="text"
              placeholder="e.g. Margaret"
              value={momName}
              onChange={e => handleMomNameChange(e.target.value)}
              required
              maxLength={60}
              className="w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-sm mb-1" style={{ color: "#a06050" }}>Your name *</label>
            <input
              type="text"
              placeholder="e.g. Sarah"
              value={yourName}
              onChange={e => setYourName(e.target.value)}
              required
              maxLength={60}
              className="w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2"
              style={inputStyle}
            />
          </div>

          <div>
            <label className="block text-sm mb-1" style={{ color: "#a06050" }}>
              Garden URL slug *
            </label>
            <div className="flex items-center gap-2">
              <span className="text-sm shrink-0" style={{ color: "#a06050" }}>/garden/</span>
              <input
                type="text"
                placeholder="for-margaret-2025"
                value={slug}
                onChange={e => { setSlug(slugify(e.target.value)); setSlugEdited(true); }}
                required
                maxLength={50}
                pattern="[a-z0-9-]+"
                className="flex-1 rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1" style={{ color: "#a06050" }}>
              A note for her 💌 <span className="opacity-60">(optional)</span>
            </label>
            <textarea
              placeholder="Write her a letter… she can read it by pressing 💌 in the garden."
              value={letter}
              onChange={e => setLetter(e.target.value)}
              rows={5}
              maxLength={2000}
              className="w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 resize-none"
              style={{ ...inputStyle, fontSize: "1.05rem" }}
            />
          </div>

          {error && <p className="text-sm" style={{ color: "#c04040" }}>{error}</p>}

          <button
            type="submit"
            disabled={submitting || !momName.trim() || !yourName.trim() || !slug.trim()}
            className="w-full py-3 rounded-lg font-semibold text-white transition-opacity disabled:opacity-50"
            style={{ background: "#5a9940", fontFamily: "var(--font-playfair)" }}
          >
            {submitting ? "Creating…" : "Start planting 🌱"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm">
          <Link href="/" style={{ color: "#a06050" }}>← Back</Link>
        </p>
      </div>
    </div>
  );
}
