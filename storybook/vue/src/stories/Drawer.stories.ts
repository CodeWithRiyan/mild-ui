import type { Meta, StoryObj } from "@storybook/vue3";
import {
  Button,
  DialogBody,
  DialogCloseButton,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  Text,
} from "@mild-ui/vue";
import { defineComponent, h, ref, type PropType } from "vue";
import type { DrawerSide } from "@mild-ui/vue";

const meta: Meta<typeof Drawer> = {
  title: "Components/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "A modal dialog that slides in from a side of the screen: a Dialog (focus trap, Escape, the overlay, focus back to the trigger, scroll lock, on the shared overlay stack) whose panel, `DrawerContent`, is fixed to `side`. Compose it with the Dialog parts. Behaviour from `@mild-ui/primitives/dialog`; keyboard contract: `packages/test-cases/src/keyboard/drawer.keys.ts`.",
      },
    },
  },
  args: { open: false },
};

export default meta;

type Story = StoryObj<typeof Drawer>;

const Demo = defineComponent({
  props: {
    side: { type: String as PropType<DrawerSide>, required: true },
    defaultOpen: { type: Boolean, default: false },
  },
  setup(props) {
    const open = ref(props.defaultOpen);
    const close = () => (open.value = false);
    return () => [
      h(
        Button,
        { variant: "outline", onClick: () => (open.value = true) },
        () => `Open ${props.side}`,
      ),
      h(
        Drawer,
        {
          open: open.value,
          side: props.side,
          "onUpdate:open": (next: boolean) => (open.value = next),
        },
        () =>
          h(DrawerContent, () => [
            h(DialogHeader, () => [h(DialogTitle, () => "Filters"), h(DialogCloseButton)]),
            h(DialogBody, () =>
              h(Text, { as: "p" }, () => "Narrow the results by status, owner and date."),
            ),
            h(DialogFooter, () => [
              h(Button, { variant: "outline", onClick: close }, () => "Cancel"),
              h(Button, { onClick: close }, () => "Apply"),
            ]),
          ]),
      ),
    ];
  },
});

export const Default: Story = {
  render: () => ({
    components: { Demo },
    template: '<div class="p-6"><Demo side="right" /></div>',
  }),
};

/** One drawer per side. */
export const Sides: Story = {
  render: () => ({
    components: { Demo },
    template: `
      <div class="flex gap-3 p-6">
        <Demo side="left" />
        <Demo side="right" />
        <Demo side="top" />
        <Demo side="bottom" />
      </div>
    `,
  }),
};

/** Open on the right. */
export const Open: Story = {
  render: () => ({
    components: { Demo },
    template: '<div class="p-6"><Demo side="right" default-open /></div>',
  }),
};
