export const silhouettes = [
  "A-line",
  "Princess",
  "Straight dress",
  "Wide traditional dress",
  "Modern embroidered dress",
];
export const fabrics = ["Silk", "Satin", "Chiffon", "Velvet", "Linen", "Cotton"];
export const colors = ["ivory", "burgundy", "olive", "black", "rose", "gold"];
export const patterns = ["Cypress", "Eight-point star", "Diamonds"];
export const designSteps = ["Silhouette", "Fabric", "Color", "Embroidery", "Measurements"];
export const shoulders = [
  "Round neck",
  "V-neck",
  "Square neck",
  "Off shoulder",
  "One shoulder",
  "Strapless",
];
export const sleeves = [
  "Sleeveless",
  "Short sleeves",
  "Elbow sleeves",
  "Three-quarter sleeves",
  "Long sleeves",
  "Bell sleeves",
  "Puff sleeves",
];
export const shawlStyles = ["Around shoulders", "Over one shoulder", "Head shawl"];
export const shawlLengths = ["Short shawl", "Long shawl"];
export const shawlTrims = ["Plain edge", "Tatreez edge", "Fringe"];
export const ornamentPlacements = ["Neckline", "Waist", "Chest", "Cuffs", "Hem"];
export const measurements = [
  "Height",
  "Shoulder width",
  "Bust",
  "Waist",
  "Hip",
  "Sleeve length",
  "Dress length",
];
export const initialDesign = {
  silhouette: "A-line",
  fabric: "Linen",
  color: "ivory",
  pattern: "Cypress",
  placement: "Chest & cuffs",
  embroideryColor: "burgundy",
  density: 50,
  shoulder: "Round neck",
  sleeve: "Long sleeves",
  hasShawl: false,
  shawlStyle: "Around shoulders",
  shawlLength: "Long shawl",
  shawlFabric: "Chiffon",
  shawlColor: "ivory",
  shawlTrim: "Tatreez edge",
  goldCoins: false,
  beads: false,
  ornamentPlacement: "Neckline",
  ornamentDensity: 50,
  measurements: {},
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
    return d &&
      silhouettes.includes(d.silhouette) &&
      fabrics.includes(d.fabric) &&
      colors.includes(d.color)
      ? normalizeDesign(d)
      : null;
  } catch {
    return null;
  }
}
export function normalizeDesign(design) {
  const result = { ...initialDesign, ...design };
  const options = {
    shoulder: shoulders,
    sleeve: sleeves,
    shawlStyle: shawlStyles,
    shawlLength: shawlLengths,
    shawlFabric: fabrics,
    shawlColor: colors,
    shawlTrim: shawlTrims,
    ornamentPlacement: ornamentPlacements,
  };
  for (const [key, values] of Object.entries(options)) {
    if (!values.includes(result[key])) result[key] = initialDesign[key];
  }
  for (const key of ["hasShawl", "goldCoins", "beads"]) result[key] = result[key] === true;
  const density = Number(result.ornamentDensity);
  result.ornamentDensity = Number.isFinite(density) ? Math.min(100, Math.max(15, density)) : 50;
  return result;
}
