import { useId } from "react";
import { normalizeDesign } from "@/lib/tiraz/design";
import { getDressGeometry, getEmbroideryPoints, getOrnamentPoints } from "@/lib/tiraz/preview";
import { ShawlPreview } from "./ShawlPreview";
export function Motif({ pattern = "Cypress", ...props }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      {pattern === "Cypress" ? (
        <>
          <path d="M20 2 8 14h7L6 24h10L10 32h20l-6-8h10L25 14h7L20 2ZM20 32v6" />
          <path d="m14 14 6 6 6-6M13 24l7 7 7-7" />
        </>
      ) : pattern === "Diamonds" ? (
        <>
          <path d="m20 2 18 18-18 18L2 20 20 2Zm0 8 10 10-10 10-10-10 10-10Z" />
          <path d="M20 2v8m18 10H30M20 38v-8M2 20h8" />
        </>
      ) : (
        <>
          <path d="m20 2 5 9 10-6-6 10 9 5-9 5 6 10-10-6-5 9-5-9-10 6 6-10-9-5 9-5-6-10 10 6 5-9Z" />
          <path d="m20 12 8 8-8 8-8-8 8-8Z" />
        </>
      )}
    </svg>
  );
}
export function DressPreview({ design: value, view = "front" }) {
  const chosen = normalizeDesign(value);
  const back = view === "back";
  // The back of every neckline style reads as a simple round back neck.
  const design =
    back && ["V-neck", "Square neck"].includes(chosen.shoulder)
      ? { ...chosen, shoulder: "Round neck" }
      : chosen;
  const id = useId().replaceAll(":", "");
  const { left, right, body, sleevePaths } = getDressGeometry(design);
  const count = Math.max(2, Math.round(design.density / 13));
  const embroideryPoints = getEmbroideryPoints(design).filter(
    (p) => !back || p.region !== "chest",
  );
  const ornamentPoints =
    back && ["Chest", "Neckline"].includes(design.ornamentPlacement)
      ? []
      : getOrnamentPoints(design);
  const sleeveLayers = (props) =>
    sleevePaths.map((s, i) => (
      <path
        key={i}
        d={s.path}
        transform={s.mirror ? "translate(360 0) scale(-1 1)" : undefined}
        {...props}
      />
    ));
  return (
    <svg
      viewBox="0 -18 360 488"
      role="img"
      aria-label={`${design.color} ${design.fabric} ${design.silhouette}, ${design.shoulder}, ${design.sleeve}${design.hasShawl ? `, ${design.shawlStyle}` : ""}${design.goldCoins ? ", gold coins" : ""}${design.beads ? ", beads" : ""}`}
      className={`dress-illustration swatch-${design.color}`}
      data-view={view}
    >
      <defs>
        <pattern id={`${id}-weave`} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0H4M0 0V4" stroke="var(--foreground)" strokeWidth=".2" opacity=".08" />
        </pattern>
        <clipPath id={`${id}-clip`}>
          <path d={body} />
          {sleeveLayers({})}
        </clipPath>
        <pattern
          id={`${id}-embroidery`}
          width={40 - count * 2}
          height={40 - count * 2}
          patternUnits="userSpaceOnUse"
        >
          <g className={`swatch-${design.embroideryColor}`} color="var(--swatch-color)">
            <Motif pattern={design.pattern} width={31 - count} height={31 - count} />
          </g>
        </pattern>
      </defs>
      <ellipse cx="180" cy="448" rx="104" ry="6" fill="var(--wine)" opacity=".06" />
      <path d="M180 24V12m0 12-42 25h84l-42-25" fill="none" stroke="var(--gold)" strokeWidth="2" />
      <g
        className="dress-fabric"
        fill="var(--swatch-color)"
        stroke="var(--muted-foreground)"
        strokeWidth="1"
      >
        {sleeveLayers({})}
        <path d={body} />
      </g>
      {(design.fabric === "Linen" || design.fabric === "Cotton") && (
        <g fill={`url(#${id}-weave)`}>
          {sleeveLayers({})}
          <path d={body} />
        </g>
      )}
      <g className={`embroidery-layer swatch-${design.embroideryColor}`} color="var(--swatch-color)">
        {embroideryPoints.map(({ x, y, size, rotation, region }, i) => (
          <g key={i} data-region={region} transform={`translate(${x} ${y}) rotate(${rotation})`}>
            <Motif pattern={design.pattern} x={-size / 2} y={-size / 2} width={size} height={size} />
          </g>
        ))}
      </g>
      <g fill="none" stroke="var(--muted-foreground)" opacity=".22" strokeWidth="1">
        <path
          d={`M150 197 Q142 300 ${left + 24} 428M210 197 Q218 300 ${right - 24} 428M170 207l-8 222M190 207l8 222M139 195q41 14 82 0`}
        />
      </g>
      {back && (
        <path d="M180 92V430" fill="none" stroke="var(--muted-foreground)" strokeWidth="1" opacity=".35" strokeDasharray="3 4" />
      )}
      {design.silhouette === "Princess" && (
        <path d="M138 190q42 18 84 0" fill="none" stroke="var(--gold)" strokeWidth="3" />
      )}
      <ShawlPreview design={design} embroideryId={`${id}-embroidery`} />
      {(design.goldCoins || design.beads) && (
        <g className="ornament-layer">
          {ornamentPoints.map(({ x, y }, i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              {design.goldCoins && (
                <g fill="var(--gold)" stroke="var(--wine)" strokeWidth=".6">
                  <path d="M0 -3v4" />
                  <circle cy="5" r="4" />
                  <circle cy="5" r="2.2" fill="none" />
                  <path d="M-1 5h2M0 4v2" />
                </g>
              )}
              {design.beads && (
                <g fill="var(--primary)" stroke="var(--gold)" strokeWidth=".6">
                  <circle cx={design.goldCoins ? 6 : 0} cy="1" r="2.2" />
                  <circle cx={design.goldCoins ? 6 : 0} cy="6" r="1.7" />
                </g>
              )}
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
