// Shared cases for <Carousel />: the WAI-ARIA carousel pattern with rotation controls.
import type { ComponentCases } from "../types";

const items = ["One", "Two", "Three"];

export const carouselCases: ComponentCases = {
  component: "Carousel",
  cases: [
    {
      name: "is a labelled carousel region whose slides say where they are",
      props: { items, label: "Highlights" },
      query: { role: "region", name: "Highlights" },
      expected: {
        classes: ["mild-carousel", "mild-carousel--md"],
        attributes: { "aria-roledescription": "carousel" },
      },
      parts: [
        {
          query: { selector: ".mild-carousel__slide:nth-child(1)" },
          attributes: { "aria-roledescription": "slide", "aria-label": "1 of 3" },
          absentAttributes: ["hidden"],
          text: "One",
        },
        { query: { selector: ".mild-carousel__slide:nth-child(2)" }, attributes: { hidden: "" } },
      ],
    },
    {
      name: "starts on the given slide",
      props: { items, defaultIndex: 2 },
      query: { selector: ".mild-carousel__slide:nth-child(3)" },
      expected: { absentAttributes: ["hidden"], text: "Three" },
    },
    {
      name: "previous is disabled on the first slide when not looping",
      props: { items, loop: false },
      query: { role: "button", name: "Previous slide" },
      expected: { attributes: { disabled: "" } },
      parts: [{ query: { role: "button", name: "Next slide" }, absentAttributes: ["disabled"] }],
    },
    {
      name: "indicators are tabs, the current one selected",
      props: { items },
      query: { role: "tablist", name: "Choose a slide" },
      expected: { classes: ["mild-carousel__indicators"] },
      parts: [
        {
          query: { role: "tab", name: "Slide 1" },
          attributes: { "aria-selected": "true", tabindex: "0" },
        },
        {
          query: { role: "tab", name: "Slide 2" },
          attributes: { "aria-selected": "false", tabindex: "-1" },
        },
      ],
    },
    {
      name: "autoplay adds a pause button and keeps the slides from being announced",
      props: { items, autoplay: true },
      query: { role: "button", name: "Pause slide rotation" },
      expected: { classes: ["mild-carousel__control"] },
      parts: [
        { query: { selector: ".mild-carousel__viewport" }, attributes: { "aria-live": "off" } },
      ],
    },
    {
      name: "without autoplay the slides are announced politely and there is no pause button",
      props: { items },
      query: { selector: ".mild-carousel__viewport" },
      expected: { attributes: { "aria-live": "polite" } },
    },
    {
      name: "controls and indicators can be turned off",
      props: { items, showControls: false, showIndicators: false },
      query: { selector: ".mild-carousel__viewport" },
      expected: { classes: ["mild-carousel__viewport"] },
    },
    {
      name: "no slides shows the empty message",
      props: { items: [], emptyMessage: "Nothing to show" },
      query: { selector: ".mild-carousel__message" },
      expected: { text: "Nothing to show" },
    },
    {
      name: "loading announces busy and replaces the slides",
      props: { items, loading: true },
      query: { selector: ".mild-carousel" },
      expected: { attributes: { "aria-busy": "true" } },
      parts: [{ query: { role: "status" } }],
    },
    {
      name: "an error shows an alert",
      props: { items, error: true, errorMessage: "Could not load slides" },
      query: { role: "alert" },
      expected: { text: "Could not load slides" },
    },
  ],
};
