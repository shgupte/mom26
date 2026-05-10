"use client";

import { FlowerGenome } from "@/lib/genome";

interface Props {
  genome: FlowerGenome;
  size: number;
  hasImage?: boolean;
}

const r4 = (n: number) => Math.round(n * 10000) / 10000;

export default function FlowerSVG({ genome, size, hasImage = false }: Props) {
  const sz = size;
  const cy = r4(sz * 0.40);
  const cx = r4(sz / 2);

  const { hue, sat, lit, count, dist, pointed, aspect, width, opacity, jitter, double: dbl, cSize, curve, leaves } = genome;

  const outerColor = `hsl(${hue}, ${sat.toFixed(1)}%, ${lit.toFixed(1)}%)`;
  const centerOuter = `hsl(${(hue + 185) % 360}, 62%, 52%)`;
  const centerInner = hasImage
    ? `hsl(${(hue + 185) % 360}, 80%, 30%)`
    : `hsl(${(hue + 185) % 360}, 72%, 38%)`;

  const stemX2 = r4(cx + curve * sz);
  const stemY2 = r4(sz * 1.42);
  const ctrlX = r4(cx + curve * sz * 0.5);
  const ctrlY = r4(sz * 0.85);

  function petalPath(angle: number, reach: number, w: number): string {
    const rad = (angle * Math.PI) / 180;
    const tx = r4(cx + Math.cos(rad) * reach);
    const ty = r4(cy + Math.sin(rad) * reach);
    const midX = r4(cx + Math.cos(rad) * (reach * 0.55));
    const midY = r4(cy + Math.sin(rad) * (reach * 0.55));
    const perpX = r4(Math.cos(rad + Math.PI / 2) * w);
    const perpY = r4(Math.sin(rad + Math.PI / 2) * w);
    return `M ${cx} ${cy} Q ${midX + perpX} ${midY + perpY} ${tx} ${ty} Q ${midX - perpX} ${midY - perpY} ${cx} ${cy} Z`;
  }

  function leafPath(side: number): string {
    const stemProgress = 0.55;
    const lx = r4(cx + curve * sz * stemProgress);
    const ly = r4(cy + (stemY2 - cy) * stemProgress);
    const lw = r4(sz * 0.09);
    const ll = r4(sz * 0.16);
    const angle = side * 55;
    const rad = (angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return `M ${lx} ${ly} Q ${r4(lx + cos * ll * 0.6)} ${r4(ly + sin * ll * 0.6 - lw)} ${r4(lx + cos * ll)} ${r4(ly + sin * ll)} Q ${r4(lx + cos * ll * 0.4)} ${r4(ly + sin * ll * 0.4 + lw * 0.5)} ${lx} ${ly} Z`;
  }

  const outerReach = r4(dist * sz);
  const petalElements: React.ReactNode[] = [];

  if (dbl) {
    const innerReach = r4(outerReach * 0.62);
    const innerCount = Math.max(3, Math.round(count * 0.75));
    const innerC = `hsl(${(hue + 38) % 360}, ${sat.toFixed(1)}%, ${(lit - 10).toFixed(1)}%)`;
    for (let i = 0; i < innerCount; i++) {
      const angle = (360 / innerCount) * i + 20;
      const j = i % 2 === 0 ? jitter : -jitter * 0.5;
      if (pointed) {
        petalElements.push(
          <path
            key={`inner-petal-${i}`}
            d={petalPath(angle + j, innerReach, width * sz * 0.75)}
            fill={innerC}
            opacity={r4(opacity * 0.85)}
          />
        );
      } else {
        const rad = ((angle + j) * Math.PI) / 180;
        const ecx = r4(cx + Math.cos(rad) * innerReach);
        const ecy = r4(cy + Math.sin(rad) * innerReach);
        petalElements.push(
          <ellipse
            key={`inner-petal-${i}`}
            cx={ecx}
            cy={ecy}
            rx={r4(sz * 0.125 * 0.75)}
            ry={r4(sz * 0.125 * aspect * 0.75)}
            transform={`rotate(${r4(angle + j + 90)}, ${ecx}, ${ecy})`}
            fill={innerC}
            opacity={r4(opacity * 0.85)}
          />
        );
      }
    }
  }

  for (let i = 0; i < count; i++) {
    const angle = (360 / count) * i;
    const j = i % 2 === 0 ? jitter : -jitter * 0.5;
    if (pointed) {
      petalElements.push(
        <path
          key={`outer-petal-${i}`}
          d={petalPath(angle + j, outerReach, width * sz)}
          fill={outerColor}
          opacity={r4(opacity)}
        />
      );
    } else {
      const rad = ((angle + j) * Math.PI) / 180;
      const ecx = r4(cx + Math.cos(rad) * outerReach);
      const ecy = r4(cy + Math.sin(rad) * outerReach);
      petalElements.push(
        <ellipse
          key={`outer-petal-${i}`}
          cx={ecx}
          cy={ecy}
          rx={r4(sz * 0.125)}
          ry={r4(sz * 0.125 * aspect)}
          transform={`rotate(${r4(angle + j + 90)}, ${ecx}, ${ecy})`}
          fill={outerColor}
          opacity={r4(opacity)}
        />
      );
    }
  }

  return (
    <svg
      viewBox={`0 0 ${sz} ${sz * 1.5}`}
      width={sz}
      height={sz * 1.5}
      overflow="visible"
      style={{ display: "block" }}
    >
      <path
        d={`M ${cx} ${cy} Q ${ctrlX} ${ctrlY} ${stemX2} ${stemY2}`}
        stroke="#5a8840"
        strokeWidth={r4(Math.max(1.5, sz * 0.04))}
        fill="none"
        strokeLinecap="round"
      />
      <path d={leafPath(-1)} fill="#6aa840" />
      {leaves === 2 && <path d={leafPath(1)} fill="#5a8840" />}
      {petalElements}
      <circle cx={cx} cy={cy} r={r4(cSize * sz * 1.25)} fill={centerOuter} />
      <circle cx={cx} cy={cy} r={r4(cSize * sz * 0.7)} fill={centerInner} />
      {hasImage && (
        <circle cx={r4(cx + cSize * sz * 0.4)} cy={r4(cy - cSize * sz * 0.4)} r={r4(sz * 0.032)} fill="white" opacity={0.9} />
      )}
    </svg>
  );
}
