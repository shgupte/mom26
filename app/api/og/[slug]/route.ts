import { NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { getGenome, genomeText } from "@/lib/genome";

interface Params {
  params: Promise<{ slug: string }>;
}

// Returns a simple SVG as the OG image — no canvas dependency needed
export async function GET(req: NextRequest, { params }: Params) {
  const { slug } = await params;
  const supabase = await createServerSupabase();

  const { data: garden } = await supabase
    .from("gardens")
    .select("mom_name, your_name, id")
    .eq("slug", slug)
    .single();

  const { data: memories } = garden
    ? await supabase
        .from("memories")
        .select("title, story")
        .eq("garden_id", garden.id)
        .limit(7)
    : { data: [] };

  const title = garden ? `${garden.mom_name}'s Living Garden` : "A Living Garden";
  const sub = garden ? " ": "memories grown into flowers";
  const count = memories?.length ?? 0;

  // Build mini flower SVGs for the OG image
  const flowerSvgs = (memories ?? []).map((m, i) => {
    const genome = getGenome(genomeText(m.title, m.story));
    const x = 80 + i * 90;
    const y = 200;
    const hsl = `hsl(${genome.hue},${genome.sat.toFixed(0)}%,${genome.lit.toFixed(0)}%)`;
    const cHsl = `hsl(${(genome.hue + 185) % 360},62%,52%)`;
    const r = 22 * genome.dist;
    const petals = Array.from({ length: genome.count }, (_, p) => {
      const angle = (360 / genome.count) * p * (Math.PI / 180);
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * 0.45).toFixed(1)}" fill="${hsl}" opacity="${genome.opacity.toFixed(2)}"/>`;
    }).join("");
    return `
      <line x1="${x}" y1="${y}" x2="${x + genome.curve * 30}" y2="${y + 50}" stroke="#5a8840" stroke-width="2.5" stroke-linecap="round"/>
      ${petals}
      <circle cx="${x}" cy="${y}" r="${(genome.cSize * 30).toFixed(1)}" fill="${cHsl}"/>
    `;
  }).join("");

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fde8d0"/>
      <stop offset="55%" stop-color="#fef5e8"/>
      <stop offset="85%" stop-color="#dff0cc"/>
      <stop offset="100%" stop-color="#5fa838"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#sky)"/>
  <ellipse cx="600" cy="580" rx="650" ry="80" fill="#72ba50"/>
  <ellipse cx="600" cy="600" rx="650" ry="60" fill="#5fa838"/>
  <text x="600" y="80" text-anchor="middle" font-family="Georgia,serif" font-size="52" font-style="italic" fill="#3d2b1f">${escXml(title)}</text>
  <text x="600" y="130" text-anchor="middle" font-family="Georgia,serif" font-size="28" fill="#5a4030">${escXml(sub)}</text>
  <text x="600" y="170" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="#a06050">${count} ${count === 1 ? "memory" : "memories"} in bloom</text>
  <g transform="translate(0, 60)">${flowerSvgs}</g>
</svg>`.trim();

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

function escXml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
