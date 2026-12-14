import { normalizeDesign } from "./design";

// Body and sleeve layers share one solid selected fabric color.
export function getDressGeometry(value) {
  const design = normalizeDesign(value);
  const left =
    design.silhouette === "Straight dress"
      ? 139
      : design.silhouette === "Princess"
        ? 69
        : design.silhouette === "Wide traditional dress"
          ? 82
          : design.silhouette === "Modern embroidered dress"
            ? 116
            : 96;
  const necklines = {
    "Round neck": "M125 66 L145 55 Q150 86 180 86 Q210 86 215 55 L235 66",
    "V-neck": "M125 66 L145 55 L180 107 L215 55 L235 66",
    "Square neck": "M125 66 L148 55 L148 88 L212 88 L212 55 L235 66",
    "Off shoulder": "M116 103 Q180 119 244 103",
    "One shoulder": "M125 66 L145 55 Q184 94 242 106",
    Strapless: "M122 108 Q150 92 180 109 Q210 92 238 108",
  };
  const top = necklines[design.shoulder];
  const bare = design.shoulder === "Strapless" || design.shoulder === "Off shoulder";
  const leftTop = bare ? [116, 103] : [125, 66];
  const rightTop = design.shoulder === "One shoulder" ? [242, 106] : bare ? [244, 103] : [235, 66];
  const sleeveEnd = {
    "Short sleeves": 135,
    "Elbow sleeves": 169,
    "Three-quarter sleeves": 195,
    "Long sleeves": 221,
    "Bell sleeves": 228,
    "Puff sleeves": 153,
    Sleeveless: 0,
  }[design.sleeve];
  const sleevePaths = [];
  if (sleeveEnd) {
    const bell = design.sleeve === "Bell sleeves";
    const puff = design.sleeve === "Puff sleeves";
    for (const [x, y, mirror] of [
      [...leftTop, false],
      [...rightTop, true],
    ]) {
      // Mirror a left-side sleeve to attach to the opposite shoulder.
      const sx = mirror ? 360 - x : x;
      sleevePaths.push({
        mirror,
        cuff: puff
          ? [{ x: 90, y: sleeveEnd - 6 }, { x: 108, y: sleeveEnd - 6 }]
          : [
              { x: bell ? 43 : 89 - (sleeveEnd - 125) * 0.32, y: sleeveEnd - 14 },
              { x: bell ? 102 : 116 - (sleeveEnd - 125) * 0.23, y: sleeveEnd },
            ],
        path: puff
          ? `M${sx} ${y} Q62 ${y - 8} 76 ${sleeveEnd - 10} Q87 ${sleeveEnd + 18} 112 ${sleeveEnd} L128 111 Z`
          : `M${sx} ${y} L89 ${y + 20} L${bell ? 43 : 89 - (sleeveEnd - 125) * 0.32} ${sleeveEnd - 14} L${bell ? 102 : 116 - (sleeveEnd - 125) * 0.23} ${sleeveEnd} L128 111 Z`,
      });
    }
  }
  return {
    left,
    right: 360 - left,
    top,
    sleeveEnd,
    sleevePaths,
    body: `${top} L238 141 L221 195 L${360 - left} 425 Q180 443 ${left} 425 L139 195 L122 141 Z`,
  };
}

// Place whole motifs inside each garment panel, rather than cropping a tiled rectangle.
export function getEmbroideryPoints(value) {
  const design = normalizeDesign(value);
  const { left, right, sleevePaths } = getDressGeometry(design);
  const density = Math.min(100, Math.max(15, Number(design.density) || 50));
  const spacing = 38 - Math.round(density / 10);
  const points = [];
  const addRow = (start, end, y, size, region) => {
    const count = Math.max(1, Math.floor((end - start) / spacing) + 1);
    for (let i = 0; i < count; i++) {
      points.push({ x: count === 1 ? (start + end) / 2 : start + (end - start) * i / (count - 1), y, size, rotation: 0, region });
    }
  };
  if (design.placement !== "Hem & sleeves") {
    for (let y = 128; y <= 180; y += spacing) addRow(157, 203, y, 18, "chest");
  }
  if (design.placement === "All over") {
    for (let y = 220; y < 395; y += spacing) {
      const edge = 139 + (left - 139) * (y - 195) / 230;
      addRow(edge + 20, 340 - edge, y, 18, "skirt");
    }
  }
  if (design.placement !== "Chest & cuffs") {
    const count = Math.max(2, Math.floor((right - left - 32) / spacing) + 1);
    for (let i = 0; i < count; i++) {
      const ratio = i / (count - 1);
      points.push({ x: left + 16 + ratio * (right - left - 32), y: 411 + 18 * ratio * (1 - ratio), size: 16, rotation: 0, region: "hem" });
    }
  }
  for (const sleeve of sleevePaths) {
    const [a, b] = sleeve.cuff;
    if (!a || !b) continue;
    const width = Math.hypot(b.x - a.x, b.y - a.y);
    const size = Math.min(12, width / 2.5);
    const count = Math.max(1, Math.floor((width - size) / (size + 4)));
    const rotation = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    const place = (x, y, region) => points.push({ x: sleeve.mirror ? 360 - x : x, y, size, rotation: sleeve.mirror ? -rotation : rotation, region });
    for (let i = 0; i < count; i++) {
      const ratio = (i + 1) / (count + 1);
      place(a.x + (b.x - a.x) * ratio, a.y + (b.y - a.y) * ratio - size, "cuffs");
    }
    if (design.placement !== "Chest & cuffs") {
      const centerX = (a.x + b.x) / 2;
      const centerY = (a.y + b.y) / 2 - size;
      for (let y = 124; y < centerY - spacing / 2; y += spacing) {
        const ratio = (y - 111) / Math.max(1, centerY - 111);
        place(112 + (centerX - 112) * ratio, y, "sleeves");
      }
    }
  }
  return points;
}

export function getOrnamentPoints(value) {
  const design = normalizeDesign(value);
  const { left, right, sleeveEnd } = getDressGeometry(design);
  const count = Math.round(design.ornamentDensity / 10) + 4;
  if (design.ornamentPlacement === "Cuffs" && !sleeveEnd) return [];
  return Array.from({ length: count }, (_, i) => {
    const ratio = i / (count - 1);
    if (design.ornamentPlacement === "Waist")
      return { x: 141 + ratio * 78, y: 197 + Math.sin(ratio * Math.PI) * 8 };
    if (design.ornamentPlacement === "Hem")
      return { x: left + 8 + ratio * (right - left - 16), y: 419 };
    if (design.ornamentPlacement === "Chest")
      return { x: 155 + (i % 3) * 25, y: 120 + Math.floor(i / 3) * 18 };
    if (design.ornamentPlacement === "Cuffs")
      return {
        x:
          i < count / 2
            ? 74 + (i % Math.ceil(count / 2)) * 5
            : 265 + (i % Math.ceil(count / 2)) * 5,
        y: sleeveEnd - 10,
      };
    return {
      x: 140 + ratio * 80,
      y:
        (design.shoulder === "Off shoulder" || design.shoulder === "Strapless" ? 112 : 85) +
        Math.sin(ratio * Math.PI) * 15,
    };
  });
}
