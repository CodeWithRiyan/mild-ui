import * as React from "react";
import { paginationCases } from "@mild-ui/test-cases/pagination";
import { runComponentCases } from "../../test-utils/run-cases";
import { Pagination } from "./Pagination";
import type { PaginationProps } from "../../types";

runComponentCases(paginationCases, (c) => <Pagination {...(c.props as PaginationProps)} />);
