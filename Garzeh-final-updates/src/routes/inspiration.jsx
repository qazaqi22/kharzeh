import { createFileRoute } from "@tanstack/react-router";
import { InspirationPage } from "@/components/tiraz/Editorial";
export const Route = createFileRoute("/inspiration")({
    head: () => ({
        meta: [
            { title: "The Inspiration Journal — Garzeh" },
            {
                name: "description",
                content: "Explore Palestinian Tatreez patterns, couture fabrics, and handmade details to inspire your dress.",
            },
            { property: "og:title", content: "The Inspiration Journal — Garzeh" },
            {
                property: "og:description",
                content: "A world of textures, Tatreez motifs, and stories from Garzeh.",
            },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
        ],
    }),
    component: InspirationPage,
});
