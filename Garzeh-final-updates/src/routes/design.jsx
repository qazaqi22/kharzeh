import { jsx as _jsx } from "react/jsx-runtime";
import { createFileRoute } from "@tanstack/react-router";
import { StudioPage } from "@/components/tiraz/Studio";
export const Route = createFileRoute("/design")({
    validateSearch: (search) => typeof search["inspired"] === "string" ? { inspired: search["inspired"] } : {},
    head: () => ({
        meta: [
            { title: "Design Your Dress — Garzeh Studio" },
            {
                name: "description",
                content: "Create your own Palestinian-inspired dress. Choose silhouette, fabric, colors, Tatreez, and measurements with a live preview.",
            },
            { property: "og:title", content: "Design Your Dress — Garzeh Studio" },
            {
                property: "og:description",
                content: "Your fabric. Your colors. Your Tatreez. Create and save a bespoke dress design.",
            },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
        ],
    }),
    component: DesignRoute,
});
function DesignRoute() {
    const { inspired } = Route.useSearch();
    return _jsx(StudioPage, { inspired: inspired });
}
