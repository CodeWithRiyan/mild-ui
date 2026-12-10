import type { Meta, StoryObj } from "@storybook/vue3";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Tooltip,
} from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Dialog> = {
  title: "Overlay/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Modal dialog (`v-model:open`). While open it renders in a teleport under an overlay, traps focus, locks the page scroll, closes on Escape (and on the overlay) and returns focus to the trigger. For destructive confirmations use `AlertDialog` (Overlay/AlertDialog). Dialogs, alert dialogs and tooltips share one overlay stack: Escape and overlay clicks go to the topmost one only (see the Nested story). Behaviour from `@mild-ui/primitives/dialog`, per the [WAI-ARIA APG dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) pattern; keyboard and focus tests: `packages/vue/src/components/Dialog/Dialog.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl", "full"] },
    closeOnOverlayClick: { control: "boolean" },
    closeOnEscape: { control: "boolean" },
    blurOverlay: { control: "boolean" },
  },
  args: { size: "md" },
};

export default meta;

type Story = StoryObj<typeof Dialog>;

export const Default: Story = {
  render: (args) => ({
    components: {
      Dialog,
      DialogContent,
      DialogHeader,
      DialogTitle,
      DialogDescription,
      DialogBody,
      DialogFooter,
      DialogCloseButton,
      Button,
      Input,
      Label,
    },
    setup() {
      const open = ref(false);
      return { args, open };
    },
    template: `
      <Button @click="open = true">Edit profile</Button>
      <Dialog v-model:open="open" v-bind="args">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>Make changes to your profile here.</DialogDescription>
            <div class="flex flex-col gap-1 mt-3">
              <Label for="name">Name</Label>
              <Input id="name" model-value="Ada Lovelace" />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" @click="open = false">Cancel</Button>
            <Button @click="open = false">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    `,
  }),
};

/** A dialog that opens an alert dialog, with tooltips in both: three overlays on one stack. */
export const Nested: Story = {
  render: () => ({
    components: {
      AlertDialog,
      AlertDialogBody,
      AlertDialogContent,
      AlertDialogDescription,
      AlertDialogFooter,
      AlertDialogHeader,
      AlertDialogTitle,
      Button,
      Dialog,
      DialogBody,
      DialogCloseButton,
      DialogContent,
      DialogDescription,
      DialogFooter,
      DialogHeader,
      DialogTitle,
      Tooltip,
    },
    setup() {
      const open = ref(false);
      const confirm = ref(false);
      const cancel = ref<{ $el: HTMLElement } | null>(null);
      return { open, confirm, cancel };
    },
    template: `
      <Button @click="open = true">Open settings</Button>
      <Dialog v-model:open="open" size="sm">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>
              Open the confirmation, then press Escape repeatedly. Each press closes the topmost overlay only: the tooltip on Cancel, the alert dialog, the tooltip on Delete account (focus is back on it), then this dialog.
            </DialogDescription>
          </DialogBody>
          <DialogFooter>
            <Tooltip label="Asks before deleting">
              <Button variant="destructive" @click="confirm = true">Delete account</Button>
            </Tooltip>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog v-model:open="confirm" :least-destructive="() => cancel?.$el">
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete the account?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogBody>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Tooltip label="Keep the account">
              <Button ref="cancel" variant="outline" @click="confirm = false">Cancel</Button>
            </Tooltip>
            <Button variant="destructive" @click="confirm = false">Delete</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    `,
  }),
};
