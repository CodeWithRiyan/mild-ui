// Keyboard contract of <Rating> (APG radio group): one tab stop; Space checks the focused star;
// ArrowRight / ArrowDown move to the next star and check it, ArrowLeft / ArrowUp to the previous
// one (both wrap).
import type { ComponentKeyboard } from "../types";

const star = (count: number) => ({
  role: "radio",
  name: count === 1 ? "1 star" : `${count} stars`,
});
const checked = (count: number) => ({ ...star(count), attributes: { "aria-checked": "true" } });

export const ratingKeys: ComponentKeyboard = {
  component: "Rating",
  scenarios: [
    {
      name: "Tab reaches the first star, Space checks it, arrows change the value",
      props: {},
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: star(1) } },
        { key: "Space", expect: { state: [checked(1)], lastCall: { onValueChange: 1 } } },
        { key: "ArrowRight", expect: { focus: star(2), state: [checked(2)] } },
        { key: "ArrowRight", expect: { focus: star(3), lastCall: { onValueChange: 3 } } },
        { key: "ArrowLeft", expect: { focus: star(2), state: [checked(2)] } },
        { key: "ArrowUp", expect: { focus: star(1), calls: { onValueChange: 5 } } },
      ],
    },
    {
      name: "with a value, Tab lands on the checked star",
      props: { defaultValue: 4 },
      steps: [
        { key: "Tab", from: "start", expect: { focus: star(4), state: [checked(4)] } },
        { key: "ArrowDown", expect: { focus: star(5), state: [checked(5)] } },
      ],
    },
  ],
};

export default ratingKeys;
