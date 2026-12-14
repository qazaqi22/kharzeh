import { createServerFn } from "@tanstack/react-start";
import { generateImage, GatewayError } from "@lovable.dev/ai-gateway";
import { normalizeDesign } from "./design";
import { buildDressPrompt } from "./ai-prompt";
export const generateDressImage = createServerFn({ method: "POST" })
    .inputValidator((d) => {
    const input = (d ?? {});
    const view = input.view === "side" || input.view === "back" ? input.view : "front";
    return { design: normalizeDesign(input.design), view };
})
    .handler(async ({ data }) => {
    try {
        const res = await generateImage({
            model: "openai/gpt-image-2.5-sunburst",
            prompt: buildDressPrompt(data.design, data.view),
            size: "1024x1536",
            quality: "medium",
            output_format: "jpeg",
        });
        const b64 = res.data?.[0]?.b64_json;
        if (!b64)
            return { error: "empty" };
        return { image: `data:image/jpeg;base64,${b64}` };
    }
    catch (e) {
        console.error("dress image failed", e instanceof GatewayError ? e.code : e);
        if (e instanceof GatewayError && e.httpStatus === 402)
            return { error: "credits" };
        if (e instanceof GatewayError && e.httpStatus === 429)
            return { error: "busy" };
        return { error: "failed" };
    }
});
