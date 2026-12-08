import { resolveShawlColor, resolveDressColor } from "@/lib/tiraz/design";

export function ShawlPreview({ design, embroideryId }) {
  if (!design.hasShawl) return null;
  const long = design.shawlLength === "Long shawl";
  const end = long ? 425 : 205;
  const outer = long ? 105 : 119;
  const inner = long ? 145 : 151;
  const path = `M153 22 C151 -5 164 -15 180 -15 C196 -15 209 -5 207 22
    C212 58 231 85 ${360 - outer} ${end}
    Q${360 - (outer + inner) / 2} ${end + 8} ${360 - inner} ${end}
    C205 125 205 55 197 21 C195 -1 165 -1 163 21
    C155 55 155 125 ${inner} ${end}
    Q${(outer + inner) / 2} ${end + 8} ${outer} ${end}
    C129 85 148 58 153 22 Z`;
  return (
    <g className="shawl-layer">
      <ellipse cx="180" cy="8" rx="18" ry="23" fill="#d5c7b3" stroke="var(--muted-foreground)" strokeWidth="0.7" />
      <path d={path} fill={resolveShawlColor(design)} fillOpacity={design.shawlFabric === "Chiffon" ? 0.86 : 1} stroke="var(--muted-foreground)" strokeWidth="1" />
      <path d={`M157 22 Q143 90 ${outer + 12} ${end - 5} M203 22 Q217 90 ${360 - outer - 12} ${end - 5}`} fill="none" stroke="var(--muted-foreground)" opacity="0.25" />
      {design.shawlTrim === "Tatreez edge" && (
        <g fill="none" stroke={resolveDressColor(design.embroideryColor)}>
          <path d={path} strokeWidth="2" />
          <path d={path} strokeWidth="6" strokeDasharray="2 5" />
        </g>
      )}
      {design.shawlTrim === "Gold coin edge" && (
        <g fill="#d9ad43" stroke="#94701f" strokeWidth="0.8">
          {Array.from({ length: 6 }, (_, i) => {
            const x = outer + (inner - outer) * i / 5;
            const y = end + 7 + 4 * Math.sin(Math.PI * i / 5);
            return <g key={i}><circle cx={x} cy={y} r="3" /><circle cx={360 - x} cy={y} r="3" /></g>;
          })}
        </g>
      )}
      {design.shawlTrim === "Fringe" && (
        <g stroke="var(--gold)" strokeWidth="1.5">
          {Array.from({ length: 8 }, (_, i) => {
            const x = outer + (inner - outer) * i / 7;
            return <path key={i} d={`M${x} ${end + 2} v12 M${360 - x} ${end + 2} v12`} />;
          })}
        </g>
      )}
    </g>
  );
}
