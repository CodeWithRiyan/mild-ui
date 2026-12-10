// Keyboard contract of <TimePicker> (two APG spinbuttons, then a button that opens two APG
// listboxes): ArrowUp / ArrowDown change the focused segment, ArrowLeft / ArrowRight move between
// them, digits type a value (two digits, or one that cannot start a longer number, move on),
// Backspace empties a segment. By default the time runs from 00:00 to 12:00: at 12 the minute is
// 00 and locked. In the list, Enter on an hour moves to the minutes, Enter on a minute closes it.
// The value is "HH:mm" once both are set, else null.
import type { ComponentKeyboard } from "../types";

const hour = { role: "spinbutton", name: "Hour" };
const minute = { role: "spinbutton", name: "Minute" };
const button = { role: "button", name: "Choose time" };
const hours = { role: "listbox", name: "Hours" };
const minutes = { role: "listbox", name: "Minutes" };
const at = (target: typeof hour, text: string) => ({ ...target, text });
const option = (name: string, index = 0) => ({ role: "option", name, index });

export const timePickerKeys: ComponentKeyboard = {
  component: "TimePicker",
  scenarios: [
    {
      name: "arrows step and move, digits type and move on, 12 locks the minute at 00",
      props: { defaultValue: "09:30" },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: hour, state: [at(hour, "09")] } },
        {
          key: "ArrowUp",
          expect: { state: [at(hour, "10")], lastCall: { onValueChange: "10:30" } },
        },
        { key: "ArrowRight", expect: { focus: minute } },
        {
          key: "ArrowDown",
          expect: { state: [at(minute, "29")], lastCall: { onValueChange: "10:29" } },
        },
        { key: "ArrowLeft", expect: { focus: hour } },
        { key: "1", expect: { focus: hour, state: [at(hour, "01")] } },
        {
          key: "2",
          expect: {
            focus: minute,
            state: [
              at(hour, "12"),
              { ...minute, text: "00", attributes: { "aria-readonly": "true" } },
            ],
            lastCall: { onValueChange: "12:00" },
            calls: { onValueChange: 4 },
          },
        },
        { key: "ArrowUp", expect: { state: [at(minute, "00")], calls: { onValueChange: 4 } } },
        { key: "Backspace", expect: { state: [at(minute, "00")], calls: { onValueChange: 4 } } },
        { key: "ArrowLeft", expect: { focus: hour } },
        {
          key: "ArrowDown",
          expect: {
            state: [at(hour, "11"), { ...minute, attributes: { "aria-readonly": null } }],
            lastCall: { onValueChange: "11:00" },
          },
        },
        { key: "1", expect: { focus: hour, state: [at(hour, "01")] } },
        {
          key: "4",
          expect: { focus: minute, state: [at(hour, "04")], lastCall: { onValueChange: "04:00" } },
        },
      ],
    },
    {
      name: "an empty time is a value once both segments are set",
      props: {},
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: hour } },
        { key: "ArrowUp", expect: { state: [at(hour, "00")], calls: { onValueChange: 0 } } },
        { key: "Tab", expect: { focus: minute } },
        { key: "End", expect: { state: [at(minute, "59")], lastCall: { onValueChange: "00:59" } } },
        { key: "Tab", expect: { focus: button } },
      ],
    },
    {
      name: "the list: Enter on an hour moves to the minutes, Enter on a minute closes",
      props: { defaultValue: "09:30" },
      handlers: ["onValueChange"],
      steps: [
        {
          key: "Enter",
          from: button,
          expect: {
            focus: hours,
            activeDescendant: { owner: hours, target: option("09") },
            state: [{ ...button, attributes: { "aria-expanded": "true" } }],
          },
        },
        { key: "ArrowDown", expect: { activeDescendant: { owner: hours, target: option("10") } } },
        {
          key: "Enter",
          expect: {
            focus: minutes,
            activeDescendant: { owner: minutes, target: option("30") },
            lastCall: { onValueChange: "10:30" },
          },
        },
        {
          key: "ArrowDown",
          expect: { activeDescendant: { owner: minutes, target: option("31") } },
        },
        {
          key: "Enter",
          expect: {
            focus: button,
            state: [
              { ...button, attributes: { "aria-expanded": "false" } },
              at(hour, "10"),
              at(minute, "31"),
            ],
            lastCall: { onValueChange: "10:31" },
          },
        },
      ],
    },
    {
      name: "the list: 12 sets the minute to 00, the only minute left",
      props: { defaultValue: "11:45" },
      handlers: ["onValueChange"],
      steps: [
        { key: "Enter", from: button, expect: { focus: hours } },
        { key: "ArrowDown", expect: { activeDescendant: { owner: hours, target: option("12") } } },
        {
          key: "Enter",
          expect: {
            focus: minutes,
            activeDescendant: { owner: minutes, target: option("00", 1) },
            state: [{ ...option("45"), attributes: { "aria-disabled": "true" } }],
            lastCall: { onValueChange: "12:00" },
          },
        },
        {
          key: "ArrowDown",
          expect: { activeDescendant: { owner: minutes, target: option("00", 1) } },
        },
        {
          key: "Escape",
          expect: {
            focus: button,
            state: [at(hour, "12"), at(minute, "00")],
            calls: { onValueChange: 1 },
          },
        },
      ],
    },
  ],
};

export default timePickerKeys;
