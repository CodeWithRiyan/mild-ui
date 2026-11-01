import * as React from "react";
import { treeViewCases } from "@mild-ui/test-cases/tree-view";
import { runComponentCases } from "../../test-utils/run-cases";
import { TreeView } from "./TreeView";
import type { TreeViewProps } from "../../types";

runComponentCases(treeViewCases, (c) => <TreeView {...(c.props as unknown as TreeViewProps)} />);
