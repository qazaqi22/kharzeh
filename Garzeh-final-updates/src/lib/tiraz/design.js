export const silhouettes = [
  "A-line", "Princess", "Straight dress", "Wide traditional dress", "Modern embroidered dress",
];
export const fabrics = ["Silk", "Satin", "Chiffon", "Velvet", "Linen", "Cotton"];
export const colors = ["ivory", "burgundy", "olive", "black", "rose", "gold"];
export const dressColors = {
  white: "#ffffff", ivory: "#ebe4d3", beige: "#d4b896", gray: "#85878c", black: "#211e1d",
  "light-pink": "#e9b8bc", rose: "#c4888b", red: "#b52c35", burgundy: "#6b2232", terracotta: "#ad5944",
  "light-green": "#a9c4a0", olive: "#5a683a", emerald: "#236449", "sky-blue": "#9dbdd1", navy: "#24364f",
  gold: "#b8964c", orange: "#d98a42", brown: "#795548", lilac: "#c5add5", purple: "#63436f",
};
export function isCustomColor(color) {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}
export function isDressColor(color) {
  return Object.keys(dressColors).includes(color) || isCustomColor(color);
}
export function resolveDressColor(color) {
  return isCustomColor(color) ? color : dressColors[color] || dressColors.ivory;
}
export const patterns = ["Cypress", "Eight-point star", "Diamonds", "Roses", "Birds", "Palm trees", "Wheat ears", "Comb", "Crescent"];
export const designSteps = ["Silhouette", "Fabric", "Color", "Embroidery", "Measurements"];
export const shoulders = ["Round neck", "V-neck", "Square neck", "Off shoulder", "One shoulder", "Strapless"];
export const sleeves = ["Sleeveless", "Short sleeves", "Elbow sleeves", "Three-quarter sleeves", "Long sleeves", "Bell sleeves", "Puff sleeves"];
export const shawlStyles = ["Head shawl"];
export const shawlLengths = ["Short shawl", "Long shawl"];
export const shawlColors = ["soft-white", "match-dress"];
export function resolveShawlColor(design) {
  return design.shawlColor === "match-dress" ? resolveDressColor(design.color) : "#faf8f3";
}
export const shawlTrims = [
  "Plain edge",
  "Tatreez edge",
  "Fringe",
  "Gold coin edge",
];
export const ornamentPlacements = ["Neckline", "Waist", "Chest", "Cuffs", "Hem"];
export const measurements = ["Height", "Shoulder width", "Bust", "Waist", "Hip", "Sleeve length", "Dress length"];
export const initialDesign = {
  silhouette: "A-line", fabric: "Linen", color: "ivory", pattern: "Cypress",
  placement: "Chest & cuffs", embroideryColor: "burgundy", density: 50,
  shoulder: "Round neck", sleeve: "Long sleeves", hasShawl: false,
  shawlStyle: "Head shawl", shawlLength: "Long shawl", shawlFabric: "Chiffon",
  shawlColor: "soft-white", shawlTrim: "Tatreez edge", goldCoins: false, beads: false,
  ornamentPlacement: "Neckline", ornamentDensity: 50, measurements: {},
};
export function validateMeasurements(values) {
  return measurements.every((name) => Number(values[name]) > 0 && Number(values[name]) <= 250);
}
export function saveDesign(storage, design) {
  storage.setItem("tiraz-design", JSON.stringify({ ...design, savedAt: new Date().toISOString() }));
}
export function loadDesign(storage) {
  try {
    const d = JSON.parse(storage.getItem("tiraz-design"));
    return d && silhouettes.includes(d.silhouette) && fabrics.includes(d.fabric) && isDressColor(d.color) ? normalizeDesign(d) : null;
  } catch { return null; }
}
export function normalizeDesign(design) {
  const result = { ...initialDesign, ...design };
  const options = {
    shoulder: shoulders, sleeve: sleeves, shawlStyle: shawlStyles, shawlLength: shawlLengths,
    shawlFabric: fabrics, shawlColor: shawlColors, shawlTrim: shawlTrims, ornamentPlacement: ornamentPlacements,
  };
  for (const [key, values] of Object.entries(options)) {
    if (!values.includes(result[key])) result[key] = initialDesign[key];
  }
  for (const key of ["hasShawl", "goldCoins", "beads"]) result[key] = result[key] === true;
  const density = Number(result.ornamentDensity);
  result.ornamentDensity = Number.isFinite(density) ? Math.min(100, Math.max(15, density)) : 50;
  return result;
}
