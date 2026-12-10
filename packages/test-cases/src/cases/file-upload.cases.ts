// Shared cases for <FileUpload /> (a drop zone with a "Choose files" button, the rules, messages
// for rejected files, and the list of files with their progress)
import type { ComponentCases } from "../types";

export const makeFiles = () => [
  new File(["%PDF-1.7"], "report.pdf", { type: "application/pdf" }),
  new File(["png"], "photo.png", { type: "image/png" }),
  new File(["text"], "notes.txt", { type: "text/plain" }),
];

export const fileUploadCases: ComponentCases = {
  component: "FileUpload",
  cases: [
    {
      name: "default: a drop zone named by its label, a button, an empty alert",
      props: {},
      query: { role: "group", name: "Upload files" },
      expected: { classes: ["mild-file-upload__dropzone"] },
      parts: [
        { query: { selector: ".mild-file-upload" }, classes: ["mild-file-upload--md"] },
        { query: { role: "button", name: "Choose files" }, classes: ["mild-file-upload__button"] },
        {
          query: { selector: 'input[type="file"]' },
          attributes: { hidden: "", multiple: "" },
        },
        {
          query: { selector: ".mild-file-upload__errors" },
          attributes: { role: "alert" },
          text: "",
        },
      ],
    },
    {
      name: "accept and maxSize are told, and passed to the file input",
      props: { accept: ".pdf,image/*", maxSize: 5 * 1024 * 1024, multiple: false },
      query: { role: "group", name: "Upload files" },
      parts: [
        {
          query: { selector: ".mild-file-upload__rules" },
          text: ".pdf or image files, up to 5 MB",
        },
        {
          query: { selector: 'input[type="file"]' },
          attributes: { accept: ".pdf,image/*" },
          absentAttributes: ["multiple"],
        },
      ],
    },
    {
      name: "the files: a list, the progress the app gives, a remove button each",
      props: { defaultValue: makeFiles().slice(0, 2), progress: { "report.pdf": 40 } },
      query: { role: "list", name: "Files" },
      expected: { classes: ["mild-file-upload__list"] },
      parts: [
        {
          query: { selector: "[data-file-item]" },
          classes: ["mild-file-upload__item"],
          attributes: { tabindex: "0", "data-file-name": "report.pdf" },
        },
        {
          query: { role: "progressbar", name: "Uploading report.pdf" },
          attributes: { "aria-valuenow": "40", "aria-valuemin": "0", "aria-valuemax": "100" },
        },
        {
          query: { role: "button", name: "Remove photo.png" },
          attributes: { tabindex: "-1" },
        },
      ],
    },
    {
      name: "disabled",
      props: { disabled: true, defaultValue: makeFiles().slice(0, 1) },
      query: { role: "group", name: "Upload files" },
      expected: { attributes: { "data-disabled": "" } },
      parts: [
        { query: { role: "button", name: "Choose files" }, attributes: { disabled: "" } },
        { query: { role: "button", name: "Remove report.pdf" }, attributes: { disabled: "" } },
      ],
    },
  ],
};

export default fileUploadCases;
