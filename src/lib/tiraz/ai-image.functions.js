import { createServerFn } from "@tanstack/react-start";
import { normalizeDesign } from "./design";
import { buildDressPrompt } from "./ai-prompt";

const OPENROUTER_IMAGE_ENDPOINT = "https://openrouter.ai/api/v1/images";
const IMAGE_MODEL = process.env.OPENROUTER_IMAGE_MODEL || "bytedance-seed/seedream-5-5";

function loadLocalEnvironment() {
  // Node 20.6+ can load the project .env without exposing it to the browser bundle.
  // In production, configure OPENROUTER_API_KEY as a server environment variable.
  if (!process.env.OPENROUTER_API_KEY && typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile();
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
}

function normalizeImageRequest(input) {
  const view = ["front", "side", "back"].includes(input?.view) ? input.view : "front";
  const design = normalizeDesign(input?.design);

  // Bound free-form values before they are included in a paid external API request.
  const safeText = (value, fallback, max = 80) =>
    typeof value === "string" && value.trim()
      ? value.trim().replace(/[\r\n<>]/g, " ").slice(0, max)
      : fallback;

  design.silhouette = safeText(design.silhouette, "A-line", 60);
  design.fabric = safeText(design.fabric, "Linen", 40);
  design.color = safeText(design.color, "ivory", 40);
  design.pattern = safeText(design.pattern, "Cypress", 60);
  design.placement = safeText(design.placement, "Chest & cuffs", 80);
  design.embroideryColor = safeText(design.embroideryColor, "burgundy", 40);
  design.shoulder = safeText(design.shoulder, "Round neck", 40);
  design.sleeve = safeText(design.sleeve, "Long sleeves", 40);

  const density = Number(design.density);
  design.density = Number.isFinite(density) ? Math.min(100, Math.max(15, density)) : 50;

  const measurementNames = [
    "Height", "Shoulder width", "Bust", "Waist", "Hip", "Sleeve length", "Dress length",
  ];
  const measurementLimits = {
    Height: [120, 220],
    "Shoulder width": [25, 65],
    Bust: [50, 180],
    Waist: [40, 180],
    Hip: [50, 200],
    "Sleeve length": [10, 90],
    "Dress length": [40, 200],
  };
  
  const measurements = {};
  
  for (const name of measurementNames) {
    const value = Number(design.measurements?.[name]);
    const [min, max] = measurementLimits[name];
  
    if (!Number.isFinite(value) || value < min || value > max) {
      throw new Error(`Invalid measurement: ${name}`);
    }
  
    measurements[name] = value;
  }
  
  if (measurements["Dress length"] > measurements.Height) {
    throw new Error("Dress length cannot exceed body height.");
  }
  
  design.measurements = measurements;

  const referenceImage = input?.referenceImage;

if (
  typeof referenceImage !== "string" ||
  !referenceImage.startsWith("data:image/png;base64,") ||
  referenceImage.length > 10_000_000
) {
  throw new Error("Invalid reference image");
}

return { design, view, referenceImage };
}

export const generateDressImage = createServerFn({ method: "POST" })
  .inputValidator((input) => normalizeImageRequest(input ?? {}))
  .handler(async ({ data }) => {
    try {
      loadLocalEnvironment();
      const apiKey = process.env.OPENROUTER_API_KEY;

      if (!apiKey) {
        console.error("OPENROUTER_API_KEY is not configured on the server.");
        return { error: "not_configured" };
      }

      const response = await fetch(OPENROUTER_IMAGE_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "Aryam - Design Your Thobe",
        },
        body: JSON.stringify({
          model: IMAGE_MODEL,
          prompt: buildDressPrompt(data.design, data.view),
        
          input_references: [
            {
              type: "image_url",
              image_url: {
                url: data.referenceImage,
              },
            },
          ],
        
          aspect_ratio: "2:3",
          resolution: "1K",
          output_format: "jpeg",
        }),
        signal: AbortSignal.timeout(120_000),
      });

      if (!response.ok) {
        const details = await response.text();
        console.error(`OpenRouter image request failed (${response.status}):`, details.slice(0, 1200));
        if (response.status === 401 || response.status === 403) return { error: "auth" };
        if (response.status === 402) return { error: "credits" };
        if (response.status === 429) return { error: "busy" };
        return { error: "failed" };
      }

      const result = await response.json();
      const generated = result.data?.[0];
      if (!generated?.b64_json) return { error: "empty" };

      const mediaType = generated.media_type || "image/jpeg";
      if (!mediaType.startsWith("image/")) return { error: "empty" };

      return {
        image: `data:${mediaType};base64,${generated.b64_json}`,
        cost: typeof result.usage?.cost === "number" ? result.usage.cost : null,
      };
    } catch (error) {
      if (error?.name === "TimeoutError" || error?.name === "AbortError") {
        console.error("OpenRouter image generation timed out.");
        return { error: "timeout" };
      }
      console.error("Dress image generation failed:", error?.message || error);
      return { error: "failed" };
    }
  });