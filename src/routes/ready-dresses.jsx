import { createFileRoute } from "@tanstack/react-router";
import { CollectionPage } from "@/components/tiraz/Collection";
export const Route = createFileRoute("/ready-dresses")({
    validateSearch: (search) => ({ category: typeof search.category === "string" ? search.category : "" }),
    head: () => ({
        meta: [
            { title: "Aryam" },
            {
                name: "description",
                content: "Explore ivory linen, burgundy velvet, and olive Palestinian-inspired dresses with intricate Tatreez.",
            },
            { property: "og:title", content: "Ready Dresses — Aryam Collection" },
            {
                property: "og:description",
                content: "Discover timeless ready-to-wear dresses inspired by Palestinian embroidery.",
            },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
        ],
    }),
    component: CollectionPage,
});
