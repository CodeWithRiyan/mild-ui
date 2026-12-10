// Keyboard contract of <FileUpload>: the "Choose files" button, then the list of files as one
// tab stop (ArrowUp / ArrowDown move between them); Delete or Backspace removes the focused file
// and focus goes to the next one, else the previous, else back to the button.
import type { ComponentKeyboard } from "../types";
import { makeFiles } from "../cases/file-upload.cases";

const button = { role: "button", name: "Choose files" };
const item = (index: number, name: string) => ({
  selector: "[data-file-item]",
  index,
  attributes: { "data-file-name": name },
});
const at = (index: number) => ({ selector: "[data-file-item]", index });

export const fileUploadKeys: ComponentKeyboard = {
  component: "FileUpload",
  scenarios: [
    {
      name: "Delete or Backspace removes the focused file; focus stays in the list, then leaves",
      props: { defaultValue: makeFiles() },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: button } },
        { key: "Tab", expect: { focus: at(0), state: [item(0, "report.pdf")] } },
        { key: "ArrowDown", expect: { focus: at(1), state: [item(1, "photo.png")] } },
        {
          key: "Delete",
          expect: { focus: at(1), state: [item(1, "notes.txt")], calls: { onValueChange: 1 } },
        },
        {
          key: "Backspace",
          expect: { focus: at(0), state: [item(0, "report.pdf")], calls: { onValueChange: 2 } },
        },
        { key: "Delete", expect: { focus: button, calls: { onValueChange: 3 } } },
      ],
    },
  ],
};

export default fileUploadKeys;
