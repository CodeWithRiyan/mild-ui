// Shared cases for <TimePicker /> (a group of two spinbuttons, hour and minute, and a button that
// opens the list of hours and minutes; by default from 00:00 to 12:00)
import type { ComponentCases } from "../types";

export const timePickerCases: ComponentCases = {
  component: "TimePicker",
  cases: [
    {
      name: "default: an empty hour (00-12) and minute, and the button to the list",
      props: {},
      query: { role: "group", name: "Time" },
      expected: { classes: ["mild-time-picker", "mild-time-picker--md"] },
      parts: [
        {
          query: { role: "spinbutton", name: "Hour" },
          classes: ["mild-time-picker__segment"],
          text: "--",
          attributes: {
            "aria-valuemin": "0",
            "aria-valuemax": "12",
            "aria-valuetext": "Empty",
            tabindex: "0",
          },
          absentAttributes: ["aria-valuenow"],
        },
        {
          query: { role: "spinbutton", name: "Minute" },
          text: "--",
          attributes: { "aria-valuemax": "59" },
          absentAttributes: ["aria-readonly"],
        },
        {
          query: { role: "button", name: "Choose time" },
          classes: ["mild-time-picker__trigger"],
          attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" },
        },
      ],
    },
    {
      name: "a value: two digits each",
      props: { label: "Opens at", defaultValue: "09:05" },
      query: { role: "group", name: "Opens at" },
      parts: [
        {
          query: { role: "spinbutton", name: "Hour" },
          text: "09",
          attributes: { "aria-valuenow": "9", "aria-valuetext": "09" },
        },
        {
          query: { role: "spinbutton", name: "Minute" },
          text: "05",
          attributes: { "aria-valuenow": "5", "aria-valuetext": "05" },
        },
      ],
    },
    {
      name: "at 12 the minute is 00 and cannot change",
      props: { defaultValue: "12:00" },
      query: { role: "group", name: "Time" },
      expected: { absentAttributes: ["data-invalid"] },
      parts: [
        {
          query: { role: "spinbutton", name: "Minute" },
          text: "00",
          attributes: { "aria-valuemax": "0", "aria-readonly": "true" },
        },
      ],
    },
    {
      name: "a value past max is shown and marked invalid",
      props: { defaultValue: "18:30" },
      query: { role: "group", name: "Time" },
      expected: { attributes: { "data-invalid": "" } },
      parts: [
        {
          query: { role: "spinbutton", name: "Hour" },
          text: "18",
          attributes: { "aria-invalid": "true" },
        },
      ],
    },
    {
      name: "max 23:59: the whole day",
      props: { defaultValue: "18:30", max: "23:59" },
      query: { role: "group", name: "Time" },
      expected: { absentAttributes: ["data-invalid"] },
      parts: [
        {
          query: { role: "spinbutton", name: "Hour" },
          attributes: { "aria-valuemax": "23" },
          absentAttributes: ["aria-invalid"],
        },
      ],
    },
    {
      name: "disabled and a size",
      props: { disabled: true, size: "sm", defaultValue: "08:30" },
      query: { role: "group", name: "Time" },
      expected: { classes: ["mild-time-picker--sm"], attributes: { "data-disabled": "" } },
      parts: [
        {
          query: { role: "spinbutton", name: "Hour" },
          attributes: { "aria-disabled": "true", tabindex: "-1" },
        },
        { query: { selector: ".mild-time-picker__trigger" }, attributes: { disabled: "" } },
      ],
    },
  ],
};

export default timePickerCases;
