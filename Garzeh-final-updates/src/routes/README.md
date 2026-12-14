# Routes

TanStack Start uses file-based routing. Every `.jsx` file in this directory defines a route.
Do not create `src/pages/` or a separate app layout. The root layout is `src/routes/__root.jsx`.

## Conventions

| File | URL |
| --- | --- |
| `index.jsx` | `/` |
| `about.jsx` | `/about` |
| `users/index.jsx` | `/users` |
| `users/$id.jsx` | `/users/:id` (dynamic) |
| `_layout.jsx` | layout route (renders children via `<Outlet />`) |
| `__root.jsx` | app shell — wraps every page; preserve `<Outlet />` |

`routeTree.gen.js` is auto-generated. Do not edit it by hand.
