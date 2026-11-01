import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3";
import {
  Alert,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Spinner,
} from "@mild-ui/vue";

const meta: Meta<typeof Drawer> = {
  title: "Overlay/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A modal dialog attached to one edge of the viewport ([APG dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)). Built on `Dialog` (`@mild-ui/primitives/dialog`): focus trap, Escape, scroll lock and focus return. Tests: `packages/vue/src/components/Drawer/Drawer.test.ts`.",
      },
    },
  },
  argTypes: {
    side: { control: "select", options: ["left", "right", "top", "bottom"] },
    size: { control: "select", options: ["sm", "md", "lg", "full"] },
  },
  args: { open: false },
};

export default meta;

type Story = StoryObj<typeof Drawer>;

const parts = {
  Alert,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Spinner,
};

function demo(body: string, startOpen = false, sides: string[] = ["right"]): Story["render"] {
  return (args) => ({
    components: parts,
    setup: () => ({ args, open: ref(startOpen), sides }),
    template: `
      <div class="flex gap-3">
        <template v-for="side in sides" :key="side">
          <Button @click="open = true">Open drawer</Button>
          <Drawer v-bind="args" :side="side" :open="open" @update:open="open = $event">
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Filters</DrawerTitle>
                <DrawerDescription>Narrow the list.</DrawerDescription>
                <DrawerCloseButton />
              </DrawerHeader>
              <DrawerBody>${body}</DrawerBody>
              <DrawerFooter><Button @click="open = false">Apply</Button></DrawerFooter>
            </DrawerContent>
          </Drawer>
        </template>
      </div>`,
  });
}

export const Default: Story = { render: demo("Anything goes in here.") };

export const Sides: Story = {
  render: demo("Opens from the chosen side.", false, ["left", "right", "top", "bottom"]),
};

export const Empty: Story = { render: demo("<p>No filters yet.</p>", true) };

export const Loading: Story = {
  render: demo(
    '<div aria-busy="true" class="flex items-center gap-2"><Spinner size="sm" /> Loading filters</div>',
    true,
  ),
};

export const ErrorState: Story = {
  render: demo('<Alert status="error" title="Could not load the filters" />', true),
};
