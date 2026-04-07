import { BELT_HEX } from "@/lib/constants";

interface BeltBadgeProps {
  belt: string;
  stripes?: number;
  size?: "sm" | "md" | "lg";
}

export function BeltBadge({ belt, stripes = 0, size = "md" }: BeltBadgeProps) {
  const color = BELT_HEX[belt] || "#ccc";
  const isLight = belt === "White";

  const dims = {
    sm: { width: 52, height: 14, r: 4 },
    md: { width: 72, height: 18, r: 5 },
    lg: { width: 100, height: 24, r: 6 },
  }[size];

  const stripW = {
    sm: 6,
    md: 8,
    lg: 11,
  }[size];

  const stripeMarkWidth = {
    sm: 2,
    md: 2.5,
    lg: 3.5,
  }[size];

  const stripeMarkGap = {
    sm: 3,
    md: 4,
    lg: 5,
  }[size];

  const numStripes = Math.max(0, Math.min(4, stripes));

  const totalStripeMarksWidth = numStripes * stripeMarkWidth + (numStripes - 1) * stripeMarkGap;
  const stripeStartX = dims.width - stripW - 1 - totalStripeMarksWidth - 4;

  return (
    <svg
      width={dims.width}
      height={dims.height}
      viewBox={`0 0 ${dims.width} ${dims.height}`}
      aria-label={`${belt} belt${numStripes ? `, ${numStripes} stripe${numStripes !== 1 ? "s" : ""}` : ""}`}
      style={{ display: "inline-block", verticalAlign: "middle" }}
    >
      <rect
        x={0}
        y={0}
        width={dims.width}
        height={dims.height}
        rx={dims.r}
        fill={color}
        stroke={isLight ? "#ccc" : "rgba(0,0,0,0.18)"}
        strokeWidth={1}
      />
      <rect
        x={dims.width - stripW - 1}
        y={1}
        width={stripW}
        height={dims.height - 2}
        rx={dims.r - 1}
        fill="rgba(0,0,0,0.22)"
      />
      {numStripes > 0 &&
        Array.from({ length: numStripes }).map((_, i) => (
          <rect
            key={i}
            x={stripeStartX + i * (stripeMarkWidth + stripeMarkGap)}
            y={dims.height * 0.2}
            width={stripeMarkWidth}
            height={dims.height * 0.6}
            rx={1}
            fill="rgba(255,255,255,0.85)"
          />
        ))}
    </svg>
  );
}
