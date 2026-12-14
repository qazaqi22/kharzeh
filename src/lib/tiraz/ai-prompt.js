import { normalizeDesign } from "./design";

// Builds the photo prompt from the same saved configuration the studio preview uses.
export function buildDressPrompt(value, view = "front") {
  const d = normalizeDesign(value);
  const extras = [];
  if (d.hasShawl)
    extras.push(
      `a ${d.shawlLength.toLowerCase()} ${d.shawlColor} ${d.shawlFabric.toLowerCase()} shawl worn ${d.shawlStyle.toLowerCase()} with ${d.shawlTrim.toLowerCase()}`,
    );
  if (d.goldCoins) extras.push(`traditional gold coin (lirat) ornaments at the ${d.ornamentPlacement.toLowerCase()}`);
  if (d.beads) extras.push(`small beadwork at the ${d.ornamentPlacement.toLowerCase()}`);
  const angle = { front: "front view", side: "side profile view", back: "back view" }[view] || "front view";
  return [
    `Photorealistic luxury fashion editorial photograph, full-length ${angle} of a woman wearing a bespoke Palestinian thobe.`,
    `Dress: ${d.silhouette.toLowerCase()} silhouette in solid ${d.color} ${d.fabric.toLowerCase()}, ${d.shoulder.toLowerCase()}, ${d.sleeve.toLowerCase()}.`,
    `Hand cross-stitch Tatreez embroidery with the ${d.pattern.toLowerCase()} motif in ${d.embroideryColor} thread, placed on the ${d.placement.toLowerCase()}, density ${d.density}%.`,
    extras.length ? `Accessories: ${extras.join("; ")}.` : "No shawl and no ornaments.",
    "Warm beige plaster studio wall, soft natural light, realistic fabric texture and stitches, elegant and modest. No text, no logos.",
  ].join(" ");
}
