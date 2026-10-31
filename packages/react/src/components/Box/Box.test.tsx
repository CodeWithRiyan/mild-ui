import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Box } from "./Box";

describe("Box", () => {
  it("renders a div by default", () => {
    const { container } = render(<Box>content</Box>);
    expect(container.firstElementChild?.tagName).toBe("DIV");
    expect(container.firstElementChild).toHaveClass("mild-box", "mild-box--block");
  });

  it("renders the element given with `as` and forwards its props and ref", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <Box as="section" ref={ref} aria-label="Main">
        content
      </Box>,
    );
    const section = screen.getByRole("region", { name: "Main" });
    expect(section.tagName).toBe("SECTION");
    expect(ref.current).toBe(section);
  });

  it("maps token style props onto themed custom properties", () => {
    const { container } = render(
      <Box
        padding="4"
        marginX="2"
        gap="1-5"
        width="1/2"
        maxHeight="64"
        borderRadius="lg"
        backgroundColor="primary-500"
        color="white"
        zIndex={10}
      />,
    );
    const box = container.firstElementChild as HTMLElement;
    expect(box.style.padding).toBe("var(--mild-space-4, 1rem)");
    expect(box.style.marginLeft).toBe("var(--mild-space-2, 0.5rem)");
    expect(box.style.marginRight).toBe("var(--mild-space-2, 0.5rem)");
    expect(box.style.gap).toBe("var(--mild-space-1-5, 0.375rem)");
    expect(box.style.width).toBe("var(--mild-dimension-1-2, 50%)");
    expect(box.style.maxHeight).toBe("var(--mild-space-64, 16rem)");
    expect(box.style.borderRadius).toBe("var(--mild-radius-lg, 0.5rem)");
    expect(box.style.backgroundColor).toBe("var(--mild-color-primary-500)");
    expect(box.style.color).toBe("var(--mild-color-white)");
    expect(box.style.zIndex).toBe("10");
  });

  it("maps flex keywords onto the stylesheet's short modifiers", () => {
    const { container } = render(
      <Box display="flex" alignItems="flex-start" justifyContent="space-between" />,
    );
    expect(container.firstElementChild).toHaveClass(
      "mild-box--flex",
      "mild-box--items-start",
      "mild-box--justify-between",
    );
  });

  it("sets no inline style when no style prop is given", () => {
    const { container } = render(<Box display="flex" alignItems="center" />);
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveClass("mild-box--flex", "mild-box--items-center");
    expect(box.getAttribute("style")).toBeNull();
  });
  it("maps every padding, margin and offset prop onto its own side", () => {
    const { container } = render(
      <Box
        paddingY="1"
        paddingTop="2"
        paddingRight="3"
        paddingBottom="4"
        paddingLeft="5"
        margin="1"
        marginY="2"
        marginTop="3"
        marginRight="4"
        marginBottom="5"
        marginLeft="6"
        top="1"
        right="2"
        bottom="3"
        left="4"
      />,
    );
    const { style } = container.firstElementChild as HTMLElement;
    expect(style.paddingTop).toBe("var(--mild-space-2, 0.5rem)");
    expect(style.paddingRight).toBe("var(--mild-space-3, 0.75rem)");
    expect(style.paddingBottom).toBe("var(--mild-space-4, 1rem)");
    expect(style.paddingLeft).toBe("var(--mild-space-5, 1.25rem)");
    expect(style.marginTop).toBe("var(--mild-space-3, 0.75rem)");
    expect(style.marginRight).toBe("var(--mild-space-4, 1rem)");
    expect(style.marginBottom).toBe("var(--mild-space-5, 1.25rem)");
    expect(style.marginLeft).toBe("var(--mild-space-6, 1.5rem)");
    expect(style.top).toBe("var(--mild-space-1, 0.25rem)");
    expect(style.right).toBe("var(--mild-space-2, 0.5rem)");
    expect(style.bottom).toBe("var(--mild-space-3, 0.75rem)");
    expect(style.left).toBe("var(--mild-space-4, 1rem)");
  });

  it("applies the symmetric padding and margin props to both sides", () => {
    const { container } = render(<Box paddingX="2" paddingY="3" marginY="4" />);
    const { style } = container.firstElementChild as HTMLElement;
    expect(style.paddingLeft).toBe("var(--mild-space-2, 0.5rem)");
    expect(style.paddingRight).toBe("var(--mild-space-2, 0.5rem)");
    expect(style.paddingTop).toBe("var(--mild-space-3, 0.75rem)");
    expect(style.paddingBottom).toBe("var(--mild-space-3, 0.75rem)");
    expect(style.marginTop).toBe("var(--mild-space-4, 1rem)");
    expect(style.marginBottom).toBe("var(--mild-space-4, 1rem)");
  });

  it("maps grid, sizing and border props", () => {
    const { container } = render(
      <Box
        display="grid"
        gridTemplateColumns="1fr 2fr"
        gridTemplateRows="auto"
        gridGap="2"
        height="full"
        minWidth="8"
        minHeight="1/4"
        maxWidth="96"
        borderWidth="px"
        borderColor="primary-500"
      />,
    );
    const { style } = container.firstElementChild as HTMLElement;
    expect(style.gridTemplateColumns).toBe("1fr 2fr");
    expect(style.gridTemplateRows).toBe("auto");
    expect(style.gap).toBe("var(--mild-space-2, 0.5rem)");
    expect(style.height).toBe("var(--mild-dimension-full, 100%)");
    expect(style.minWidth).toBe("var(--mild-space-8, 2rem)");
    expect(style.minHeight).toBe("var(--mild-dimension-1-4, 25%)");
    expect(style.maxWidth).toBe("var(--mild-space-96, 24rem)");
    expect(style.borderWidth).toBe("var(--mild-space-px, 1px)");
    expect(style.borderColor).toBe("var(--mild-color-primary-500)");
  });

  it("adds position, overflow and flex layout classes", () => {
    const { container } = render(
      <Box
        display="flex"
        flexDirection="column"
        flexWrap="wrap"
        position="relative"
        overflow="hidden"
        overflowX="auto"
        overflowY="scroll"
      />,
    );
    expect(container.firstElementChild).toHaveClass(
      "mild-box--flex-column",
      "mild-box--flex-wrap",
      "mild-box--relative",
      "mild-box--overflow-hidden",
      "mild-box--overflow-x-auto",
      "mild-box--overflow-y-scroll",
    );
  });
});
