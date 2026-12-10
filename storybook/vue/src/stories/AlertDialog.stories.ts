import type { Meta, StoryObj } from "@storybook/vue3";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  Button,
} from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof AlertDialog> = {
  title: "Overlay/AlertDialog",
  component: AlertDialog,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A `Dialog` with `role="alertdialog"` for confirmations that interrupt the user (`v-model:open`). The overlay does not close it and focus starts on the least destructive action (`leastDestructive`); Escape still cancels. Behaviour from `@mild-ui/primitives/dialog`, per the [WAI-ARIA APG alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) pattern; keyboard and focus tests: `packages/vue/src/components/AlertDialog/AlertDialog.test.ts`.',
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl", "full"] },
    closeOnEscape: { control: "boolean" },
    blurOverlay: { control: "boolean" },
  },
  args: { size: "sm" },
};

export default meta;

type Story = StoryObj<typeof AlertDialog>;

export const Default: Story = {
  render: (args) => ({
    components: {
      AlertDialog,
      AlertDialogContent,
      AlertDialogTitle,
      AlertDialogDescription,
      AlertDialogFooter,
      Button,
    },
    setup() {
      const open = ref(false);
      const cancel = ref<{ $el: HTMLElement } | null>(null);
      return { args, open, cancel };
    },
    template: `
      <Button variant="destructive" @click="open = true">Delete project</Button>
      <AlertDialog v-bind="args" v-model:open="open" :least-destructive="() => cancel?.$el">
        <AlertDialogContent>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone. All data will be removed.</AlertDialogDescription>
          <AlertDialogFooter>
            <Button ref="cancel" variant="outline" @click="open = false">Cancel</Button>
            <Button variant="destructive" @click="open = false">Delete</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    `,
  }),
};
