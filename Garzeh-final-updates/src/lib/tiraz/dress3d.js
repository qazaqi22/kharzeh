import { normalizeDesign, dressColors, resolveDressColor, resolveShawlColor } from "./design";

export const DRESS_COLORS_HEX = { ...dressColors };

export const EMBROIDERY_COLORS_HEX = {
  burgundy: "#7a1f32",
  gold: "#c8a24b",
  ivory: "#f2ece0",
  olive: "#556634",
  black: "#1b1918",
};

export const FABRIC_PROPS = {
  Silk: { roughness: 0.28, metalness: 0.08, sheen: 0.95, sheenRoughness: 0.25, clearcoat: 0.16, opacity: 1 },
  Satin: { roughness: 0.16, metalness: 0.12, sheen: 0.75, sheenRoughness: 0.2, clearcoat: 0.25, opacity: 1 },
  Chiffon: { roughness: 0.55, metalness: 0.0, sheen: 0.35, sheenRoughness: 0.6, clearcoat: 0.0, opacity: 0.86 },
  Velvet: { roughness: 0.88, metalness: 0.02, sheen: 1.0, sheenRoughness: 0.45, clearcoat: 0.0, opacity: 1 },
  Linen: { roughness: 0.86, metalness: 0.0, sheen: 0.12, sheenRoughness: 0.85, clearcoat: 0.0, opacity: 1 },
  Cotton: { roughness: 0.74, metalness: 0.0, sheen: 0.18, sheenRoughness: 0.75, clearcoat: 0.0, opacity: 1 },
};

// Compute proportional scale factors from optional customer measurements (clamped for stability).
export function getMeasurementScale(measurements = {}) {
  const num = (k, base, min, max) => {
    const v = Number(measurements?.[k]);
    if (!Number.isFinite(v) || v <= 0) return 1;
    return Math.min(max, Math.max(min, v / base));
  };
  return {
    bust: num("Bust", 90, 0.84, 1.2),
    waist: num("Waist", 72, 0.8, 1.24),
    hip: num("Hip", 98, 0.85, 1.22),
    length: num("Dress length", 142, 0.84, 1.12),
    shoulder: num("Shoulder width", 40, 0.88, 1.15),
    sleeve: num("Sleeve length", 60, 0.85, 1.15),
  };
}

// Compute silhouette horizontal & depth radii and pleat parameters for normalized height v in [0, 1].
// v = 0 is bottom hem, v = 0.54 is waist, v = 0.76 is bust, v = 1.0 is shoulder/neckline top.
export function getSilhouetteProfile(design, v, mScale) {
  const s = design.silhouette;
  const hemY = s === "Modern embroidered dress" ? 0.34 : 0.24;
  const topY = 1.48;
  const totalHeight = (topY - hemY) * mScale.length;
  const adjustedHemY = topY - totalHeight;

  let hemRx = 0.42;
  let hemRz = 0.36;
  let pleatCount = 8;
  let pleatAmp = 0.022;
  let waistPinch = 1.0;

  if (s === "Princess") {
    hemRx = 0.58;
    hemRz = 0.52;
    pleatCount = 12;
    pleatAmp = 0.032;
    waistPinch = 0.92;
  } else if (s === "Straight dress") {
    hemRx = 0.22;
    hemRz = 0.165;
    pleatCount = 4;
    pleatAmp = 0.006;
    waistPinch = 1.02;
  } else if (s === "Wide traditional dress") {
    hemRx = 0.49;
    hemRz = 0.4;
    pleatCount = 6;
    pleatAmp = 0.024;
    waistPinch = 1.05;
  } else if (s === "Modern embroidered dress") {
    hemRx = 0.35;
    hemRz = 0.29;
    pleatCount = 8;
    pleatAmp = 0.016;
    waistPinch = 0.96;
  }

  // Piecewise smooth body radii
  const waistRx = 0.145 * waistPinch * mScale.waist;
  const waistRz = 0.105 * waistPinch * mScale.waist;
  const bustRx = 0.185 * mScale.bust;
  const bustRz = 0.128 * mScale.bust;
  const shoulderRx = 0.195 * mScale.shoulder;
  const shoulderRz = 0.105 * mScale.shoulder;

  let rx;
  let rz;

  if (v <= 0.54) {
    // Skirt: v = 0 (hem) -> v = 0.54 (waist)
    const t = v / 0.54; // 0 at hem, 1 at waist
    const curve =
      s === "Princess"
        ? Math.pow(1 - t, 0.72)
        : s === "Straight dress"
          ? Math.pow(1 - t, 0.45)
          : Math.pow(1 - t, 1.15);
    const hipBump = Math.exp(-Math.pow((v - 0.41) / 0.11, 2)) * 0.032 * mScale.hip;
    rx = waistRx + (hemRx * mScale.hip - waistRx) * curve + hipBump;
    rz = waistRz + (hemRz * mScale.hip - waistRz) * curve + hipBump * 0.85;
  } else if (v <= 0.78) {
    // Waist -> Bust
    const t = (v - 0.54) / 0.24;
    const smooth = t * t * (3 - 2 * t);
    rx = waistRx + (bustRx - waistRx) * smooth;
    rz = waistRz + (bustRz - waistRz) * smooth;
  } else {
    // Bust -> Shoulders
    const t = (v - 0.78) / 0.22;
    const smooth = t * t * (3 - 2 * t);
    rx = bustRx + (shoulderRx - bustRx) * smooth;
    rz = bustRz + (shoulderRz - bustRz) * smooth;
  }

  return { rx, rz, hemY: adjustedHemY, topY, pleatCount, pleatAmp };
}

// Compute neckline vertical offset at angle theta (theta = PI/2 is front +Z, 3PI/2 is back -Z).
export function getNecklineTopY(shoulderStyle, theta, baseTopY = 1.48) {
  // sin(theta): +1 front, -1 back, 0 sides (x = +/-rx)
  const frontFactor = Math.max(0, Math.sin(theta));
  const backFactor = Math.max(0, -Math.sin(theta));
  // xNorm: -1 left (+X/-X symmetry: cos(theta) = +1 right, -1 left)
  const cosT = Math.cos(theta);

  if (shoulderStyle === "Round neck") {
    return baseTopY - 0.065 * Math.pow(frontFactor, 1.8) - 0.032 * Math.pow(backFactor, 2.0);
  }
  if (shoulderStyle === "V-neck") {
    const vDip = Math.max(0, 1 - Math.abs(cosT) / 0.58);
    const frontV = frontFactor > 0 ? vDip * 0.185 : 0;
    const backRound = 0.03 * Math.pow(backFactor, 2.0);
    return baseTopY - frontV - backRound;
  }
  if (shoulderStyle === "Square neck") {
    const inSquare = Math.abs(cosT) < 0.48 && frontFactor > 0;
    const smoothEdge = inSquare ? Math.min(1, (0.48 - Math.abs(cosT)) / 0.08) : 0;
    const backRound = 0.03 * Math.pow(backFactor, 2.0);
    return baseTopY - 0.115 * smoothEdge * Math.pow(frontFactor, 0.45) - backRound;
  }
  if (shoulderStyle === "Off shoulder") {
    return baseTopY - 0.125 - 0.025 * Math.pow(frontFactor, 1.5);
  }
  if (shoulderStyle === "One shoulder") {
    // Left side (cosT < 0) stays high on shoulder; right side (cosT > 0) drops under arm
    const t = (cosT + 1) * 0.5; // 0 left, 1 right
    return baseTopY - 0.145 * Math.pow(t, 1.15) - 0.025 * frontFactor * (1 - t);
  }
  if (shoulderStyle === "Strapless") {
    // Sweetheart dip in center front, clean curve across back
    const arch = Math.sin(Math.min(Math.PI, Math.abs(cosT) * Math.PI * 1.4)) * 0.024 * frontFactor;
    const centerDip = Math.exp(-Math.pow(cosT / 0.22, 2)) * 0.032 * frontFactor;
    return baseTopY - 0.145 + arch - centerDip - 0.015 * backFactor;
  }
  return baseTopY - 0.06 * frontFactor;
}

// Compute a 3D point on the dress body surface given normalized height v in [0,1] and angle theta in [0, 2PI].
export function sampleDressSurface(value, v, theta) {
  const design = normalizeDesign(value);
  const mScale = getMeasurementScale(design.measurements);
  const { rx, rz, hemY, topY, pleatCount, pleatAmp } = getSilhouetteProfile(design, v, mScale);

  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);

  // Subtle bust contouring on front bodice + lumbar hollow on back waist
  const frontMask = Math.max(0, sinT);
  const backMask = Math.max(0, -sinT);
  const bustHeight = Math.exp(-Math.pow((v - 0.74) / 0.085, 2));
  const bustLobes = 0.65 + 0.35 * Math.cos(cosT * Math.PI * 2.2);
  const bustOffset = 0.026 * bustHeight * Math.pow(frontMask, 1.5) * bustLobes * mScale.bust;

  const lumbarHeight = Math.exp(-Math.pow((v - 0.56) / 0.09, 2));
  const lumbarIndent = -0.016 * lumbarHeight * Math.pow(backMask, 1.6);

  // Skirt drape folds below waist
  const skirtFactor = v < 0.54 ? Math.pow(1 - v / 0.54, 1.25) : 0;
  const pleat =
    pleatAmp *
    skirtFactor *
    (Math.sin(theta * pleatCount) + 0.35 * Math.cos(theta * pleatCount * 2 + 0.6));

  const x = (rx + pleat) * cosT;
  const z = (rz + pleat * 0.9) * sinT + bustOffset - lumbarIndent;

  // Interpolate y from hemY up to neckline topY(theta)
  const localTop = getNecklineTopY(design.shoulder, theta, topY);
  const y = hemY + v * (localTop - hemY);

  return { x, y, z, hemY, localTop };
}

// Build indexed BufferGeometry attributes (positions, uvs, indices) for the dress body.
export function buildDressBodyData(value, radialSegments = 72, heightSegments = 54) {
  const design = normalizeDesign(value);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= heightSegments; iy++) {
    const v = iy / heightSegments;
    for (let ix = 0; ix <= radialSegments; ix++) {
      const u = ix / radialSegments;
      // Map u=0.5 to front center (theta = PI/2), u=0 & u=1 to back center (theta = -PI/2)
      const theta = -Math.PI / 2 + u * Math.PI * 2;
      const { x, y, z } = sampleDressSurface(design, v, theta);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let iy = 0; iy < heightSegments; iy++) {
    for (let ix = 0; ix < radialSegments; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  return {
    positions: new Float32Array(positions),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

// Compute 3D sleeve parameters & geometry data for left (-1) and right (+1) sleeves.
export function getSleeveConfig(value) {
  const design = normalizeDesign(value);
  if (design.sleeve === "Sleeveless") return [];

  const mScale = getMeasurementScale(design.measurements);
  const lengths = {
    "Short sleeves": 0.17,
    "Elbow sleeves": 0.3,
    "Three-quarter sleeves": 0.42,
    "Long sleeves": 0.55,
    "Bell sleeves": 0.57,
    "Puff sleeves": 0.25,
  };
  const length = (lengths[design.sleeve] || 0.55) * mScale.sleeve;
  const bare = design.shoulder === "Off shoulder" || design.shoulder === "Strapless";

  const sides = [
    {
      side: -1, // left
      shoulderX: -0.195 * mScale.shoulder,
      shoulderY: bare ? 1.33 : 1.425,
      tilt: bare ? 0.34 : 0.38,
    },
    {
      side: 1, // right
      shoulderX: 0.195 * mScale.shoulder,
      shoulderY: bare || design.shoulder === "One shoulder" ? 1.325 : 1.425,
      tilt: bare || design.shoulder === "One shoulder" ? 0.34 : 0.38,
    },
  ];

  return sides.map((s) => ({
    ...s,
    length,
    style: design.sleeve,
  }));
}

export function buildSleeveData(sleeveCfg, radialSegments = 28, lengthSegments = 20) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const { side, shoulderX, shoulderY, tilt, length, style } = sleeveCfg;
  const isBell = style === "Bell sleeves";
  const isPuff = style === "Puff sleeves";

  // Arm direction vector going outward & downward
  const dx = side * Math.sin(tilt);
  const dy = -Math.cos(tilt);

  for (let il = 0; il <= lengthSegments; il++) {
    const t = il / lengthSegments; // 0 = shoulder top, 1 = cuff
    const dist = t * length;

    // Slight natural forward elbow bend for longer sleeves
    const forwardCurve = t > 0.45 ? Math.pow((t - 0.45) / 0.55, 1.4) * 0.035 * (length / 0.55) : 0;

    const cx = shoulderX + dx * dist;
    const cy = shoulderY + dy * dist;
    const cz = forwardCurve;

    let r = 0.068 - t * 0.022;
    if (isPuff) {
      const puffArc = Math.sin(t * Math.PI);
      r = 0.066 + puffArc * 0.046 - t * 0.014;
    } else if (isBell) {
      r = t < 0.5 ? 0.068 - t * 0.036 : 0.05 + Math.pow((t - 0.5) / 0.5, 1.45) * 0.095;
    }

    // Orthonormal basis perpendicular to arm axis (dx, dy, 0)
    const nx = -dy * side;
    const ny = dx * side;

    for (let ir = 0; ir <= radialSegments; ir++) {
      const u = ir / radialSegments;
      const angle = u * Math.PI * 2;
      const flute = isBell && t > 0.65 ? Math.sin(angle * 6) * 0.014 * ((t - 0.65) / 0.35) : 0;
      const puffPleat = isPuff ? Math.sin(angle * 8) * 0.004 * Math.sin(t * Math.PI) : 0;
      const rad = r + flute + puffPleat;

      const localA = Math.cos(angle) * rad;
      const localB = Math.sin(angle) * rad;

      const px = cx + nx * localA;
      const py = cy + ny * localA;
      const pz = cz + localB;

      positions.push(px, py, pz);
      // v = 1 at shoulder, 0 at cuff so cuff border sits cleanly at v ~ 0
      uvs.push(u, 1 - t);
    }
  }

  const stride = radialSegments + 1;
  for (let il = 0; il < lengthSegments; il++) {
    for (let ir = 0; ir < radialSegments; ir++) {
      const a = il * stride + ir;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, d, b);
      indices.push(a, c, d);
    }
  }

  return {
    positions: new Float32Array(positions),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
    cuffCenter: {
      x: shoulderX + dx * length,
      y: shoulderY + dy * length,
      z: length > 0.35 ? 0.035 * (length / 0.55) : 0,
      radius: isBell ? 0.138 : isPuff ? 0.052 : 0.048,
      dx,
      dy,
    },
  };
}

// Compute 3D positions for gold coins & beads matching ornamentPlacement & ornamentDensity.
export function getOrnament3DPoints(value) {
  const design = normalizeDesign(value);
  if (!design.goldCoins && !design.beads) return [];

  const sleeves = getSleeveConfig(design);
  if (design.ornamentPlacement === "Cuffs" && sleeves.length === 0) return [];

  const count = Math.round(design.ornamentDensity / 10) + 4;
  const points = [];

  if (design.ornamentPlacement === "Cuffs") {
    const perCuff = Math.max(3, Math.floor(count / 2));
    for (const s of sleeves) {
      const data = buildSleeveData(s, 16, 10);
      const { x, y, z, radius } = data.cuffCenter;
      for (let i = 0; i < perCuff; i++) {
        const ang = (i / perCuff) * Math.PI * 2;
        points.push({
          x: x + Math.cos(ang) * (radius + 0.005) * 0.45,
          y: y + 0.015,
          z: z + Math.sin(ang) * (radius + 0.005),
          rotY: ang,
        });
      }
    }
    return points;
  }

  for (let i = 0; i < count; i++) {
    const ratio = count === 1 ? 0.5 : i / (count - 1);
    if (design.ornamentPlacement === "Waist") {
      // Front-to-side waist arc
      const theta = Math.PI * (0.12 + ratio * 0.76);
      const pt = sampleDressSurface(design, 0.54, theta);
      const len = Math.hypot(pt.x, pt.z) || 1;
      points.push({
        x: pt.x + (pt.x / len) * 0.008,
        y: pt.y,
        z: pt.z + (pt.z / len) * 0.008,
        rotY: Math.atan2(pt.x, pt.z),
      });
    } else if (design.ornamentPlacement === "Hem") {
      const theta = Math.PI * (0.1 + ratio * 0.8);
      const pt = sampleDressSurface(design, 0.04, theta);
      const len = Math.hypot(pt.x, pt.z) || 1;
      points.push({
        x: pt.x + (pt.x / len) * 0.008,
        y: pt.y,
        z: pt.z + (pt.z / len) * 0.008,
        rotY: Math.atan2(pt.x, pt.z),
      });
    } else if (design.ornamentPlacement === "Chest") {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const theta = Math.PI * (0.4 + col * 0.1);
      const v = Math.max(0.58, 0.82 - row * 0.065);
      const pt = sampleDressSurface(design, v, theta);
      points.push({
        x: pt.x,
        y: pt.y,
        z: pt.z + 0.009,
        rotY: Math.atan2(pt.x, pt.z),
      });
    } else {
      // Neckline
      const theta = Math.PI * (0.22 + ratio * 0.56);
      const pt = sampleDressSurface(design, 0.96, theta);
      const len = Math.hypot(pt.x, pt.z) || 1;
      points.push({
        x: pt.x + (pt.x / len) * 0.008,
        y: pt.y - 0.015,
        z: pt.z + (pt.z / len) * 0.008,
        rotY: Math.atan2(pt.x, pt.z),
      });
    }
  }

  return points;
}

// Build 3D draped shawl ribbon geometry (Around shoulders / Over one shoulder / Head shawl).
export function buildShawlData(value) {
  const design = normalizeDesign(value);
  if (!design.hasShawl) return null;
  const long = design.shawlLength === "Long shawl";
  const scale = getMeasurementScale(design.measurements);
  const profile = getSilhouetteProfile(design, 0, scale);
  const endY = long ? profile.hemY + 0.07 : 1.12;
  const positions = [], uvs = [], indices = [], fringePositions = [], coinPositions = [];
  const cols = 64, rows = 64;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      // Open at the face (+Z), wrapping around the back (-Z).
      const theta = Math.PI * (0.10 + 1.80 * u);
      const angle = theta + Math.PI / 2;
      let x, y, z;
      if (v < 0.24) {
        const t = v / 0.24;
        const phi = 0.025 + t * Math.PI / 2;
        x = 0.103 * Math.sin(phi) * Math.cos(angle);
        z = 0.115 * Math.sin(phi) * Math.sin(angle);
        y = 1.71 + 0.135 * Math.cos(phi);
      } else {
        const t = (v - 0.24) / 0.76;
        y = 1.71 + (endY - 1.71) * t;
        const h = Math.max(0, Math.min(1, (y - profile.hemY) / (profile.topY - profile.hemY)));
        const body = getSilhouetteProfile(design, h, scale);
        const blend = Math.min(1, t / 0.24);
        const smooth = blend * blend * (3 - 2 * blend);
        const rx = 0.103 + (body.rx + 0.065 - 0.103) * smooth;
        const rz = 0.115 + (body.rz + 0.065 - 0.115) * smooth;
        const fold = Math.sin(u * Math.PI * 14) * 0.012 * smooth;
        x = (rx + fold) * Math.cos(angle);
        z = (rz + fold) * Math.sin(angle);
      }
      positions.push(x, y, z);
      uvs.push(u, 1 - v);
      if (design.shawlTrim === "Fringe" && j === rows && i % 3 === 0) fringePositions.push({ x, y, z });
      if (design.shawlTrim === "Gold coin edge" && j === rows && i % 3 === 0) {
        coinPositions.push({ x, y, z, angle });
      }
    }
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i;
      const b = a + 1, c = a + cols + 1, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  return { positions: new Float32Array(positions), uvs: new Float32Array(uvs), indices: new Uint16Array(indices), fringePositions, coinPositions };
}

// Draw a single Tatreez motif on a 2D canvas context centered at (cx, cy).

export function drawTatreezMotifOnCanvas(
  ctx, pattern, cx, cy, size, color
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.5, size * 0.085);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const r = size * 0.44;

  if (pattern === "Cypress") {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(-r * 0.58, -r * 0.25);
    ctx.lineTo(-r * 0.22, -r * 0.25);
    ctx.lineTo(-r * 0.78, r * 0.35);
    ctx.lineTo(-r * 0.3, r * 0.35);
    ctx.lineTo(-r * 0.55, r * 0.78);
    ctx.lineTo(r * 0.55, r * 0.78);
    ctx.lineTo(r * 0.3, r * 0.35);
    ctx.lineTo(r * 0.78, r * 0.35);
    ctx.lineTo(r * 0.22, -r * 0.25);
    ctx.lineTo(r * 0.58, -r * 0.25);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, r * 0.78);
    ctx.lineTo(0, r);
    ctx.moveTo(-r * 0.32, -r * 0.25);
    ctx.lineTo(0, r * 0.08);
    ctx.lineTo(r * 0.32, -r * 0.25);
    ctx.stroke();

  } else if (pattern === "Diamonds") {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -r * 0.52);
    ctx.lineTo(r * 0.52, 0);
    ctx.lineTo(0, r * 0.52);
    ctx.lineTo(-r * 0.52, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
    ctx.fill();

  } else if (
    ["Roses", "Birds", "Palm trees",
     "Wheat ears", "Comb", "Crescent"].includes(pattern)
  ) {
    const paths = {
      Roses: [
        "M20 4 25 11 33 7 33 15 39 20 33 25 33 33 25 29 20 36 15 29 7 33 7 25 1 20 7 15 7 7 15 11Z",
        "M20 12 28 20 20 28 12 20Z",
        "M23 20A3 3 0 1 0 17 20A3 3 0 1 0 23 20"
      ],

      Birds: [
        "M3 10 13 18 20 12 28 12 31 5 36 9 39 12 33 15 30 25 22 31 12 27 3 32 8 22Z",
        "M13 18 22 25 28 15M20 31v6m6-8v8",
        "M34 10A1 1 0 1 0 32 10A1 1 0 1 0 34 10"
      ],

      "Palm trees": [
        "M20 38V10M16 38l4-25 4 25",
        "M20 10 13 3 4 7 1 14 11 10 20 15 29 10 39 14 36 7 27 3Z",
        "M20 15 9 17 3 25 14 21 20 15 26 21 37 25 31 17Z"
      ],

      "Wheat ears": [
        "M20 38V3",
        "M20 13 12 5v9l8 7 8-7V5Z",
        "M20 25 9 16v10l11 9 11-9V16Z",
        "M20 3 16 8l4 5 4-5Z"
      ],

      Comb: [
        "M4 6H36V14H4Z",
        "M6 14v22M13 14v22M20 14v22M27 14v22M34 14v22",
        "M8 10H32"
      ],

      Crescent: [
        "M27 3A18 18 0 1 0 37 29 16 16 0 0 1 27 3Z"
      ]
    };

    ctx.save();

    const scale = (r * 2) / 40;

    ctx.scale(scale, scale);
    ctx.translate(-20, -20);
    ctx.lineWidth = 1.6;

    for (const path of paths[pattern]) {
      ctx.stroke(new Path2D(path));
    }

    ctx.restore();

  } else {
    // Original eight-point star
    for (let i = 0; i < 8; i++) {
      const a1 = (i * Math.PI) / 4;
      const a2 = a1 + Math.PI / 8;

      ctx.beginPath();
      ctx.moveTo(
        Math.cos(a1) * r,
        Math.sin(a1) * r
      );
      ctx.lineTo(
        Math.cos(a2) * r * 0.48,
        Math.sin(a2) * r * 0.48
      );
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(0, -r * 0.45);
    ctx.lineTo(r * 0.45, 0);
    ctx.lineTo(0, r * 0.45);
    ctx.lineTo(-r * 0.45, 0);
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}


// Create color & bump canvas textures for the dress body or sleeves (browser-only).
export function createDressTextures(value, target = "body") {
  const design = normalizeDesign(value);
  const width = target === "body" ? 1024 : 512;
  const height = target === "body" ? 1024 : 512;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext("2d");


  const baseHex = resolveDressColor(design.color);

const threadHex =
  /^#[0-9a-fA-F]{6}$/.test(design.embroideryColor)
    ? design.embroideryColor
    : EMBROIDERY_COLORS_HEX[design.embroideryColor] ||
      resolveDressColor(design.embroideryColor);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, width, height);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, width, height);

  // Subtle fabric micro-weave grain
  const weaveAlpha = design.fabric === "Linen" ? 0.08 : design.fabric === "Cotton" ? 0.045 : 0.02;
  ctx.strokeStyle = design.color === "black" ? `rgba(255,255,255,${weaveAlpha})` : `rgba(0,0,0,${weaveAlpha})`;
  ctx.lineWidth = 1;
  const step = design.fabric === "Linen" ? 5 : 4;
  for (let i = 0; i < width; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, height);
    ctx.stroke();
  }
  for (let j = 0; j < height; j += step) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(width, j);
    ctx.stroke();
  }

  // Raised weave bump for Linen/Velvet
  if (design.fabric === "Linen" || design.fabric === "Cotton") {
    bCtx.strokeStyle = "rgba(255,255,255,0.16)";
    bCtx.lineWidth = 1;
    for (let i = 0; i < width; i += 6) {
      bCtx.beginPath();
      bCtx.moveTo(i, 0);
      bCtx.lineTo(i, height);
      bCtx.stroke();
    }
  }

  const density = Math.min(100, Math.max(15, Number(design.density) || 50));
  const motifSize = 26 + Math.round((100 - density) * 0.1);
  const gap = Math.max(24, 54 - Math.round(density * 0.28));

  const stamp = (x, y, size = motifSize) => {
    drawTatreezMotifOnCanvas(ctx, design.pattern, x, y, size, threadHex);
    drawTatreezMotifOnCanvas(bCtx, design.pattern, x, y, size, "#e6e6e6");
  };

  if (target === "body") {
    // Note: in Three.js CanvasTexture, flipY = true -> canvas y=0 is v=1 (top), canvas y=height is v=0 (bottom).
    // Front center is u = 0.5 -> x = width * 0.5.
    const centerX = width * 0.5;

    // 1. Chest panel (qabbeh): v in [0.56, 0.85] -> canvas y in [0.15*H, 0.44*H]
    if (design.placement !== "Hem & sleeves") {
      const chestHalfW = width * 0.085;
      const yStart = height * 0.17;
      const yEnd = height * 0.43;
      // Framed vertical Tatreez borders around chest panel
      ctx.strokeStyle = threadHex;
      ctx.lineWidth = 3;
      ctx.strokeRect(centerX - chestHalfW - 8, yStart - 10, (chestHalfW + 8) * 2, yEnd - yStart + 20);
      bCtx.strokeStyle = "#dcdcdc";
      bCtx.lineWidth = 3;
      bCtx.strokeRect(centerX - chestHalfW - 8, yStart - 10, (chestHalfW + 8) * 2, yEnd - yStart + 20);

      for (let y = yStart + 10; y <= yEnd - 8; y += gap * 0.88) {
        for (let x = centerX - chestHalfW + 10; x <= centerX + chestHalfW - 10; x += gap * 0.88) {
          stamp(x, y, motifSize * 0.88);
        }
      }
    }

    // 2. All over skirt panels (traditional Palestinian vertical thobe stripes + front panels)
    // Vertical embroidery panels
if (design.placement === "Vertical panels") {
  const yStart = height * 0.49;
  const yEnd = height * 0.89;
  const columns = [0.22, 0.36, 0.5, 0.64, 0.78];

  for (const colU of columns) {
    const cx = width * colU;

    for (let y = yStart; y <= yEnd; y += gap) {
      stamp(cx, y, motifSize * 0.92);
    }
  }
}

// Dense all-over embroidery
if (design.placement === "All over") {
  const yStart = height * 0.46;
  const yEnd = height * 0.90;

  const spacingX = gap * 1.1;
  const spacingY = gap * 0.95;

  for (let y = yStart; y <= yEnd; y += spacingY) {
    for (
      let x = spacingX / 2;
      x < width;
      x += spacingX
    ) {
      stamp(x, y, motifSize * 0.95);
    }
  }
}

    // 3. Hem border: v in [0.02, 0.08] -> canvas y in [0.92*H, 0.98*H]
    if (design.placement !== "Chest & cuffs") {
      const hemY = height * 0.945;
      ctx.strokeStyle = threadHex;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, hemY - 22);
      ctx.lineTo(width, hemY - 22);
      ctx.moveTo(0, hemY + 22);
      ctx.lineTo(width, hemY + 22);
      ctx.stroke();

      for (let x = gap * 0.5; x < width; x += gap * 0.9) {
        stamp(x, hemY, motifSize * 0.9);
      }
    }
  } else {
    // Sleeve texture: v=0 is bottom (cuff, canvas y = height), v=1 is shoulder (canvas y = 0)
    const cuffY = height * 0.9;
    ctx.strokeStyle = threadHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, cuffY - 24);
    ctx.lineTo(width, cuffY - 24);
    ctx.stroke();

    for (let x = gap * 0.45; x < width; x += gap * 0.85) {
      stamp(x, cuffY, motifSize * 0.85);
    }

    if (design.placement !== "Chest & cuffs") {
      // Sleeve panel motifs running up the outer sleeve (u = 0.25 and 0.75)
      for (let y = height * 0.22; y < cuffY - 36; y += gap * 1.05) {
        stamp(width * 0.5, y, motifSize * 0.85);
      }
    }
  }

  return { colorCanvas, bumpCanvas };
}

// Create canvas texture for the optional shawl (with Tatreez edge trim if enabled).
export function createShawlCanvas(value) {
  const design = normalizeDesign(value);
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const baseHex = resolveShawlColor(design);
  const threadHex =
  /^#[0-9a-fA-F]{6}$/.test(design.embroideryColor)
    ? design.embroideryColor
    : EMBROIDERY_COLORS_HEX[design.embroideryColor] ||
      resolveDressColor(design.embroideryColor);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, width, height);

  if (design.shawlTrim === "Tatreez edge") {
    ctx.strokeStyle = threadHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 5, width - 10, height - 10);
    for (let x = 24; x < width - 20; x += 30) {
      drawTatreezMotifOnCanvas(ctx, design.pattern, x, height - 13, 20, threadHex);
    }
    for (let y = 18; y < height - 25; y += 15) {
      drawTatreezMotifOnCanvas(ctx, design.pattern, 13, y, 14, threadHex);
      drawTatreezMotifOnCanvas(ctx, design.pattern, width - 13, y, 14, threadHex);
    }
  }

  return canvas;
}
