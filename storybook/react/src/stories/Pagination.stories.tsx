import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Pagination } from "@mild-ui/react";

const meta = {
  title: "Navigation/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Page navigation in a `nav` landmark. `mode="page"` shows numbered buttons with ellipses and marks the current page with `aria-current="page"`; `mode="cursor"` shows only previous and next, for APIs that page by cursor. The page changes are announced in a polite live region. Page logic lives in `@mild-ui/primitives/pagination`. Tests: `Pagination/Pagination.test.tsx`.',
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    mode: { control: "radio", options: ["page", "cursor"] },
    disabled: { control: "boolean" },
    loading: { control: "boolean" },
    onPageChange: { action: "pageChange" },
  },
  args: { pageCount: 20, defaultPage: 8 },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Pagination size="sm" pageCount={10} defaultPage={3} label="Small" />
      <Pagination size="md" pageCount={10} defaultPage={3} label="Medium" />
      <Pagination size="lg" pageCount={10} defaultPage={3} label="Large" />
    </div>
  ),
} satisfies Story;

export const WiderRange = {
  args: { siblings: 2, boundaries: 2, pageCount: 40, defaultPage: 20 },
} satisfies Story;

function ControlledDemo() {
  const [page, setPage] = useState(3);
  return (
    <div className="flex flex-col items-center gap-2">
      <Pagination pageCount={12} page={page} onPageChange={setPage} />
      <output className="text-sm">Showing results for page {page}</output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

function CursorDemo() {
  const [cursor, setCursor] = useState(0);
  const LAST_CURSOR = 3;
  return (
    <div className="flex flex-col items-center gap-2">
      <Pagination
        mode="cursor"
        hasPrevious={cursor > 0}
        hasNext={cursor < LAST_CURSOR}
        onPrevious={() => setCursor(cursor - 1)}
        onNext={() => setCursor(cursor + 1)}
        label="Results"
      />
      <output className="text-sm">Cursor: c{cursor}</output>
    </div>
  );
}

/** For APIs that return an opaque cursor instead of page numbers. */
export const Cursor = { render: () => <CursorDemo /> } satisfies Story;

export const Disabled = { args: { disabled: true } } satisfies Story;

/** No results: one page, nowhere to go. */
export const Empty = { args: { pageCount: 1, defaultPage: 1 } } satisfies Story;

/** The next page is on its way: the controls are disabled and the navigation is marked busy. */
export const Loading = { args: { loading: true } } satisfies Story;

/** The page failed to load: the controls stay usable so the reader can try again or go back. */
export const Error = {
  render: () => (
    <div className="flex flex-col items-center gap-2">
      <p role="alert" className="text-sm">
        Page 8 could not be loaded.
      </p>
      <Pagination pageCount={20} defaultPage={8} />
    </div>
  ),
} satisfies Story;
