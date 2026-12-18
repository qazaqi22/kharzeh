import { normalizeDesign } from "./design";

export function buildDressPrompt(value, view = "front") {
  const d = normalizeDesign(value);
  const m = d.measurements || {};

  const height = Number(m["Height"]);
  const dressLength = Number(m["Dress length"]);

  const ratio = height > 0 ? dressLength / height : 0;

  let hemline = "";

  if (ratio > 0 && ratio < 0.45) {
    hemline = "Very short dress ending above the knees.";
  } else if (ratio >= 0.45 && ratio < 0.55) {
    hemline = "Short dress ending around the knees.";
  } else if (ratio >= 0.55 && ratio < 0.75) {
    hemline = "Midi dress ending below the knees.";
  } else if (ratio >= 0.75) {
    hemline = "Long dress reaching toward the ankles.";
  }

  const extras = [];

  if (d.hasShawl)
    extras.push(
      `a ${d.shawlLength.toLowerCase()} ${d.shawlColor} ${d.shawlFabric.toLowerCase()} shawl worn ${d.shawlStyle.toLowerCase()} with ${d.shawlTrim.toLowerCase()}`,
    );

  if (d.goldCoins)
    extras.push(
      `traditional gold coin (lirat) ornaments at the ${d.ornamentPlacement.toLowerCase()}`,
    );

  if (d.beads)
    extras.push(
      `small beadwork at the ${d.ornamentPlacement.toLowerCase()}`,
    );

  const angle = {
    front: "front view",
    side: "side profile view",
    back: "back view",
  }[view] || "front view";

  return [
    `Use the supplied reference image as the primary visual guide for the dress design.`,
`Transform the reference into a photorealistic fashion photograph without redesigning the garment.`,
`Preserve the silhouette, neckline, sleeve shape, embroidery motifs, embroidery placement, colors and accessories shown in the reference.`,
`Use the supplied measurements to determine body proportions and garment length. If the reference proportions conflict with the measurements, prioritize the measurements while preserving the design style.`,
`Do not add, remove or invent any design elements.`,
    `Photorealistic luxury fashion editorial photograph,
    full-body ${angle} of an adult woman wearing
    a bespoke Palestinian embroidered dress.`,

    `Dress: ${d.silhouette.toLowerCase()} silhouette
    in solid ${d.color} ${d.fabric.toLowerCase()},
    ${d.shoulder.toLowerCase()},
    ${d.sleeve.toLowerCase()}.`,

    `Body and garment measurements in centimeters:
    Body height: ${m["Height"]} cm,
    Shoulder width: ${m["Shoulder width"]} cm,
    Bust: ${m["Bust"]} cm,
    Waist: ${m["Waist"]} cm,
    Hip: ${m["Hip"]} cm,
    Sleeve length: ${m["Sleeve length"]} cm,
    Dress length: ${m["Dress length"]} cm.`,

    `MANDATORY DRESS LENGTH:
    ${hemline}
    The garment length must visually match the
    provided measurements and body proportions.
    Do not make the dress floor-length unless
    the selected measurements require it.
    Do not change the selected silhouette.
    Preserve the selected sleeve length.
    Show the entire garment and its hemline clearly.`,

    `Hand cross-stitch Tatreez embroidery with
    the ${d.pattern.toLowerCase()} motif in
    ${d.embroideryColor} thread, placed on the
    ${d.placement.toLowerCase()},
    density ${d.density}%.`,

    extras.length
      ? `Accessories: ${extras.join("; ")}.`
      : "No shawl and no ornaments.",

    `Warm beige plaster studio wall,
    soft natural light,
    realistic fabric texture and stitches.
    Preserve all selected design details.
    No additional embroidery or accessories.
    No text, no logos.`,
  ].join(" ");
}