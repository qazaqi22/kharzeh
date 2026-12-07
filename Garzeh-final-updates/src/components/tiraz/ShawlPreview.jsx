export function ShawlPreview({ design, embroideryId }) {
  if (!design.hasShawl) return null;
  const end = design.shawlLength === "Long shawl" ? 365 : 235;
  const head = design.shawlStyle === "Head shawl";
  const single = design.shawlStyle === "Over one shoulder";
  const path = head
    ? `M135 68 Q120 -3 180 1 Q240 -3 225 68 L265 ${end} L220 ${end - 12} L205 90 Q180 62 155 90 L140 ${end - 12} L95 ${end} Z`
    : single
      ? `M215 58 L248 79 Q242 174 274 ${end} L227 ${end + 6} Q216 176 210 89 Z`
      : `M122 67 Q180 134 238 67 L256 100 Q180 149 104 100 L87 ${end} L127 ${end + 8} L146 125 Q180 149 214 125 L233 ${end + 8} L273 ${end} Z`;
  return (
    <g className={`shawl-layer swatch-${design.shawlColor}`}>
      <path
        d={path}
        fill="var(--swatch-color)"
        fillOpacity={design.shawlFabric === "Chiffon" ? 0.72 : 1}
        stroke="var(--muted-foreground)"
        strokeWidth="1"
      />
      {design.shawlTrim === "Tatreez edge" && (
        <path d={path} fill="none" stroke={`url(#${embroideryId})`} strokeWidth="10" />
      )}
      {design.shawlTrim === "Fringe" && (
        <g stroke="var(--gold)" strokeWidth="1.5">
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={`M${head ? 97 + i * 6 : single ? 229 + i * 6 : 88 + i * 5} ${end} v14 ${!single ? `M${head ? 223 + i * 6 : 234 + i * 5} ${end} v14` : ""}`}
            />
          ))}
        </g>
      )}
    </g>
  );
}
