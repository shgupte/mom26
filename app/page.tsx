"use client";

import Link from "next/link";
import FlowerSVG from "@/components/FlowerSVG";
import { getGenome } from "@/lib/genome";

const demoGenome = getGenome("a garden grown with love");

export default function LandingPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16 relative overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #fde8d0 0%, #fef5e8 55%, #dff0cc 85%, #5fa838 100%)",
      }}
    >
      {/* Background flowers (decorative) */}
      <div className="absolute bottom-8 left-4 opacity-60 pointer-events-none">
        <div style={{ animation: "sway 3.8s ease-in-out infinite", transformOrigin: "bottom center" }}>
          <FlowerSVG genome={getGenome("grandmother")} size={52} />
        </div>
      </div>
      <div className="absolute bottom-12 right-6 opacity-50 pointer-events-none">
        <div style={{ animation: "sway 4.3s 0.5s ease-in-out infinite", transformOrigin: "bottom center" }}>
          <FlowerSVG genome={getGenome("laughter and light")} size={44} />
        </div>
      </div>
      <div className="absolute bottom-6 left-1/4 opacity-40 pointer-events-none">
        <div style={{ animation: "sway 3.5s 1s ease-in-out infinite", transformOrigin: "bottom center" }}>
          <FlowerSVG genome={getGenome("sunday mornings")} size={38} />
        </div>
      </div>
      <div className="absolute bottom-10 right-1/4 opacity-45 pointer-events-none">
        <div style={{ animation: "sway 4.1s 0.8s ease-in-out infinite", transformOrigin: "bottom center" }}>
          <FlowerSVG genome={getGenome("home cooked meals")} size={48} />
        </div>
      </div>

      {/* Hero content */}
      <div
        className="relative z-10 flex flex-col items-center text-center max-w-lg"
        style={{ animation: "fadeIn 0.8s ease-out" }}
      >
        {/* Demo flower */}
        <div style={{ animation: "sway 3.6s ease-in-out infinite", transformOrigin: "bottom center" }}>
          <FlowerSVG genome={demoGenome} size={96} />
        </div>

        <h1
          className="mt-6 text-5xl italic leading-tight"
          style={{ color: "#3d2b1f", fontFamily: "var(--font-playfair)" }}
        >
          Mom&apos;s Living Garden
        </h1>

        <p
          className="mt-4 text-xl leading-relaxed"
          style={{ color: "#5a4030", fontFamily: "var(--font-caveat)", fontSize: "1.35rem" }}
        >
          A garden where every flower grows from a memory —<br />
          give your mom a keepsake she can keep planting into.
        </p>

        <Link
          href="/create"
          className="mt-10 px-10 py-4 rounded-full text-white text-lg font-semibold shadow-lg transition-transform hover:scale-105 active:scale-95"
          style={{ background: "#5a9940", fontFamily: "var(--font-playfair)" }}
        >
          Plant a garden 🌻
        </Link>

        <p className="mt-6 text-sm" style={{ color: "#a06050", fontFamily: "var(--font-caveat)" }}>
          Free · No account needed · Shareable link
        </p>
      </div>
    </div>
  );
}
