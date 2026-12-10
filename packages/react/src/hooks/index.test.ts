import { describe, expect, it } from "vitest";
import * as hooks from "./index";
import { useColorMode as reexported } from "./useColorMode";
import { useColorMode, useTheme } from "../providers/ThemeProvider";

describe("hooks entry", () => {
  it("re-exports the color-mode hooks from the provider, and the machine hooks", () => {
    expect(reexported).toBe(useColorMode);
    expect(hooks.useColorMode).toBe(useColorMode);
    expect(hooks.useTheme).toBe(useTheme);
    expect(typeof hooks.useMachine).toBe("function");
    expect(typeof hooks.useHydrated).toBe("function");
  });
});
