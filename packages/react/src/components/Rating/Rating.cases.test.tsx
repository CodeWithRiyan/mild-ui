import * as React from "react";
import { ratingCases } from "@mild-ui/test-cases/rating";
import { runComponentCases } from "../../test-utils/run-cases";
import { Rating } from "./Rating";
import type { RatingProps } from "../../types";

runComponentCases(ratingCases, (c) => <Rating {...(c.props as RatingProps)} />);
