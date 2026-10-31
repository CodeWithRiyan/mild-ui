// packages/vue/src/test-setup.ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/vue";
import { afterEach } from "vitest";

// Testing Library only auto-cleans when test globals are on; this project keeps them off.
afterEach(() => cleanup());

// Node 25 ships an experimental global `localStorage` that shadows jsdom's and has no working
// methods without --localstorage-file. Replace it with an in-memory Storage so tests behave the
// same on every supported Node version.
function createMemoryStorage(): Storage {
  const entries = new Map<string, string>();
  return {
    get length() {
      return entries.size;
    },
    clear: () => entries.clear(),
    getItem: (key) => entries.get(key) ?? null,
    key: (index) => [...entries.keys()][index] ?? null,
    removeItem: (key) => void entries.delete(key),
    setItem: (key, value) => void entries.set(key, String(value)),
  };
}

if (typeof window !== "undefined" && typeof window.localStorage?.clear !== "function") {
  const storage = createMemoryStorage();
  Object.defineProperty(window, "localStorage", { value: storage, configurable: true });
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
}
