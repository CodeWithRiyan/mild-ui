import * as React from "react";
import { virtualListCases } from "@mild-ui/test-cases/virtual-list";
import { runComponentCases } from "../../test-utils/run-cases";
import { VirtualList } from "./VirtualList";
import type { VirtualListProps } from "../../types";

runComponentCases(virtualListCases, (c) => (
  <VirtualList {...(c.props as unknown as VirtualListProps<string>)} renderItem={(item) => item} />
));
