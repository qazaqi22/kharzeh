const dressShapes = {
  "A-line": {
    outline: "M25 8 Q32 12 39 8 L45 13 L51 29 L44 32 L40 24 L48 63 Q32 68 16 63 L24 24 L20 32 L13 29 L19 13 Z",
    neckline: "M25 8 Q32 17 39 8",
    waist: "M22 34 Q32 37 42 34",
    seams: ["M25 18 L22 34 L18 61", "M39 18 L42 34 L46 61"],
  },
  Princess: {
    outline: "M25 8 Q32 12 39 8 L45 13 L51 29 L44 32 L40 24 L46 63 Q32 68 18 63 L24 24 L20 32 L13 29 L19 13 Z",
    neckline: "M25 8 Q32 17 39 8",
    waist: "M23 34 Q32 36 41 34",
    seams: ["M26 17 Q27 26 25 34 L20 62", "M38 17 Q37 26 39 34 L44 62"],
    detail: "M28 34 L32 39 L36 34",
  },
  "Straight dress": {
    outline: "M25 8 Q32 12 39 8 L45 13 L50 28 L43 31 L40 24 L43 63 Q32 66 21 63 L24 24 L21 31 L14 28 L19 13 Z",
    neckline: "M25 8 Q32 17 39 8",
    waist: "M23 35 Q32 37 41 35",
    seams: ["M25 18 L24 34 L23 61", "M39 18 L40 34 L41 61"],
  },
  "Wide traditional dress": {
    outline: "M25 8 Q32 12 39 8 L47 13 L57 30 L49 35 L43 25 L54 64 Q32 70 10 64 L21 25 L15 35 L7 30 L17 13 Z",
    neckline: "M25 8 Q32 17 39 8",
    waist: "M20 36 Q32 40 44 36",
    seams: ["M25 18 L22 36", "M39 18 L42 36"],
    panel: true,
  },
  "Modern embroidered dress": {
    outline: "M25 8 Q32 12 39 8 L44 13 L49 27 L43 31 L40 24 L46 45 L42 64 Q32 68 22 64 L18 45 L24 24 L21 31 L15 27 L20 13 Z",
    neckline: "M25 8 Q32 17 39 8",
    waist: "M22 39 Q32 43 42 39",
    seams: ["M25 18 L24 38 L22 62", "M39 18 L40 38 L42 62"],
    embroidery: true,
  },
  Mermaid: {
    outline: "M25 8 Q32 12 39 8 L45 13 L50 28 L43 31 L40 24 L38 43 Q39 51 53 64 Q32 70 11 64 Q25 51 26 43 L24 24 L21 31 L14 28 L19 13 Z",
    neckline: "M25 8 Q32 17 39 8",
    waist: "M25 36 Q32 39 39 36",
    seams: ["M25 18 L25 36", "M39 18 L39 36"],
  },
  Empire: {
    outline: "M25 8 Q32 12 39 8 L45 13 L51 29 L44 32 L40 24 L49 63 Q32 68 15 63 L24 24 L20 32 L13 29 L19 13 Z",
    neckline: "M25 8 Q32 17 39 8",
    waist: "M21 26 Q32 29 43 26",
    seams: ["M25 18 L22 26", "M39 18 L42 26"],
  },
  Kaftan: {
    outline: "M25 8 Q32 12 39 8 L48 14 L59 31 L50 36 L43 25 L45 64 L19 64 L21 25 L14 36 L5 31 L16 14 Z",
    neckline: "M25 8 Q32 17 39 8",
    waist: "M21 36 Q32 39 43 36",
    seams: ["M25 18 L22 36", "M39 18 L42 36"],
    center: true,
  },
};

export function SilhouetteIcon({ silhouette, ...props }) {
  const shape = dressShapes[silhouette] || dressShapes["A-line"];
  return (
    <svg
      viewBox="0 0 64 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d={shape.outline} fill="currentColor" fillOpacity=".045" />
      <path d={shape.neckline} strokeWidth="1.35" />
      <path d={shape.waist} strokeWidth="1.25" opacity=".9" />
      {shape.seams.map((seam) => <path key={seam} d={seam} opacity=".72" />)}
      {shape.detail && <path d={shape.detail} strokeWidth="1.25" />}
      {shape.panel && (
        <g strokeWidth="1.1">
          <path d="M25 18 L39 18 L42 34 L22 34 Z" />
          <path d="M27 22 L32 26 L37 22 M27 28 L32 32 L37 28" />
          <path d="M15 56 L49 56 M14 60 Q32 66 50 60" strokeDasharray="1.5 2.5" />
        </g>
      )}
      {shape.embroidery && (
        <g strokeWidth="1.05">
          <path d="M27 20 L32 24 L37 20 M27 26 L32 30 L37 26 M27 32 L32 36 L37 32" />
          <path d="M25 49 L28 52 L31 49 L34 52 L37 49" />
        </g>
      )}
      {shape.center && <path d="M32 17 L32 62" strokeWidth="1.15" />}
    </svg>
  );
}
