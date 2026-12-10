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
});

describe("Box style props", () => {
  it("writes every spacing, grid, sizing, border and position prop inline", () => {
    const { container } = render(
      <Box
        display="grid"
        flexDirection="column"
        flexWrap="wrap"
        position="absolute"
        overflow="hidden"
        overflowX="auto"
        overflowY="scroll"
        paddingX="1"
        paddingY="2"
        paddingTop="3"
        paddingRight="4"
        paddingBottom="5"
        paddingLeft="6"
        margin="1"
        marginY="2"
        marginTop="3"
        marginRight="4"
        marginBottom="5"
        marginLeft="6"
        gridTemplateColumns="1fr 2fr"
        gridTemplateRows="auto"
        gridGap="8"
        height="10"
        minWidth="1/3"
        minHeight="12"
        maxWidth="full"
        borderWidth="px"
        borderColor="gray-200"
        top="0"
        right="1"
        bottom="2"
        left="3"
      />,
    );
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveClass(
      "mild-box--grid",
      "mild-box--flex-column",
      "mild-box--flex-wrap",
      "mild-box--absolute",
      "mild-box--overflow-hidden",
      "mild-box--overflow-x-auto",
      "mild-box--overflow-y-scroll",
    );
    const style = box.style;
    expect(style.paddingLeft).toBe("var(--mild-space-6, 1.5rem)");
    expect(style.paddingRight).toBe("var(--mild-space-4, 1rem)");
    expect(style.paddingTop).toBe("var(--mild-space-3, 0.75rem)");
    expect(style.paddingBottom).toBe("var(--mild-space-5, 1.25rem)");
    expect(style.marginTop).toBe("var(--mild-space-3, 0.75rem)");
    expect(style.marginRight).toBe("var(--mild-space-4, 1rem)");
    expect(style.marginBottom).toBe("var(--mild-space-5, 1.25rem)");
    expect(style.marginLeft).toBe("var(--mild-space-6, 1.5rem)");
    expect(style.gridTemplateColumns).toBe("1fr 2fr");
    expect(style.gridTemplateRows).toBe("auto");
    expect(style.gap).toBe("var(--mild-space-8, 2rem)");
    expect(style.height).toBe("var(--mild-space-10, 2.5rem)");
    expect(style.minWidth).toBe("var(--mild-dimension-1-3, 33.333333%)");
    expect(style.minHeight).toBe("var(--mild-space-12, 3rem)");
    expect(style.maxWidth).toBe("var(--mild-dimension-full, 100%)");
    expect(style.borderWidth).toBe("var(--mild-space-px, 1px)");
    expect(style.borderColor).toBe("var(--mild-color-gray-200)");
    expect(style.top).toBe("var(--mild-space-0, 0px)");
    expect(style.right).toBe("var(--mild-space-1, 0.25rem)");
    expect(style.bottom).toBe("var(--mild-space-2, 0.5rem)");
    expect(style.left).toBe("var(--mild-space-3, 0.75rem)");
  });

  it("sets the paddingX / marginX / marginY pairs on their own", () => {
    const { container } = render(<Box paddingX="4" marginX="1" marginY="3" />);
    const style = (container.firstElementChild as HTMLElement).style;
    expect(style.paddingLeft).toBe("var(--mild-space-4, 1rem)");
    expect(style.paddingTop).toBe("");
    expect(style.marginTop).toBe("var(--mild-space-3, 0.75rem)");
    expect(style.marginLeft).toBe("var(--mild-space-1, 0.25rem)");
  });
});
