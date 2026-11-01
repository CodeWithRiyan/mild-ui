import * as React from "react";
import { tagsInputCases } from "@mild-ui/test-cases/tags-input";
import { runComponentCases } from "../../test-utils/run-cases";
import { TagsInput, type TagsInputProps } from "./TagsInput";

runComponentCases(tagsInputCases, (c) => (
  <TagsInput aria-label="Tags" {...(c.props as Partial<TagsInputProps>)} />
));
