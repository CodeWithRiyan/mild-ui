// packages/vue/src/test-utils/case-renderers.ts
// How each component renders one shared case of @mild-ui/test-cases: the props of the case on
// the component (caseProps translates React prop names), plus the children a compound component
// needs. Used by every component test (runComponentCases), by a11y.test.ts (axe on every case)
// and by keyboard.test.ts, so a component is rendered the same way everywhere. The React
// counterpart is packages/react/src/test-utils/case-renderers.tsx.
import { h, type VNode } from "vue";
import type { ComponentCases, RenderCase } from "@mild-ui/test-cases";
import { accordionCases } from "@mild-ui/test-cases/accordion";
import { alertCases } from "@mild-ui/test-cases/alert";
import { alertDialogCases } from "@mild-ui/test-cases/alert-dialog";
import { aspectRatioCases } from "@mild-ui/test-cases/aspect-ratio";
import { avatarCases } from "@mild-ui/test-cases/avatar";
import { avatarGroupCases } from "@mild-ui/test-cases/avatar-group";
import { badgeCases } from "@mild-ui/test-cases/badge";
import { boxCases } from "@mild-ui/test-cases/box";
import { breadcrumbCases } from "@mild-ui/test-cases/breadcrumb";
import { buttonCases } from "@mild-ui/test-cases/button";
import { buttonGroupCases } from "@mild-ui/test-cases/button-group";
import { calendarCases } from "@mild-ui/test-cases/calendar";
import { comboboxCases } from "@mild-ui/test-cases/combobox";
import { commandPaletteCases } from "@mild-ui/test-cases/command-palette";
import { copyButtonCases } from "@mild-ui/test-cases/copy-button";
import { colorPickerCases } from "@mild-ui/test-cases/color-picker";
import { drawerCases } from "@mild-ui/test-cases/drawer";
import { fileUploadCases } from "@mild-ui/test-cases/file-upload";
import { multiSelectCases } from "@mild-ui/test-cases/multi-select";
import { tagsInputCases } from "@mild-ui/test-cases/tags-input";
import { cardCases } from "@mild-ui/test-cases/card";
import { datePickerCases } from "@mild-ui/test-cases/date-picker";
import { dateRangePickerCases } from "@mild-ui/test-cases/date-range-picker";
import { dateTimePickerCases } from "@mild-ui/test-cases/date-time-picker";
import { timePickerCases } from "@mild-ui/test-cases/time-picker";
import { checkboxCases } from "@mild-ui/test-cases/checkbox";
import { circularProgressCases } from "@mild-ui/test-cases/circular-progress";
import { closeButtonCases } from "@mild-ui/test-cases/close-button";
import { codeCases } from "@mild-ui/test-cases/code";
import { collapsibleCases } from "@mild-ui/test-cases/collapsible";
import { containerCases } from "@mild-ui/test-cases/container";
import { dataTableCases } from "@mild-ui/test-cases/data-table";
import { dialogCases } from "@mild-ui/test-cases/dialog";
import { dividerCases } from "@mild-ui/test-cases/divider";
import { flexCases } from "@mild-ui/test-cases/flex";
import { formCases } from "@mild-ui/test-cases/form";
import { gridCases } from "@mild-ui/test-cases/grid";
import { headingCases } from "@mild-ui/test-cases/heading";
import { iconButtonCases } from "@mild-ui/test-cases/icon-button";
import { imageCases } from "@mild-ui/test-cases/image";
import { inputCases } from "@mild-ui/test-cases/input";
import { inputGroupCases } from "@mild-ui/test-cases/input-group";
import { inputPasswordCases } from "@mild-ui/test-cases/input-password";
import { kbdCases } from "@mild-ui/test-cases/kbd";
import { labelCases } from "@mild-ui/test-cases/label";
import { linkCases } from "@mild-ui/test-cases/link";
import { listCases } from "@mild-ui/test-cases/list";
import { mapCases } from "@mild-ui/test-cases/map";
import { navCases } from "@mild-ui/test-cases/nav";
import { popoverCases } from "@mild-ui/test-cases/popover";
import { hoverCardCases } from "@mild-ui/test-cases/hover-card";
import { menuCases } from "@mild-ui/test-cases/menu";
import { contextMenuCases } from "@mild-ui/test-cases/context-menu";
import { sliderCases } from "@mild-ui/test-cases/slider";
import { rangeSliderCases } from "@mild-ui/test-cases/range-slider";
import { ratingCases } from "@mild-ui/test-cases/rating";
import { numberInputCases } from "@mild-ui/test-cases/number-input";
import { pinInputCases } from "@mild-ui/test-cases/pin-input";
import { portalCases } from "@mild-ui/test-cases/portal";
import { progressCases } from "@mild-ui/test-cases/progress";
import { radioCases } from "@mild-ui/test-cases/radio";
import { scrollAreaCases } from "@mild-ui/test-cases/scroll-area";
import { segmentedControlCases } from "@mild-ui/test-cases/segmented-control";
import { selectCases } from "@mild-ui/test-cases/select";
import { skeletonCases } from "@mild-ui/test-cases/skeleton";
import { spinnerCases } from "@mild-ui/test-cases/spinner";
import { stackCases } from "@mild-ui/test-cases/stack";
import { statCases } from "@mild-ui/test-cases/stat";
import { switchCases } from "@mild-ui/test-cases/switch";
import { tableCases } from "@mild-ui/test-cases/table";
import { tabsCases } from "@mild-ui/test-cases/tabs";
import { tagCases } from "@mild-ui/test-cases/tag";
import { textCases } from "@mild-ui/test-cases/text";
import { textareaCases } from "@mild-ui/test-cases/textarea";
import { toastCases } from "@mild-ui/test-cases/toast";
import { toggleCases } from "@mild-ui/test-cases/toggle";
import { toggleGroupCases } from "@mild-ui/test-cases/toggle-group";
import { tooltipCases } from "@mild-ui/test-cases/tooltip";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AspectRatio,
  Avatar,
  AvatarGroup,
  Badge,
  Box,
  Breadcrumb,
  Button,
  ButtonGroup,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  CircularProgress,
  CloseButton,
  Code,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Container,
  DataTable,
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Divider,
  Flex,
  FormField,
  Grid,
  Heading,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftAddon,
  InputLeftElement,
  InputPassword,
  InputRightAddon,
  InputRightElement,
  Kbd,
  Label,
  Link,
  List,
  ListItem,
  Map,
  Nav,
  NavItem,
  NavLink,
  Portal,
  Slider,
  RangeSlider,
  Rating,
  NumberInput,
  PinInput,
  Calendar,
  DatePicker,
  Combobox,
  MultiSelect,
  TagsInput,
  CommandPalette,
  Drawer,
  DrawerContent,
  CopyButton,
  ColorPicker,
  FileUpload,
  DateRangePicker,
  TimePicker,
  DateTimePicker,
  Popover,
  PopoverTrigger,
  PopoverContent,
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  Progress,
  Radio,
  ScrollArea,
  SegmentedControl,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Stat,
  Switch,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  Text,
  Textarea,
  Toast,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  type DataTableProps,
  type IconButtonProps,
  type MapProps,
  type SegmentedControlProps,
} from "../index";
import { caseProps } from "./run-cases";
import type { CommandItem, ComboboxOption } from "../types/composite";

type Part = "left-addon" | "right-addon" | "left-element" | "right-element";

/** The rows of a table case (caption, header, body, footer). */
export const invoices = () => [
  h(TableCaption, () => "Invoices"),
  h(TableHeader, () =>
    h(TableRow, () => [
      h(TableHead, () => "Customer"),
      h(TableHead, { numeric: true, sort: "ascending" }, () => "Amount"),
    ]),
  ),
  h(TableBody, () => [
    h(TableRow, () => [
      h(TableCell, () => "Ada Lovelace"),
      h(TableCell, { numeric: true }, () => "$250.00"),
    ]),
    h(TableRow, { selected: true }, () => [
      h(TableCell, () => "Grace Hopper"),
      h(TableCell, { numeric: true }, () => "$125.00"),
    ]),
  ]),
  h(TableFooter, () =>
    h(TableRow, () => [
      h(TableCell, () => "Total"),
      h(TableCell, { numeric: true }, () => "$375.00"),
    ]),
  ),
];

export interface CaseRenderer {
  cases: ComponentCases;
  render: (testCase: RenderCase) => VNode;
}

export const caseRenderers: CaseRenderer[] = [
  {
    cases: accordionCases,
    render: (c) =>
      h(Accordion, caseProps(c), () => [
        h(AccordionItem, { value: "a" }, () => [
          h(AccordionTrigger, () => "Item A"),
          h(AccordionContent, () => "Body A"),
        ]),
        h(AccordionItem, { value: "b" }, () => [
          h(AccordionTrigger, () => "Item B"),
          h(AccordionContent, () => "Body B"),
        ]),
      ]),
  },
  {
    cases: alertCases,
    render: (c) => h(Alert, caseProps(c), () => c.children),
  },
  {
    cases: alertDialogCases,
    render: (c) =>
      h(AlertDialog, caseProps<{ open: boolean }>(c), () =>
        h(AlertDialogContent, () => [
          h(AlertDialogTitle, () => "Delete project?"),
          h(AlertDialogDescription, () => "This cannot be undone."),
          h("button", { type: "button" }, "Cancel"),
        ]),
      ),
  },
  {
    cases: aspectRatioCases,
    render: (c) => h(AspectRatio, caseProps(c), () => c.children),
  },
  {
    cases: avatarCases,
    render: (c) => h(Avatar, caseProps(c)),
  },
  {
    cases: avatarGroupCases,
    render: (c) =>
      h(AvatarGroup, caseProps(c), () => [
        h(Avatar, { name: "Ada Lovelace" }),
        h(Avatar, { name: "Grace Hopper" }),
        h(Avatar, { name: "Alan Turing" }),
        h(Avatar, { name: "Edsger Dijkstra" }),
      ]),
  },
  {
    cases: badgeCases,
    render: (c) => h(Badge, caseProps(c), () => c.children),
  },
  {
    cases: boxCases,
    render: (c) => h(Box, caseProps(c), () => c.children),
  },
  {
    cases: breadcrumbCases,
    render: (c) => h(Breadcrumb, caseProps(c)),
  },
  {
    cases: buttonCases,
    render: (c) => h(Button, caseProps(c), () => c.children),
  },
  {
    cases: buttonGroupCases,
    render: (c) =>
      h(ButtonGroup, caseProps(c), () => [h(Button, () => "One"), h(Button, () => "Two")]),
  },
  {
    cases: cardCases,
    render: (c) =>
      h(Card, caseProps(c), () => [
        h(CardHeader, () => [
          h(CardTitle, () => "Card title"),
          h(CardDescription, () => "Card description"),
        ]),
        h(CardBody, () => "Card body"),
        h(CardFooter, () => "Card footer"),
      ]),
  },
  {
    cases: checkboxCases,
    render: (c) => h(Checkbox, caseProps(c)),
  },
  {
    cases: circularProgressCases,
    render: (c) => h(CircularProgress, caseProps(c)),
  },
  {
    cases: closeButtonCases,
    render: (c) => h(CloseButton, caseProps(c)),
  },
  {
    cases: codeCases,
    render: (c) => h(Code, caseProps(c), () => c.children),
  },
  {
    cases: collapsibleCases,
    render: (c) =>
      h(Collapsible, caseProps(c), () => [
        h(CollapsibleTrigger, () => "Details"),
        h(CollapsibleContent, () => "More"),
      ]),
  },
  {
    cases: containerCases,
    render: (c) => h(Container, caseProps(c), () => c.children),
  },
  {
    cases: dataTableCases,
    render: (c) => h(DataTable, caseProps<DataTableProps>(c)),
  },
  {
    cases: dialogCases,
    render: (c) =>
      h(Dialog, caseProps<{ open: boolean }>(c), () =>
        h(DialogContent, () => [
          h(DialogHeader, () => [h(DialogTitle, () => "Edit profile"), h(DialogCloseButton)]),
          h(DialogDescription, () => "Make changes."),
        ]),
      ),
  },
  {
    cases: dividerCases,
    render: (c) => h(Divider, caseProps(c)),
  },
  {
    cases: flexCases,
    render: (c) => h(Flex, caseProps(c), () => c.children),
  },
  {
    cases: formCases,
    render: (c) => h(FormField, caseProps(c), () => h(Input)),
  },
  {
    cases: gridCases,
    render: (c) => h(Grid, caseProps(c), () => c.children),
  },
  {
    cases: headingCases,
    render: (c) => h(Heading, caseProps(c), () => c.children),
  },
  {
    cases: iconButtonCases,
    render: (c) => h(IconButton, caseProps<IconButtonProps>(c), () => h("svg")),
  },
  {
    cases: imageCases,
    render: (c) => h(Image, caseProps<{ alt: string }>(c)),
  },
  {
    cases: inputCases,
    render: (c) => h(Input, caseProps(c)),
  },
  {
    cases: inputGroupCases,
    render: (c) => {
      const { parts, ...props } = caseProps<{ parts: Part[] } & Record<string, unknown>>(c);
      return h(InputGroup, props, () => [
        parts.includes("left-addon") ? h(InputLeftAddon, () => "https://") : null,
        parts.includes("left-element") ? h(InputLeftElement, () => "@") : null,
        h(Input, { placeholder: "site" }),
        parts.includes("right-element") ? h(InputRightElement, () => "✓") : null,
        parts.includes("right-addon") ? h(InputRightAddon, () => ".com") : null,
      ]);
    },
  },
  {
    cases: inputPasswordCases,
    render: (c) => h(InputPassword, caseProps(c)),
  },
  {
    cases: kbdCases,
    render: (c) => h(Kbd, caseProps(c), () => c.children),
  },
  {
    cases: labelCases,
    render: (c) => h(Label, caseProps(c), () => c.children),
  },
  {
    cases: linkCases,
    render: (c) => h(Link, caseProps(c), () => c.children),
  },
  {
    cases: listCases,
    render: (c) => h(List, caseProps(c), () => h(ListItem, () => c.children)),
  },
  {
    cases: mapCases,
    render: (c) => h(Map, caseProps<MapProps>(c)),
  },
  {
    cases: navCases,
    render: (c) =>
      h(Nav, caseProps(c), () => [
        h(NavItem, () => h(NavLink, { href: "#home", active: true }, () => "Home")),
        h(NavItem, () => h(NavLink, { href: "#docs" }, () => "Docs")),
        h(NavItem, () => h(NavLink, { href: "#blog", disabled: true }, () => "Blog")),
      ]),
  },
  {
    cases: popoverCases,
    render: (c) => {
      const { arrow, ...props } = caseProps<Record<string, unknown>>(c);
      return h(Popover, props, () => [
        h(PopoverTrigger, () => h(Button, { variant: "outline" }, () => "Filters")),
        h(PopoverContent, { arrow: Boolean(arrow) }, () => [
          h(Input, { "aria-label": "Search", placeholder: "Search" }),
          h(Button, { size: "sm" }, () => "Apply"),
        ]),
      ]);
    },
  },
  {
    cases: hoverCardCases,
    render: (c) => {
      const { arrow, ...props } = caseProps<Record<string, unknown>>(c);
      return h(HoverCard, props, () => [
        h(HoverCardTrigger, () => h("a", { href: "/people/ada" }, "@ada")),
        h(HoverCardContent, { arrow: Boolean(arrow) }, () => [
          h("strong", "Ada Lovelace"),
          " Mathematician",
        ]),
      ]);
    },
  },
  {
    cases: menuCases,
    render: (c) => {
      const { onSelect, ...props } = caseProps<Record<string, unknown>>(c);
      const select = (name: string) => () =>
        (onSelect as ((n: string) => void) | undefined)?.(name);
      return h(Menu, props, () => [
        h(MenuTrigger, () => h(Button, { variant: "outline" }, () => "Actions")),
        h(MenuContent, () => [
          h(MenuItem, { shortcut: "F2", onSelect: select("rename") }, () => "Rename"),
          h(MenuItem, { onSelect: select("duplicate") }, () => "Duplicate"),
          h(MenuSub, () => [
            h(MenuSubTrigger, () => "Share"),
            h(MenuSubContent, () => [
              h(MenuItem, { onSelect: select("email") }, () => "Email"),
              h(MenuItem, { onSelect: select("copy link") }, () => "Copy link"),
            ]),
          ]),
          h(MenuSeparator),
          h(MenuCheckboxItem, { defaultChecked: true }, () => "Show grid"),
          h(MenuRadioGroup, { label: "Size", defaultValue: "large" }, () => [
            h(MenuRadioItem, { value: "small" }, () => "Small"),
            h(MenuRadioItem, { value: "large" }, () => "Large"),
          ]),
          h(MenuSeparator),
          h(
            MenuItem,
            { destructive: true, disabled: true, onSelect: select("delete") },
            () => "Delete",
          ),
        ]),
      ]);
    },
  },
  {
    cases: contextMenuCases,
    render: (c) =>
      h(ContextMenu, caseProps(c), () => [
        h(ContextMenuTrigger, { outlined: true }, () =>
          h("button", { type: "button" }, "Project.txt"),
        ),
        h(ContextMenuContent, { "aria-label": "File actions" }, () => [
          h(MenuItem, () => "Rename"),
          h(MenuItem, () => "Duplicate"),
          h(MenuItem, { destructive: true }, () => "Delete"),
        ]),
      ]),
  },
  { cases: sliderCases, render: (c) => h(Slider, caseProps(c)) },
  { cases: rangeSliderCases, render: (c) => h(RangeSlider, caseProps(c)) },
  { cases: ratingCases, render: (c) => h(Rating, caseProps(c)) },
  { cases: numberInputCases, render: (c) => h(NumberInput, caseProps(c)) },
  { cases: pinInputCases, render: (c) => h(PinInput, caseProps(c)) },
  { cases: comboboxCases, render: (c) => h(Combobox, caseProps<{ options: ComboboxOption[] }>(c)) },
  {
    cases: multiSelectCases,
    render: (c) => h(MultiSelect, caseProps<{ options: ComboboxOption[] }>(c)),
  },
  { cases: tagsInputCases, render: (c) => h(TagsInput, caseProps(c)) },
  {
    cases: commandPaletteCases,
    render: (c) => h(CommandPalette, caseProps<{ items: CommandItem[] }>(c)),
  },
  {
    cases: drawerCases,
    render: (c) =>
      h(Drawer, caseProps<{ open: boolean }>(c), () =>
        h(DrawerContent, () => [
          h(DialogHeader, () => [h(DialogTitle, () => "Settings"), h(DialogCloseButton)]),
          h(DialogBody, () => h("button", { type: "button" }, "Save")),
        ]),
      ),
  },
  { cases: copyButtonCases, render: (c) => h(CopyButton, caseProps<{ value: string }>(c)) },
  { cases: colorPickerCases, render: (c) => h(ColorPicker, caseProps(c)) },
  { cases: fileUploadCases, render: (c) => h(FileUpload, caseProps(c)) },
  { cases: calendarCases, render: (c) => h(Calendar, caseProps(c)) },
  { cases: datePickerCases, render: (c) => h(DatePicker, caseProps(c)) },
  { cases: dateRangePickerCases, render: (c) => h(DateRangePicker, caseProps(c)) },
  { cases: timePickerCases, render: (c) => h(TimePicker, caseProps(c)) },
  { cases: dateTimePickerCases, render: (c) => h(DateTimePicker, caseProps(c)) },
  {
    cases: portalCases,
    render: (c) =>
      h(Portal, caseProps(c), () =>
        h("div", { role: "note", "aria-label": "Portal content" }, c.children),
      ),
  },
  {
    cases: progressCases,
    render: (c) => h(Progress, caseProps(c)),
  },
  {
    cases: radioCases,
    render: (c) => h(Radio, caseProps(c)),
  },
  {
    cases: scrollAreaCases,
    render: (c) => h(ScrollArea, caseProps(c), () => c.children),
  },
  {
    cases: segmentedControlCases,
    render: (c) => h(SegmentedControl, caseProps<SegmentedControlProps>(c)),
  },
  {
    cases: selectCases,
    render: (c) => h(Select, caseProps(c)),
  },
  {
    cases: skeletonCases,
    render: (c) => h(Skeleton, caseProps(c)),
  },
  {
    cases: spinnerCases,
    render: (c) => h(Spinner, caseProps(c)),
  },
  {
    cases: stackCases,
    render: (c) => h(Stack, caseProps(c), () => c.children),
  },
  {
    cases: statCases,
    render: (c) => h(Stat, caseProps(c)),
  },
  {
    cases: switchCases,
    render: (c) => h(Switch, caseProps(c)),
  },
  {
    cases: tableCases,
    render: (c) => h(Table, caseProps(c), invoices),
  },
  {
    cases: tabsCases,
    render: (c) =>
      h(Tabs, caseProps(c), () => [
        h(TabsList, () => [
          h(TabsTrigger, { value: "one" }, () => "One"),
          h(TabsTrigger, { value: "two" }, () => "Two"),
        ]),
        h(TabsContent, { value: "one" }, () => "Panel one"),
        h(TabsContent, { value: "two" }, () => "Panel two"),
      ]),
  },
  {
    cases: tagCases,
    render: (c) => h(Tag, caseProps(c), () => c.children),
  },
  {
    cases: textCases,
    render: (c) => h(Text, caseProps(c), () => c.children),
  },
  {
    cases: textareaCases,
    render: (c) => h(Textarea, caseProps(c)),
  },
  {
    cases: toastCases,
    render: (c) => h(Toast, caseProps(c), () => c.children),
  },
  {
    cases: toggleCases,
    render: (c) => h(Toggle, caseProps(c), () => c.children),
  },
  {
    cases: toggleGroupCases,
    render: (c) =>
      h(ToggleGroup, caseProps(c), () => [
        h(ToggleGroupItem, { value: "left" }, () => "left"),
        h(ToggleGroupItem, { value: "center" }, () => "center"),
        h(ToggleGroupItem, { value: "right", disabled: true }, () => "right"),
      ]),
  },
  {
    cases: tooltipCases,
    render: (c) => h(Tooltip, caseProps(c), () => h("button", { type: "button" }, "Save")),
  },
];

/** The renderer of a component's shared cases (throws if the component has none). */
export function rendererFor(cases: ComponentCases): CaseRenderer["render"] {
  const renderer = caseRenderers.find((entry) => entry.cases === cases);
  if (!renderer)
    throw new Error(`No case renderer for ${cases.component}: add it to case-renderers.ts`);
  return renderer.render;
}
