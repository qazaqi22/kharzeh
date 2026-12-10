<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Project architecture

- Keep feature components and pure dress configuration logic in JavaScript/JSX; retain typed TanStack route wrappers for routing compatibility.
- Share language and navigation through the root Shell so every page has consistent English/Arabic layout.
- Keep dress designs on the customer's device for this frontend prototype; consultation actions must never imply a completed booking.
- Use layered SVG dress previews driven by the same configuration that is saved, so controls and review cannot diverge.
- Keep visual tokens and shared page styles in src/styles.css; use Button variants for boutique actions.

- Render product dialogs through a body portal and keep page reveals free of transforms so dialogs stay above navigation and scroll within the viewport.
- Retain existing device-storage keys when renaming the brand so saved designs and language choices survive.
- Normalize new customization fields against defaults so older saved dresses remain usable; keep shoulder/sleeve geometry independent of silhouette.
- Keep accessory controls and review labels in DressDetails, geometry in pure preview logic, and optional shawls in a separate SVG layer; render all garment pieces with the same solid fabric token.
- Position whole embroidery motifs through pure preview geometry, with sleeve-relative cuffs and inset body rows, to avoid chopped tiles and mismatched placement.
- Drive studio navigation from the five-step configuration list and keep saving/downloading with measurements, so no separate review step is required.
