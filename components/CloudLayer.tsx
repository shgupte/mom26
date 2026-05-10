"use client";

export default function CloudLayer() {
  const clouds = [
    { cx: 15, cy: 12, rx: 9, ry: 4, delay: 0, duration: 28 },
    { cx: 42, cy: 8,  rx: 13, ry: 5, delay: 4, duration: 34 },
    { cx: 68, cy: 14, rx: 10, ry: 4, delay: 8, duration: 30 },
    { cx: 85, cy: 9,  rx: 8,  ry: 3.5, delay: 2, duration: 26 },
    { cx: 55, cy: 18, rx: 7,  ry: 3, delay: 12, duration: 32 },
  ];

  return (
    <svg
      className="absolute inset-0 w-full pointer-events-none"
      style={{ height: "45%" }}
      viewBox="0 0 100 30"
      preserveAspectRatio="xMidYMid meet"
    >
      {clouds.map((c, i) => (
        <g key={i}>
          <ellipse
            cx={c.cx}
            cy={c.cy}
            rx={c.rx}
            ry={c.ry}
            fill="white"
            opacity={0.72}
            style={{
              animation: `cloudDrift ${c.duration}s ${c.delay}s ease-in-out infinite alternate`,
            }}
          />
          <ellipse
            cx={c.cx - c.rx * 0.3}
            cy={c.cy - c.ry * 0.7}
            rx={c.rx * 0.55}
            ry={c.ry * 0.7}
            fill="white"
            opacity={0.65}
            style={{
              animation: `cloudDrift ${c.duration}s ${c.delay}s ease-in-out infinite alternate`,
            }}
          />
        </g>
      ))}
    </svg>
  );
}
