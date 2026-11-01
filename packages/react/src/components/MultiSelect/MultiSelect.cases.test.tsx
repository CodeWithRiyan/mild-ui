import * as React from "react";
import { multiSelectCases } from "@mild-ui/test-cases/multi-select";
import { runComponentCases } from "../../test-utils/run-cases";
import { MultiSelect, type MultiSelectProps } from "./MultiSelect";

const OPTIONS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
];

runComponentCases(multiSelectCases, (c) => (
  <MultiSelect options={OPTIONS} aria-label="Fruit" {...(c.props as Partial<MultiSelectProps>)} />
));
