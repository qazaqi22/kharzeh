import { createFileRoute } from "@tanstack/react-router";
import { StoryPage } from "@/components/tiraz/Editorial";
export const Route = createFileRoute("/our-story")({
    head: () => ({
        meta: [
            { title: "Our Palestinian Roots — Garzeh" },
            {
                name: "description",
                content: "The Palestinian craft, women, and embroidery heritage behind the Garzeh atelier.",
            },
            { property: "og:title", content: "Our Palestinian Roots — Garzeh" },
            {
                property: "og:description",
                content: "Rooted in heritage. Made for today. Discover the story behind Garzeh.",
            },
            { property: "og:type", content: "website" },
            { name: "twitter:card", content: "summary_large_image" },
        ],
    }),
    component: StoryPage,
});
