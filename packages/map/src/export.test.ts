// Public API stability test: each entry point must keep exporting the names listed here.
import { describe, expect, it } from "vitest";
import * as core from "./index";
import * as react from "./react";
import * as vue from "./vue";

describe("@mild-ui/map entry points", () => {
  it("the root exports the framework-agnostic controller and loader", () => {
    expect(Object.keys(core)).toEqual(
      expect.arrayContaining(["createMapController", "loadMaplibre"]),
    );
  });

  it("the React entry exports MapView and nothing from Vue", () => {
    expect(react.MapView).toBeDefined();
    expect(Object.keys(react)).toEqual(["MapView"]);
  });

  it("the Vue entry exports MapView and nothing from React", () => {
    expect(vue.MapView).toBeDefined();
    expect(Object.keys(vue)).toEqual(["MapView"]);
  });
});
