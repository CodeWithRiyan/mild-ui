// Keyboard contract of <Breadcrumb>: the trail's links are tab stops in order; the current page
// is not a link, so Tab leaves the trail after the last link.
import type { ComponentKeyboard } from "../types";

const trail = [
  { label: "Home", href: "/" },
  { label: "Docs", href: "/docs" },
  { label: "Breadcrumb" },
];

export const breadcrumbKeys: ComponentKeyboard = {
  component: "Breadcrumb",
  scenarios: [
    {
      name: "Tab walks the links and skips the current page",
      props: { items: trail },
      steps: [
        { key: "Tab", from: "start", expect: { focus: { role: "link", name: "Home" } } },
        { key: "Tab", expect: { focus: { role: "link", name: "Docs" } } },
        { key: "Tab", expect: { focus: "body" } },
      ],
    },
  ],
};

export default breadcrumbKeys;
