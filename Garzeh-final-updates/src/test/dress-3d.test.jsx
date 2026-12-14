import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { initialDesign, silhouettes, shoulders, sleeves, shawlStyles, ornamentPlacements } from "@/lib/tiraz/design";
import {
  buildDressBodyData,
  buildShawlData,
  buildSleeveData,
  getNecklineTopY,
  getOrnament3DPoints,
  getSilhouetteProfile,
  getSleeveConfig,
} from "@/lib/tiraz/dress3d";
import { PreviewStage } from "@/components/tiraz/PreviewStage";

describe("3D dress geometry and preview", () => {
  it("builds valid finite 3D body geometry for all silhouettes and necklines", () => {
    for (const silhouette of silhouettes) {
      for (const shoulder of shoulders) {
        const data = buildDressBodyData({ ...initialDesign, silhouette, shoulder }, 16, 12);
        expect(data.positions.length).toBeGreaterThan(0);
        expect(data.uvs.length).toBe((data.positions.length / 3) * 2);
        expect(data.indices.length).toBeGreaterThan(0);
        for (let i = 0; i < data.positions.length; i++) {
          expect(Number.isFinite(data.positions[i])).toBe(true);
        }
      }
    }
  });

  it("shapes Princess wider at the hem than Straight dress and cuts V-neck deeper at center front", () => {
    const scale = { bust: 1, waist: 1, hip: 1, length: 1, shoulder: 1, sleeve: 1 };
    const princessHem = getSilhouetteProfile({ ...initialDesign, silhouette: "Princess" }, 0, scale);
    const straightHem = getSilhouetteProfile({ ...initialDesign, silhouette: "Straight dress" }, 0, scale);
    expect(princessHem.rx).toBeGreaterThan(straightHem.rx);

    const vNeckFront = getNecklineTopY("V-neck", Math.PI / 2);
    const roundFront = getNecklineTopY("Round neck", Math.PI / 2);
    expect(vNeckFront).toBeLessThan(roundFront);
  });

  it("generates 3D sleeves for every sleeve option and omits them when Sleeveless", () => {
    expect(getSleeveConfig({ ...initialDesign, sleeve: "Sleeveless" })).toEqual([]);
    for (const sleeve of sleeves.filter((s) => s !== "Sleeveless")) {
      const cfgs = getSleeveConfig({ ...initialDesign, sleeve });
      expect(cfgs).toHaveLength(2);
      const data = buildSleeveData(cfgs[0], 12, 8);
      expect(data.positions.length).toBeGreaterThan(0);
      expect(data.indices.length).toBeGreaterThan(0);
    }
    const bell = buildSleeveData(getSleeveConfig({ ...initialDesign, sleeve: "Bell sleeves" })[0]);
    const long = buildSleeveData(getSleeveConfig({ ...initialDesign, sleeve: "Long sleeves" })[0]);
    expect(bell.cuffCenter.radius).toBeGreaterThan(long.cuffCenter.radius);
  });

  it("builds 3D draped shawl geometry and fringe attachment points", () => {
    expect(buildShawlData({ ...initialDesign, hasShawl: false })).toBeNull();
    for (const shawlStyle of shawlStyles) {
      const shawl = buildShawlData({
        ...initialDesign,
        hasShawl: true,
        shawlStyle,
        shawlTrim: "Fringe",
      });
      expect(shawl).not.toBeNull();
      expect(shawl.positions.length).toBeGreaterThan(0);
      expect(shawl.fringePositions.length).toBeGreaterThan(0);
      if (shawlStyle === "Head shawl") {
        let maxY = 0;
        for (let i = 1; i < shawl.positions.length; i += 3) {
          if (shawl.positions[i] > maxY) maxY = shawl.positions[i];
        }
        expect(maxY).toBeGreaterThan(1.75);
      }
    }
  });

  it("computes 3D ornament coordinates across placements and skips cuffs when sleeveless", () => {
    for (const ornamentPlacement of ornamentPlacements) {
      const pts = getOrnament3DPoints({
        ...initialDesign,
        goldCoins: true,
        ornamentPlacement,
        ornamentDensity: 60,
      });
      expect(pts.length).toBeGreaterThan(0);
    }
    expect(
      getOrnament3DPoints({
        ...initialDesign,
        goldCoins: true,
        ornamentPlacement: "Cuffs",
        sleeve: "Sleeveless",
      }),
    ).toEqual([]);
  });

  it("renders PreviewStage in 3D mode by default and switches to 2D pattern on click", () => {
    const t = (en) => en;
    render(<PreviewStage design={initialDesign} angle={0} setAngle={() => {}} t={t} />);
    const btn3d = screen.getByRole("button", { name: "3D View" });
    const btn2d = screen.getByRole("button", { name: "2D Pattern" });
    expect(btn3d).toHaveAttribute("aria-pressed", "true");
    expect(btn2d).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(btn2d);
    expect(btn2d).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});
