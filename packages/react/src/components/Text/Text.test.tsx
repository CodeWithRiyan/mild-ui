import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Text } from "./Text";

describe("Text", () => {
  it("renders a span with the default typography classes and no inline style", () => {
    const { container } = render(<Text>Hello</Text>);
    const text = container.firstElementChild as HTMLElement;
    expect(text.tagName).toBe("SPAN");
    expect(text).toHaveClass("mild-text", "mild-text--md", "mild-text--normal", "mild-text--left");
    expect(text).not.toHaveClass("mild-text--none");
    expect(text).not.toHaveAttribute("style");
  });

  it("renders the element given with `as`, forwards attributes and its ref", () => {
    const ref = React.createRef<HTMLParagraphElement>();
    render(
      <Text as="p" id="intro" className="extra" ref={ref}>
        Intro
      </Text>,
    );
    const paragraph = screen.getByText("Intro");
    expect(paragraph.tagName).toBe("P");
    expect(paragraph).toHaveAttribute("id", "intro");
    expect(paragraph).toHaveClass("mild-text", "extra");
    expect(ref.current).toBe(paragraph);
  });

  it("maps every typography prop onto a modifier class", () => {
    const { container } = render(
      <Text
        fontSize="2xl"
        fontWeight="bold"
        textAlign="center"
        textTransform="uppercase"
        textDecoration="underline"
        color="danger"
        truncate
        noOfLines={3}
      >
        Styled
      </Text>,
    );
    expect(container.firstElementChild).toHaveClass(
      "mild-text--2xl",
      "mild-text--bold",
      "mild-text--center",
      "mild-text--uppercase",
      "mild-text--underline",
      "mild-text--danger",
      "mild-text--truncate",
      "mild-text--clamp-3",
    );
  });

  it("writes line height and letter spacing inline, numbers in em", () => {
    const { container } = render(
      <Text lineHeight={1.2} letterSpacing={0.05}>
        Spaced
      </Text>,
    );
    const text = container.firstElementChild as HTMLElement;
    expect(text.style.lineHeight).toBe("1.2");
    expect(text.style.letterSpacing).toBe("0.05em");

    const { container: strings } = render(
      <Text lineHeight="2rem" letterSpacing="1px">
        Spaced
      </Text>,
    );
    expect((strings.firstElementChild as HTMLElement).style.lineHeight).toBe("2rem");
    expect((strings.firstElementChild as HTMLElement).style.letterSpacing).toBe("1px");
  });
});
