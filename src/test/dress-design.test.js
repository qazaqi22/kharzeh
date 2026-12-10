import { describe, it, expect } from "vitest";
import { initialDesign, silhouettes, fabrics, measurements, saveDesign, loadDesign, validateMeasurements, shoulders, sleeves, normalizeDesign, designSteps, } from "@/lib/tiraz/design";
import { getDressGeometry, getEmbroideryPoints, getOrnamentPoints } from "@/lib/tiraz/preview";
describe("Dress customization rules", () => {
    it("offers all five requested silhouettes", () => {
        expect(silhouettes).toEqual([
            "A-line",
            "Princess",
            "Straight dress",
            "Wide traditional dress",
            "Modern embroidered dress",
        ]);
    });
    it("offers all six requested fabrics", () => {
        expect(fabrics).toEqual(["Silk", "Satin", "Chiffon", "Velvet", "Linen", "Cotton"]);
    });
    it("ends the studio at measurements with exactly five steps", () => {
        expect(designSteps).toEqual(["Silhouette", "Fabric", "Color", "Embroidery", "Measurements"]);
        expect(designSteps).toHaveLength(5);
    });
    it("collects all seven measurements before saving", () => {
        expect(measurements).toEqual([
            "Height",
            "Shoulder width",
            "Bust",
            "Waist",
            "Hip",
            "Sleeve length",
            "Dress length",
        ]);
        expect(validateMeasurements({ Height: 170 })).toBe(false);
        expect(validateMeasurements(Object.fromEntries(measurements.map((m) => [m, 70])))).toBe(true);
    });
    it("saves the complete configuration locally and restores it", () => {
        const design = {
            ...initialDesign,
            silhouette: "Princess",
            fabric: "Velvet",
            color: "burgundy",
            pattern: "Diamonds",
            placement: "All over",
            embroideryColor: "gold",
            density: 80,
            measurements: {
                Height: 170,
                "Shoulder width": 40,
                Bust: 90,
                Waist: 72,
                Hip: 100,
                "Sleeve length": 60,
                "Dress length": 145,
            },
        };
        saveDesign(localStorage, design);
        expect(loadDesign(localStorage)).toMatchObject(design);
    });
    it("ignores malformed saved configurations", () => {
        localStorage.setItem("tiraz-design", "invalid");
        expect(loadDesign(localStorage)).toBeNull();
    });
    it("offers off shoulder alongside the other shoulder shapes for every silhouette", () => {
        expect(shoulders).toContain("Off shoulder");
        for (const silhouette of silhouettes) {
            const standard = getDressGeometry({ ...initialDesign, silhouette });
            for (const shoulder of shoulders.filter((value) => value !== "Round neck")) {
                expect(getDressGeometry({ ...initialDesign, silhouette, shoulder }).body).not.toBe(standard.body);
            }
        }
    });
    it("applies every sleeve option independently of the dress silhouette", () => {
        for (const silhouette of silhouettes) {
            const paths = sleeves.map((sleeve) => getDressGeometry({ ...initialDesign, silhouette, sleeve }).sleevePaths);
            expect(new Set(paths.map((value) => JSON.stringify(value))).size).toBe(7);
            expect(getDressGeometry({ ...initialDesign, silhouette, sleeve: "Sleeveless" }).sleevePaths).toEqual([]);
        }
    });
    it("preserves an optional shawl and all its details when saved", () => {
        const design = {
            ...initialDesign,
            hasShawl: true,
            shawlStyle: "Head shawl",
            shawlLength: "Short shawl",
            shawlColor: "olive",
            shawlFabric: "Silk",
            shawlTrim: "Fringe",
        };
        saveDesign(localStorage, design);
        expect(loadDesign(localStorage)).toMatchObject(design);
        saveDesign(localStorage, { ...design, hasShawl: false });
        expect(loadDesign(localStorage)?.hasShawl).toBe(false);
    });
    it("allows gold coins and beads together or independently and restores their settings", () => {
        for (const [goldCoins, beads] of [
            [true, false],
            [false, true],
            [true, true],
        ]) {
            const design = {
                ...initialDesign,
                goldCoins,
                beads,
                ornamentPlacement: "Waist",
                ornamentDensity: 80,
            };
            saveDesign(localStorage, design);
            expect(loadDesign(localStorage)).toMatchObject(design);
        }
        expect(getOrnamentPoints({ ...initialDesign, ornamentDensity: 80 })).toHaveLength(12);
    });
    it("defaults older saved designs to long sleeves without shawl or ornaments", () => {
        localStorage.setItem("tiraz-design", JSON.stringify({ silhouette: "Princess", fabric: "Silk", color: "rose" }));
        expect(loadDesign(localStorage)).toMatchObject({
            shoulder: "Round neck",
            sleeve: "Long sleeves",
            hasShawl: false,
            goldCoins: false,
            beads: false,
        });
        expect(normalizeDesign({ ...initialDesign, shoulder: "invalid" }).shoulder).toBe("Round neck");
    });
    it("restricts embroidery to the selected garment regions", () => {
        for (const [placement, regions] of [
            ["Chest & cuffs", ["chest", "cuffs"]],
            ["Hem & sleeves", ["hem", "sleeves", "cuffs"]],
            ["All over", ["chest", "skirt", "hem", "sleeves", "cuffs"]],
        ]) {
            expect(new Set(getEmbroideryPoints({ ...initialDesign, placement }).map(p => p.region))).toEqual(new Set(regions));
        }
    });
    it("keeps complete chest and hem motifs inset for every silhouette", () => {
        for (const silhouette of silhouettes) {
            const design = { ...initialDesign, silhouette, placement: "All over", density: 100 };
            const { left, right } = getDressGeometry(design);
            for (const point of getEmbroideryPoints(design)) {
                if (point.region === "chest") {
                    expect(point.x - point.size / 2).toBeGreaterThanOrEqual(148);
                    expect(point.x + point.size / 2).toBeLessThanOrEqual(212);
                    expect(point.y + point.size / 2).toBeLessThan(195);
                }
                if (point.region === "hem") {
                    expect(point.x - point.size / 2).toBeGreaterThan(left);
                    expect(point.x + point.size / 2).toBeLessThan(right);
                    expect(point.y + point.size / 2).toBeLessThan(425);
                }
            }
        }
    });
    it("aligns cuffs symmetrically to each sleeve and omits them without sleeves", () => {
        expect(getEmbroideryPoints({ ...initialDesign, sleeve: "Sleeveless" }).some(p => p.region === "cuffs")).toBe(false);
        for (const sleeve of sleeves.filter(s => s !== "Sleeveless")) {
            const cuffs = getEmbroideryPoints({ ...initialDesign, sleeve }).filter(p => p.region === "cuffs");
            expect(cuffs.length).toBeGreaterThan(0);
            for (const point of cuffs) {
                expect(cuffs.some(other => Math.abs(other.x - (360 - point.x)) < 0.001 && other.y === point.y)).toBe(true);
                expect(point.y).toBeLessThan(getDressGeometry({ ...initialDesign, sleeve }).sleeveEnd);
            }
        }
    });
});
