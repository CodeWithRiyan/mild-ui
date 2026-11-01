import * as React from "react";
import { carouselCases } from "@mild-ui/test-cases/carousel";
import { runComponentCases } from "../../test-utils/run-cases";
import { Carousel } from "./Carousel";
import type { CarouselProps } from "../../types";

runComponentCases(carouselCases, (c) => <Carousel {...(c.props as unknown as CarouselProps)} />);
