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
          '`role="alertdialog"` modal for a destructive or urgent decision (`v-model:open`). The overlay does not close it; focus starts on the least destructive action (`leastDestructive`). Keys: Tab and Shift+Tab cycle inside the dialog (focus trap), Escape closes it and returns focus to the opener. Driven by `@mild-ui/primitives/dialog`; pattern: [WAI-ARIA APG alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/). Keyboard tests: `AlertDialog/AlertDialog.keyboard.test.ts`.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof AlertDialog>;

export const Default: Story = {
  render: () => ({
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
      return { open, cancel };
    },
    template: `
      <Button variant="destructive" @click="open = true">Delete project</Button>
      <AlertDialog v-model:open="open" :least-destructive="() => cancel?.$el">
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
