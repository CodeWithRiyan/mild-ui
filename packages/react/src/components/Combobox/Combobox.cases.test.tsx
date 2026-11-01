import * as React from "react";
import { comboboxCases } from "@mild-ui/test-cases/combobox";
import { runComponentCases } from "../../test-utils/run-cases";
import { Combobox, type ComboboxProps } from "./Combobox";

const OPTIONS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
];

runComponentCases(comboboxCases, (c) => (
  <Combobox options={OPTIONS} aria-label="Fruit" {...(c.props as Partial<ComboboxProps>)} />
));
