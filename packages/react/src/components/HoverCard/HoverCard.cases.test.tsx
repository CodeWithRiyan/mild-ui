import * as React from "react";
import { hoverCardCases } from "@mild-ui/test-cases/hover-card";
import { runComponentCases } from "../../test-utils/run-cases";
import { HoverCard, type HoverCardProps } from "./HoverCard";

runComponentCases(hoverCardCases, (c) => (
  <HoverCard {...(c.props as Omit<HoverCardProps, "trigger">)} trigger={<a href="/mild">@mild</a>}>
    <p>Card body</p>
  </HoverCard>
));
