// Keyboard contract of <Map>: the embedded map is an iframe (a tab stop whose content belongs to
// the map provider), followed by the link to the full map, the map's last tab stop.
// jsdom leaves iframes out of the tab order, so the contract starts at the link.
import type { ComponentKeyboard } from "../types";

const link = { role: "link" };

export const mapKeys: ComponentKeyboard = {
  component: "Map",
  scenarios: [
    {
      name: "the link to the full map is the map's last tab stop",
      props: { latitude: 48.8566, longitude: 2.3522, title: "Our office" },
      steps: [
        { key: "Tab", from: link, expect: { focus: "body" } },
        { key: "Shift+Tab", expect: { focus: link } },
      ],
    },
  ],
};

export default mapKeys;
