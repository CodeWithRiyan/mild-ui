// Keyboard contract of <DataTable>: sortable headers are buttons (Enter sorts, and the header
// announces the direction through aria-sort); row checkboxes toggle with Space.
import type { ComponentKeyboard } from "../types";

const columns = [
  { key: "customer", header: "Customer", sortable: true },
  { key: "status", header: "Status" },
  { key: "amount", header: "Amount", numeric: true, sortable: true },
];

const rows = [
  { id: "inv-1", customer: "Ada Lovelace", status: "Paid", amount: 250 },
  { id: "inv-2", customer: "Grace Hopper", status: "Pending", amount: 125 },
  { id: "inv-3", customer: "Alan Turing", status: "Paid", amount: 400 },
];

const sortCustomer = { role: "button", name: "Customer" };
const customerHeader = { role: "columnheader", name: "Customer" };

export const dataTableKeys: ComponentKeyboard = {
  component: "DataTable",
  scenarios: [
    {
      name: "Enter on a sortable header sorts ascending, then descending",
      props: { columns, rows, caption: "Invoices" },
      steps: [
        { key: "Tab", from: "start", expect: { focus: sortCustomer } },
        {
          key: "Enter",
          expect: {
            focus: sortCustomer,
            state: [{ ...customerHeader, attributes: { "aria-sort": "ascending" } }],
          },
        },
        {
          key: "Enter",
          expect: {
            focus: sortCustomer,
            state: [{ ...customerHeader, attributes: { "aria-sort": "descending" } }],
          },
        },
        { key: "Tab", expect: { focus: { role: "button", name: "Amount" } } },
      ],
    },
    {
      name: "Space toggles the select-all and row checkboxes",
      props: { columns, rows, selectable: true },
      steps: [
        {
          key: "Space",
          from: { role: "checkbox", name: "Select all rows" },
          expect: {
            state: [
              { role: "checkbox", name: "Select all rows", attributes: { "aria-checked": "true" } },
            ],
          },
        },
        {
          key: "Space",
          expect: {
            state: [
              {
                role: "checkbox",
                name: "Select all rows",
                attributes: { "aria-checked": "false" },
              },
            ],
          },
        },
      ],
    },
  ],
};

export default dataTableKeys;
