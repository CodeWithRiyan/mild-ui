import TabsRoot from "./Tabs.vue";
import TabsList from "./TabsList.vue";
import TabsTrigger from "./TabsTrigger.vue";
import TabsContent from "./TabsContent.vue";

export { TabsList, TabsTrigger, TabsContent };

/**
 * Tabs root with its parts as properties: `Tabs.List`, `Tabs.Trigger` and `Tabs.Panel`. The flat
 * names (`TabsList`, `TabsTrigger`, `TabsContent`) stay exported and are the same components.
 */
export const Tabs = /* @__PURE__ */ Object.assign(TabsRoot, {
  List: TabsList,
  Trigger: TabsTrigger,
  Panel: TabsContent,
});
export { useTabsContext, tabId, tabPanelId } from "./context";
export type { TabsContextValue } from "./context";
export type {
  TabsProps,
  TabsTriggerProps,
  TabsContentProps,
  TabsVariant,
  TabsSize,
  TabsOrientation,
  TabsActivation,
} from "../../types/tabs";
