import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Text } from "./Text";

describe("Text", () => {
  it("renders a span with the default typography classes", () => {
    const { container } = render(<Text>hello</Text>);
    const text = container.firstElementChild as HTMLElement;
    expect(text.tagName).toBe("SPAN");
    expect(text).toHaveClass("mild-text", "mild-text--md", "mild-text--normal", "mild-text--left");
    expect(text.getAttribute("style")).toBeNull();
  });

  it("renders the element given with `as` and forwards the ref", () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <Text as="p" ref={ref}>
        paragraph
      </Text>,
    );
    expect(ref.current).toBe(screen.getByText("paragraph"));
    expect(ref.current?.tagName).toBe("P");
  });

  it("adds modifier classes only for non-default options", () => {
    const { container } = render(
      <Text
        fontSize="lg"
        fontWeight="bold"
        textAlign="center"
        textTransform="uppercase"
        textDecoration="underline"
        truncate
        noOfLines={2}
        color="primary"
        className="extra"
      >
        styled
      </Text>,
    );
    expect(container.firstElementChild).toHaveClass(
      "mild-text--lg",
      "mild-text--bold",
      "mild-text--center",
      "mild-text--uppercase",
      "mild-text--underline",
      "mild-text--truncate",
      "mild-text--clamp-2",
      "mild-text--primary",
      "extra",
    );
  });

  it("writes line height and letter spacing as inline styles, numbers as em", () => {
    const { container, rerender } = render(<Text lineHeight="1.6" letterSpacing={0.05} />);
    const text = container.firstElementChild as HTMLElement;
    expect(text.style.lineHeight).toBe("1.6");
    expect(text.style.letterSpacing).toBe("0.05em");

    rerender(<Text letterSpacing="2px" />);
    expect((container.firstElementChild as HTMLElement).style.letterSpacing).toBe("2px");
  });
});
