# Garzeh — Palestinian Couture

A React application built with JavaScript (JS/JSX), TanStack Start, and Tailwind CSS.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Project notes

- Application source is JavaScript/JSX; TypeScript source files have been converted.
- Tailwind CSS is intentionally retained so the existing design and styling remain unchanged.
- `tsconfig.json` is retained only for the Vite/TanStack path-alias configuration (`@/`). It is not application source code.
- Route files live in `src/routes/`; the route tree is generated automatically.
