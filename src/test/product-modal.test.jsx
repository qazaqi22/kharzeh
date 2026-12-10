import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import { products } from "@/lib/tiraz/products";
import { ProductGrid } from "@/components/tiraz/Products";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/components/tiraz/Shell", () => ({
  useLanguage: () => ({
    lang: "en",
    t: (en) => en,
  }),
}));

describe("Product detail modal overlay", () => {
  it("opens an accessible overlay dialog inside document.body for every product", () => {
    const { container } = render(<ProductGrid products={products} />);
    const viewButtons = screen.getAllByRole("button", { name: /View Details/i });
    expect(viewButtons).toHaveLength(products.length);

    for (let i = 0; i < products.length; i++) {
      fireEvent.click(viewButtons[i]);
      const dialog = screen.getByRole("dialog");
      expect(dialog).toBeInTheDocument();
      // Portal renders into document.body, outside the product grid container
      expect(container.contains(dialog)).toBe(false);
      expect(document.body.contains(dialog)).toBe(true);
      expect(within(dialog).getByRole("heading", { name: products[i].name })).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Close details/i }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    }
  });

  it("includes fixed modal, product grid, and review-row styles globally for every route", () => {
    const globalCss = fs.readFileSync(
      path.resolve(process.cwd(), "src/styles/global.css"),
      "utf8",
    );
    expect(globalCss).toMatch(/\.modal-backdrop\s*\{[^}]*position:\s*fixed/s);
    expect(globalCss).toMatch(/\.detail-modal\s*\{/);
    expect(globalCss).toMatch(/\.review-row\s*\{/);
    expect(globalCss).toMatch(/\.product-grid\s*\{/);
  });
});
