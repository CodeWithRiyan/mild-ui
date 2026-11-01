import * as React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mapViewCases } from "@mild-ui/test-cases/map-view";
import { assertCase } from "../../test-utils/assertCase";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { MapView, type MapViewProps } from "./MapView";

const NEVER_LOADS = () => new Promise<never>(() => undefined);

const renderCase = (props: Record<string, unknown>) =>
  render(
    <MapView
      mapStyle="https://example.test/style.json"
      center={[106.8, -6.2]}
      loadMaplibre={NEVER_LOADS}
      {...(props as Partial<MapViewProps>)}
    />,
  );

describe("MapView (shared cases from @mild-ui/test-cases)", () => {
  it.each(mapViewCases.cases)("$name", (testCase) => {
    const { container } = renderCase(testCase.props);
    assertCase(container, testCase);
  });
});

describe("MapView shared cases accessibility (axe-core)", () => {
  it.each(THEMES)("every case has no serious violation in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      for (const testCase of mapViewCases.cases) {
        const { container, unmount } = renderCase(testCase.props);
        expect(await seriousAxeViolations(container), testCase.name).toEqual([]);
        unmount();
      }
    });
  });
});
