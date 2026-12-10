import type { Preview } from "@storybook/react";
import "../src/styles/globals.css";
import "../../../packages/core/dist/mild-ui.css";

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        // No color matcher: the components' color props (color, backgroundColor, ...) take token
        // names ("primary", "muted", "blue-500"), which a color picker cannot produce.
        date: /Date$/,
      },
    },
    docs: {
      toc: true,
      source: {
        state: "open",
      },
    },
    layout: "centered",
    // No default background: the canvas is the theme's own --mild-background (globals.css), so
    // the dark and high-contrast themes are previewed on their own background.
    backgrounds: {
      values: [
        { name: "light", value: "#ffffff" },
        { name: "dark", value: "#0f172a" },
      ],
    },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Components",
          "Layout",
          "Typography",
          "Navigation",
          "Feedback",
          "Overlay",
          "Disclosure",
          "Data Display",
        ],
      },
    },
  },
  globalTypes: {
    theme: {
      description: "Color mode applied as <html data-theme>, what the core stylesheet keys on",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
          { value: "high-contrast", title: "High contrast", icon: "contrast" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
  },
  decorators: [
    (story, context) => {
      const theme = ["dark", "high-contrast"].includes(context.globals.theme)
        ? context.globals.theme
        : "light";
      document.documentElement.setAttribute("data-theme", theme);
      // High contrast is a light palette.
      document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
      return story();
    },
  ],
};

export default preview;
