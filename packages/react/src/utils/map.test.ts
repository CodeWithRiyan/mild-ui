import { describe, expect, it } from "vitest";
import { boundingBox, openStreetMapEmbedUrl, openStreetMapUrl } from "./map";

const jakarta = { latitude: -6.2, longitude: 106.8, zoom: 12, marker: true };

describe("boundingBox", () => {
  it("centers the box on the point", () => {
    const [minLon, minLat, maxLon, maxLat] = boundingBox(jakarta);
    expect((minLon + maxLon) / 2).toBeCloseTo(106.8, 4);
    expect((minLat + maxLat) / 2).toBeCloseTo(-6.2, 4);
  });

  it("shrinks as the zoom grows", () => {
    const wide = boundingBox({ ...jakarta, zoom: 4 });
    const narrow = boundingBox({ ...jakarta, zoom: 16 });
    expect(wide[2] - wide[0]).toBeGreaterThan(narrow[2] - narrow[0]);
  });

  it("clamps the zoom to 1..19 and the corners to valid coordinates", () => {
    expect(boundingBox({ ...jakarta, zoom: 99 })).toEqual(boundingBox({ ...jakarta, zoom: 19 }));
    const [minLon, minLat, maxLon, maxLat] = boundingBox({ latitude: 89, longitude: 179, zoom: 1 });
    expect(minLon).toBeGreaterThanOrEqual(-180);
    expect(maxLon).toBeLessThanOrEqual(180);
    expect(minLat).toBeGreaterThanOrEqual(-90);
    expect(maxLat).toBeLessThanOrEqual(90);
  });
});

describe("openStreetMapEmbedUrl", () => {
  it("adds the marker only when asked", () => {
    const withMarker = new URL(openStreetMapEmbedUrl(jakarta));
    expect(withMarker.searchParams.get("marker")).toBe("-6.2,106.8");
    expect(withMarker.searchParams.get("layer")).toBe("mapnik");

    const withoutMarker = new URL(openStreetMapEmbedUrl({ ...jakarta, marker: false }));
    expect(withoutMarker.searchParams.has("marker")).toBe(false);
  });
});

describe("openStreetMapUrl", () => {
  it("links to the map position, with the pin only when marked", () => {
    expect(openStreetMapUrl(jakarta)).toBe(
      "https://www.openstreetmap.org/?mlat=-6.2&mlon=106.8#map=12/-6.2/106.8",
    );
    expect(openStreetMapUrl({ ...jakarta, marker: false, zoom: 30 })).toBe(
      "https://www.openstreetmap.org/#map=19/-6.2/106.8",
    );
  });
});
