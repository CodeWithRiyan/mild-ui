import type { Meta, StoryObj } from "@storybook/vue3";
import {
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
} from "@mild-ui/vue";
import { h, ref } from "vue";

const meta: Meta<typeof Dialog> = {
  title: "Overlay/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Modal dialog (`v-model:open`). While open it renders in a teleport under an overlay, traps focus, locks the page scroll, closes on Escape (and on the overlay) and returns focus to the trigger. `AlertDialog` is `role="alertdialog"`: the overlay does not close it and focus starts on the least destructive action. Behaviour from `@mild-ui/primitives/dialog`, per the [WAI-ARIA APG dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) patterns; keyboard and focus tests: `packages/vue/src/components/Dialog/Dialog.test.ts` and `AlertDialog/AlertDialog.test.ts`.',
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

/** The parts as properties of the root; the flat names above are the same components. */
export const CompoundNames: Story = {
  render: () => ({
    setup() {
      const open = ref(false);
      return () => [
        h(Button, { onClick: () => (open.value = true) }, () => "Open dialog"),
        h(
          Dialog,
          { open: open.value, "onUpdate:open": (value: boolean) => (open.value = value) },
          () =>
            h(Dialog.Content, null, () => [
              h(Dialog.Header, null, () => [
                h(Dialog.Title, null, () => "Compound names"),
                h(Dialog.CloseButton),
              ]),
              h(Dialog.Body, null, () =>
                h(Dialog.Description, null, () => "The parts are properties of Dialog."),
              ),
            ]),
        ),
      ];
    },
  }),
};
