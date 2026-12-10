# Garzeh project structure

- `src/routes/`: route entry files (URL-to-page mapping).
- `src/components/tiraz/`: reusable Garzeh UI and page components.
- `src/components/ui/`: shared UI primitives.
- `src/styles/global.css`: Tailwind directives, design tokens, resets, and shared styles.
- `src/styles/pages/`: page-specific styles (`home.css`, `collection.css`, `design.css`).
- `src/assets/`: original Lovable image descriptors; `src/assets/images/` is for new local images.
- `src/lib/`: data, design logic, helpers, and server functions.

Page components import their own page stylesheet. Keep shared styles in `global.css`; add page-only selectors to the matching page stylesheet.
