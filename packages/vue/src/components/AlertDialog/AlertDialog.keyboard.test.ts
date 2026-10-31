import { defineComponent, h, ref } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "./index";

const Page = defineComponent({
  setup() {
    const open = ref(false);
    const cancel = ref<HTMLButtonElement | null>(null);
    return () => [
      h("button", { type: "button", onClick: () => (open.value = true) }, "Open"),
      h(
        AlertDialog,
        {
          open: open.value,
          "onUpdate:open": (next: boolean) => (open.value = next),
          leastDestructive: () => cancel.value,
        },
        () =>
          h(AlertDialogContent, () => [
            h(AlertDialogTitle, () => "Delete project?"),
            h(AlertDialogDescription, () => "This cannot be undone."),
            h(AlertDialogFooter, () => [
              h(
                "button",
                { ref: cancel, type: "button", onClick: () => (open.value = false) },
                "Cancel",
              ),
              h("button", { type: "button" }, "Confirm"),
            ]),
          ]),
      ),
      h("button", { type: "button" }, "Outside"),
    ];
  },
});

async function openDialog() {
  const user = userEvent.setup();
  render(Page);
  await user.tab();
  await user.keyboard("{Enter}");
  return user;
}
const button = (name: string) => screen.getByRole("button", { name });

describe("AlertDialog keyboard (APG alertdialog pattern)", () => {
  it("opens with Enter and focuses the least destructive action", async () => {
    await openDialog();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(button("Cancel")).toHaveFocus();
  });

  it("Tab moves forward through the dialog and wraps back to the first control", async () => {
    const user = await openDialog();
    await user.tab();
    expect(button("Confirm")).toHaveFocus();
    await user.tab();
    expect(button("Cancel")).toHaveFocus();
  });

  it("Shift+Tab moves backward and wraps to the last control", async () => {
    const user = await openDialog();
    await user.tab({ shift: true });
    expect(button("Confirm")).toHaveFocus();
    await user.tab({ shift: true });
    expect(button("Cancel")).toHaveFocus();
  });

  it("Tab never reaches content outside the dialog", async () => {
    const user = await openDialog();
    for (let step = 0; step < 6; step += 1) {
      await user.tab();
      expect(screen.getByRole("alertdialog")).toContainElement(
        document.activeElement as HTMLElement,
      );
    }
  });

  it("Escape closes the dialog and returns focus to the opener", async () => {
    const user = await openDialog();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(button("Open")).toHaveFocus();
  });
});
