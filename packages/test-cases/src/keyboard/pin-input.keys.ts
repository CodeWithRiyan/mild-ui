// Keyboard contract of <PinInput>: typing a digit fills the box and moves to the next one,
// Backspace on an empty box goes back and clears it, the last digit completes the code.
import type { ComponentKeyboard } from "../types";

const box = (n: number) => ({ role: "textbox", name: `Digit ${n} of 4` });
const holds = (n: number, value: string) => ({ ...box(n), value });

export const pinInputKeys: ComponentKeyboard = {
  component: "PinInput",
  scenarios: [
    {
      name: "typing moves forward, Backspace on an empty box moves back, the last digit completes",
      props: {},
      handlers: ["onValueChange", "onComplete"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: box(1) } },
        { key: "4", expect: { focus: box(2), state: [holds(1, "4")] } },
        { key: "2", expect: { focus: box(3), lastCall: { onValueChange: "42" } } },
        {
          key: "Backspace",
          expect: { focus: box(2), state: [holds(2, "")], lastCall: { onValueChange: "4" } },
        },
        { key: "9", expect: { focus: box(3), state: [holds(2, "9")] } },
        { key: "1", expect: { focus: box(4), calls: { onComplete: 0 } } },
        {
          key: "7",
          expect: {
            focus: box(4),
            state: [holds(4, "7")],
            calls: { onComplete: 1 },
            lastCall: { onComplete: "4917" },
          },
        },
        { key: "ArrowLeft", expect: { focus: box(3) } },
        { key: "Home", expect: { focus: box(1) } },
        { key: "End", expect: { focus: box(4) } },
      ],
    },
  ],
};

export default pinInputKeys;
