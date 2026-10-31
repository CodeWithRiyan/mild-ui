// Shared cases for <TimePicker />
import type { ComponentCases } from "../types";

export const timePickerCases: ComponentCases = {
  component: "TimePicker",
  cases: [
    {
      name: "default is an empty 12-hour group of hour, minute and AM/PM spinbuttons",
      props: {},
      query: { role: "group", name: "Time" },
      expected: { classes: ["mild-time-picker", "mild-time-picker--md"] },
      parts: [
        {
          query: { role: "spinbutton", name: "Hour" },
          attributes: {
            "aria-valuemin": "1",
            "aria-valuemax": "12",
            "aria-valuetext": "Empty",
            tabindex: "0",
          },
          absentAttributes: ["aria-valuenow"],
        },
        { query: { role: "spinbutton", name: "Minute" }, attributes: { "aria-valuemax": "59" } },
        { query: { role: "spinbutton", name: "AM/PM" }, attributes: { "aria-valuetext": "Empty" } },
      ],
    },
    {
      name: "defaultValue is read in the 24-hour clock and shown in the 12-hour one",
      props: { defaultValue: "14:30" },
      query: { role: "spinbutton", name: "Hour" },
      expected: { attributes: { "aria-valuenow": "2" }, text: "02" },
      parts: [
        {
          query: { role: "spinbutton", name: "Minute" },
          attributes: { "aria-valuenow": "30" },
          text: "30",
        },
        {
          query: { role: "spinbutton", name: "AM/PM" },
          attributes: { "aria-valuetext": "PM" },
          text: "PM",
        },
      ],
    },
    {
      name: "id-ID is a 24-hour clock with Indonesian names",
      props: { defaultValue: "14:30", locale: "id-ID" },
      query: { role: "group", name: "Waktu" },
      parts: [
        {
          query: { role: "spinbutton", name: "Jam" },
          attributes: { "aria-valuemax": "23", "aria-valuenow": "14" },
          text: "14",
        },
        { query: { role: "spinbutton", name: "Menit" }, attributes: { "aria-valuenow": "30" } },
      ],
    },
    {
      name: "hour12 false forces the 24-hour clock",
      props: { defaultValue: "09:05", hour12: false },
      query: { role: "spinbutton", name: "Hour" },
      expected: { attributes: { "aria-valuenow": "9", "aria-valuemax": "23" }, text: "09" },
    },
    {
      name: "disabled takes the segments out of the tab order",
      props: { defaultValue: "09:05", disabled: true },
      query: { role: "spinbutton", name: "Hour" },
      expected: { attributes: { "aria-disabled": "true", tabindex: "-1" } },
      parts: [
        {
          query: { role: "group" },
          attributes: { "aria-disabled": "true" },
          classes: ["mild-time-picker--disabled"],
        },
      ],
    },
    {
      name: "readOnly keeps the tab stops but marks the segments read-only",
      props: { defaultValue: "09:05", readOnly: true },
      query: { role: "spinbutton", name: "Minute" },
      expected: { attributes: { "aria-readonly": "true", tabindex: "0" } },
    },
    {
      name: "invalid flags the group",
      props: { invalid: true },
      query: { role: "group" },
      expected: { attributes: { "data-invalid": "" }, classes: ["mild-time-picker--error"] },
      parts: [
        { query: { role: "spinbutton", name: "Hour" }, attributes: { "aria-invalid": "true" } },
      ],
    },
    {
      name: "size lg adds the size class",
      props: { size: "lg" },
      query: { role: "group" },
      expected: { classes: ["mild-time-picker--lg"] },
    },
    {
      name: "name submits HH:mm through a hidden input",
      props: { defaultValue: "14:30", name: "start" },
      query: { selector: 'input[type="hidden"][name="start"]' },
      expected: { attributes: { value: "14:30" } },
    },
    {
      name: "aria-label names the group",
      props: { "aria-label": "Start time" },
      query: { role: "group", name: "Start time" },
    },
  ],
};

export default timePickerCases;
