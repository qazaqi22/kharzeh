import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/tiraz/Editorial";
export const Route = createFileRoute("/")({
    head: () => ({
        meta: [
            { title: "Garzeh — Every Stitch Tells a Story" },
            {
                name: "description",
                content: "Discover Palestinian-inspired couture, timeless Tatreez dresses, and your own bespoke design at Garzeh.",
            },
            { property: "og:title", content: "Garzeh — Every Stitch Tells a Story" },
            {
                property: "og:description",
                content: "Palestinian heritage, reimagined through timeless dresses and bespoke Tatreez.",
            },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
        ],
    }),
    component: HomePage,
});
