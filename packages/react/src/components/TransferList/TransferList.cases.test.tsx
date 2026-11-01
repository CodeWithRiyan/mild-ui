import * as React from "react";
import { transferListCases } from "@mild-ui/test-cases/transfer-list";
import { runComponentCases } from "../../test-utils/run-cases";
import { TransferList } from "./TransferList";
import type { TransferListProps } from "../../types";

runComponentCases(transferListCases, (c) => (
  <TransferList {...(c.props as unknown as TransferListProps)} />
));
