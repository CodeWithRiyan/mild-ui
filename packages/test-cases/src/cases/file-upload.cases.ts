// Shared cases for <FileUpload />
import type { ComponentCases } from "../types";

const ITEMS = [
  { id: "a", name: "report.pdf", size: 2048, status: "done" },
  { id: "b", name: "photo.png", size: 1536, status: "uploading", progress: 40 },
  { id: "c", name: "notes.txt", size: 10, status: "error", error: "Upload failed" },
];

export const fileUploadCases: ComponentCases = {
  component: "FileUpload",
  cases: [
    {
      name: "empty: a browse button and an empty message, no list",
      props: {},
      query: { role: "button", name: "Choose files" },
      expected: { classes: ["mild-file-upload__button"] },
      parts: [{ query: { selector: ".mild-file-upload__empty" }, text: "No files selected" }],
    },
    {
      name: "constraints are described by the browse button",
      props: { accept: "image/*,.pdf", maxSize: 1048576 },
      query: { selector: ".mild-file-upload__constraints" },
      expected: { text: "image/*, .pdf · up to 1 MB" },
    },
    {
      name: "the file input is real, so the button works without drag and drop",
      props: { accept: "image/*", multiple: false, name: "attachments" },
      query: { selector: "input[type=file]" },
      expected: {
        attributes: { accept: "image/*", name: "attachments" },
        absentAttributes: ["multiple"],
      },
    },
    {
      name: "items render name, size, remove buttons and status",
      props: { defaultItems: ITEMS },
      query: { selector: ".mild-file-upload__list" },
      expected: { text: "report.pdf" },
      parts: [
        { query: { role: "button", name: "Remove report.pdf" } },
        { query: { selector: ".mild-file-upload__status--done" }, text: "Uploaded" },
        { query: { selector: ".mild-file-upload__status--error" }, text: "Upload failed" },
      ],
    },
    {
      name: "an uploading item shows a progress bar",
      props: { defaultItems: ITEMS },
      query: { role: "progressbar", name: "photo.png upload progress" },
      expected: { attributes: { "aria-valuenow": "40" } },
    },
    {
      name: "error marks the field invalid and is announced",
      props: { error: "Upload service is down" },
      query: { role: "alert" },
      expected: { text: "Upload service is down" },
      parts: [{ query: { selector: ".mild-file-upload" }, classes: ["mild-file-upload--invalid"] }],
    },
    {
      name: "disabled disables the button and the remove buttons",
      props: { disabled: true, defaultItems: ITEMS },
      query: { role: "button", name: "Choose files" },
      expected: { attributes: { disabled: "" } },
      parts: [
        { query: { role: "button", name: "Remove report.pdf" }, attributes: { disabled: "" } },
      ],
    },
  ],
};

export default fileUploadCases;
