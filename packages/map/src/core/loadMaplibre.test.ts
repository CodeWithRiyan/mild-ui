import { describe, expect, it, vi } from "vitest";

const fakeModule = { Map: class {}, Marker: class {} };
vi.mock("maplibre-gl", () => fakeModule);

describe("loadMaplibre", () => {
  it("imports maplibre-gl on demand and hands back its module", async () => {
    const { loadMaplibre } = await import("./loadMaplibre");
    const module = await loadMaplibre();
    expect(module.Map).toBe(fakeModule.Map);
    expect(module.Marker).toBe(fakeModule.Marker);
  });
});
