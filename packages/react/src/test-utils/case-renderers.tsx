// packages/react/src/test-utils/case-renderers.tsx
// How each component renders one shared case of @mild-ui/test-cases: the props of the case on
// the component, plus the children a compound component needs. Used by every
// <Component>.cases.test.tsx (runComponentCases), by a11y.test.tsx (axe on every case) and by the
// keyboard tests (keyboard.test.tsx), so a component is rendered the same way everywhere.
import * as React from "react";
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
  type AccordionProps,
  type AlertDialogProps,
  type AlertProps,
  type AspectRatioProps,
  type AvatarGroupProps,
  type AvatarProps,
  type BadgeProps,
  type BoxProps,
  type BreadcrumbProps,
  type ButtonGroupProps,
  type ButtonProps,
  type CardProps,
  type CheckboxProps,
  type CircularProgressProps,
  type CloseButtonProps,
  type CodeProps,
  type CollapsibleProps,
  type ContainerProps,
  type DataTableProps,
  type DialogProps,
  type DividerProps,
  type FlexProps,
  type FormFieldProps,
  type GridProps,
  type HeadingProps,
  type IconButtonProps,
  type ImageProps,
  type InputGroupProps,
  type InputPasswordProps,
  type InputProps,
  type KbdProps,
  type LabelProps,
  type LinkProps,
  type ListProps,
  type MapProps,
  type NavProps,
  type PortalProps,
  type SliderProps,
  type RangeSliderProps,
  type RatingProps,
  type NumberInputProps,
  type PinInputProps,
  type CalendarProps,
  type ComboboxProps,
  type MultiSelectProps,
  type TagsInputProps,
  type CommandPaletteProps,
  type DrawerProps,
  type CopyButtonProps,
  type ColorPickerProps,
  type FileUploadProps,
  type DatePickerProps,
  type DateRangePickerProps,
  type TimePickerProps,
  type DateTimePickerProps,
  type PopoverProps,
  type HoverCardProps,
  type MenuProps,
  type ContextMenuProps,
  type ProgressProps,
  type RadioProps,
  type ScrollAreaProps,
  type SegmentedControlProps,
  type SelectProps,
  type SkeletonProps,
  type SpinnerProps,
  type StackProps,
  type StatProps,
  type SwitchProps,
  type TableProps,
  type TabsProps,
  type TagProps,
  type TextProps,
  type TextareaProps,
  type ToastProps,
  type ToggleGroupProps,
  type ToggleProps,
  type TooltipProps,
} from "../index";

// from InputGroup.cases.test.tsx
type Part = "left-addon" | "right-addon" | "left-element" | "right-element";

export interface CaseRenderer {
  cases: ComponentCases;
  render: (testCase: RenderCase) => React.ReactElement;
}

export const caseRenderers: CaseRenderer[] = [
  {
    cases: accordionCases,
    render: (c) => (
      <Accordion {...(c.props as unknown as AccordionProps)}>
        <AccordionItem value="a">
          <AccordionTrigger>Item A</AccordionTrigger>
          <AccordionContent>Body A</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Item B</AccordionTrigger>
          <AccordionContent>Body B</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  {
    cases: alertCases,
    render: (c) => <Alert {...(c.props as unknown as AlertProps)}>{c.children}</Alert>,
  },
  {
    cases: alertDialogCases,
    render: (c) => (
      <AlertDialog {...(c.props as unknown as AlertDialogProps)}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          <button type="button">Cancel</button>
        </AlertDialogContent>
      </AlertDialog>
    ),
  },
  {
    cases: aspectRatioCases,
    render: (c) => (
      <AspectRatio {...(c.props as unknown as AspectRatioProps)}>{c.children}</AspectRatio>
    ),
  },
  {
    cases: avatarCases,
    render: (c) => <Avatar {...(c.props as unknown as AvatarProps)} />,
  },
  {
    cases: avatarGroupCases,
    render: (c) => (
      <AvatarGroup {...(c.props as unknown as AvatarGroupProps)}>
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
        <Avatar name="Edsger Dijkstra" />
      </AvatarGroup>
    ),
  },
  {
    cases: badgeCases,
    render: (c) => <Badge {...(c.props as unknown as BadgeProps)}>{c.children}</Badge>,
  },
  {
    cases: boxCases,
    render: (c) => <Box {...(c.props as unknown as BoxProps)}>{c.children}</Box>,
  },
  {
    cases: breadcrumbCases,
    render: (c) => <Breadcrumb {...(c.props as unknown as BreadcrumbProps)} />,
  },
  {
    cases: buttonCases,
    render: (c) => <Button {...(c.props as unknown as ButtonProps)}>{c.children}</Button>,
  },
  {
    cases: buttonGroupCases,
    render: (c) => (
      <ButtonGroup {...(c.props as unknown as ButtonGroupProps)}>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    ),
  },
  {
    cases: cardCases,
    render: (c) => (
      <Card {...(c.props as unknown as CardProps)}>
        <CardHeader>
          <CardTitle>Card title</CardTitle>
          <CardDescription>Card description</CardDescription>
        </CardHeader>
        <CardBody>Card body</CardBody>
        <CardFooter>Card footer</CardFooter>
      </Card>
    ),
  },
  {
    cases: checkboxCases,
    render: (c) => <Checkbox {...(c.props as unknown as CheckboxProps)} />,
  },
  {
    cases: circularProgressCases,
    render: (c) => (
      <CircularProgress {...(c.props as unknown as CircularProgressProps)}>
        {c.children}
      </CircularProgress>
    ),
  },
  {
    cases: closeButtonCases,
    render: (c) => <CloseButton {...(c.props as unknown as CloseButtonProps)} />,
  },
  {
    cases: codeCases,
    render: (c) => <Code {...(c.props as unknown as CodeProps)}>{c.children}</Code>,
  },
  {
    cases: collapsibleCases,
    render: (c) => (
      <Collapsible {...(c.props as unknown as CollapsibleProps)}>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>More</CollapsibleContent>
      </Collapsible>
    ),
  },
  {
    cases: containerCases,
    render: (c) => <Container {...(c.props as unknown as ContainerProps)}>{c.children}</Container>,
  },
  {
    cases: dataTableCases,
    render: (c) => (
      <DataTable {...(c.props as unknown as DataTableProps<Record<string, unknown>>)} />
    ),
  },
  {
    cases: dialogCases,
    render: (c) => (
      <Dialog {...(c.props as unknown as DialogProps)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogDescription>Make changes.</DialogDescription>
        </DialogContent>
      </Dialog>
    ),
  },
  {
    cases: dividerCases,
    render: (c) => <Divider {...(c.props as unknown as DividerProps)} />,
  },
  {
    cases: flexCases,
    render: (c) => <Flex {...(c.props as unknown as FlexProps)}>{c.children}</Flex>,
  },
  {
    cases: formCases,
    render: (c) => (
      <FormField {...(c.props as unknown as Omit<FormFieldProps, "children">)}>
        <Input />
      </FormField>
    ),
  },
  {
    cases: gridCases,
    render: (c) => <Grid {...(c.props as unknown as GridProps)}>{c.children}</Grid>,
  },
  {
    cases: headingCases,
    render: (c) => <Heading {...(c.props as unknown as HeadingProps)}>{c.children}</Heading>,
  },
  {
    cases: iconButtonCases,
    render: (c) => (
      <IconButton
        {...({ icon: <svg data-testid="glyph" />, ...c.props } as unknown as IconButtonProps)}
      />
    ),
  },
  {
    cases: imageCases,
    render: (c) => <Image {...(c.props as unknown as ImageProps)}>{c.children}</Image>,
  },
  {
    cases: inputCases,
    render: (c) => <Input {...(c.props as unknown as InputProps)} />,
  },
  {
    cases: inputGroupCases,
    render: (c) => {
      const { parts, ...props } = c.props as unknown as InputGroupProps & { parts: Part[] };
      return (
        <InputGroup {...props}>
          {parts.includes("left-addon") && <InputLeftAddon>https://</InputLeftAddon>}
          {parts.includes("left-element") && <InputLeftElement>@</InputLeftElement>}
          <Input placeholder="site" />
          {parts.includes("right-element") && <InputRightElement>✓</InputRightElement>}
          {parts.includes("right-addon") && <InputRightAddon>.com</InputRightAddon>}
        </InputGroup>
      );
    },
  },
  {
    cases: inputPasswordCases,
    render: (c) => <InputPassword {...(c.props as unknown as InputPasswordProps)} />,
  },
  {
    cases: kbdCases,
    render: (c) => <Kbd {...(c.props as unknown as KbdProps)}>{c.children}</Kbd>,
  },
  {
    cases: labelCases,
    render: (c) => <Label {...(c.props as unknown as LabelProps)}>{c.children}</Label>,
  },
  {
    cases: linkCases,
    render: (c) => <Link {...(c.props as unknown as LinkProps)}>{c.children}</Link>,
  },
  {
    cases: listCases,
    render: (c) => (
      <List {...(c.props as unknown as ListProps)}>
        <ListItem>{c.children}</ListItem>
      </List>
    ),
  },
  {
    cases: mapCases,
    render: (c) => <Map {...(c.props as unknown as MapProps)}>{c.children}</Map>,
  },
  {
    cases: navCases,
    render: (c) => (
      <Nav {...(c.props as unknown as NavProps)}>
        <NavItem>
          <NavLink href="#home" active>
            Home
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink href="#docs">Docs</NavLink>
        </NavItem>
        <NavItem>
          <NavLink href="#blog" disabled>
            Blog
          </NavLink>
        </NavItem>
      </Nav>
    ),
  },
  {
    cases: popoverCases,
    render: (c) => {
      const { arrow, ...props } = c.props as PopoverProps & { arrow?: boolean };
      return (
        <Popover {...props}>
          <PopoverTrigger>
            <Button variant="outline">Filters</Button>
          </PopoverTrigger>
          <PopoverContent arrow={arrow}>
            <Input aria-label="Search" placeholder="Search" />
            <Button size="sm">Apply</Button>
          </PopoverContent>
        </Popover>
      );
    },
  },
  {
    cases: hoverCardCases,
    render: (c) => {
      const { arrow, ...props } = c.props as HoverCardProps & { arrow?: boolean };
      return (
        <HoverCard {...props}>
          <HoverCardTrigger>
            <a href="/people/ada">@ada</a>
          </HoverCardTrigger>
          <HoverCardContent arrow={arrow}>
            <strong>Ada Lovelace</strong> Mathematician
          </HoverCardContent>
        </HoverCard>
      );
    },
  },
  {
    cases: menuCases,
    render: (c) => {
      const { onSelect, ...props } = c.props as MenuProps & { onSelect?: (name: string) => void };
      return (
        <Menu {...props}>
          <MenuTrigger>
            <Button variant="outline">Actions</Button>
          </MenuTrigger>
          <MenuContent>
            <MenuItem shortcut="F2" onSelect={() => onSelect?.("rename")}>
              Rename
            </MenuItem>
            <MenuItem onSelect={() => onSelect?.("duplicate")}>Duplicate</MenuItem>
            <MenuSub>
              <MenuSubTrigger>Share</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem onSelect={() => onSelect?.("email")}>Email</MenuItem>
                <MenuItem onSelect={() => onSelect?.("copy link")}>Copy link</MenuItem>
              </MenuSubContent>
            </MenuSub>
            <MenuSeparator />
            <MenuCheckboxItem defaultChecked>Show grid</MenuCheckboxItem>
            <MenuRadioGroup label="Size" defaultValue="large">
              <MenuRadioItem value="small">Small</MenuRadioItem>
              <MenuRadioItem value="large">Large</MenuRadioItem>
            </MenuRadioGroup>
            <MenuSeparator />
            <MenuItem destructive disabled onSelect={() => onSelect?.("delete")}>
              Delete
            </MenuItem>
          </MenuContent>
        </Menu>
      );
    },
  },
  {
    cases: contextMenuCases,
    render: (c) => (
      <ContextMenu {...(c.props as ContextMenuProps)}>
        <ContextMenuTrigger outlined>
          <button type="button">Project.txt</button>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="File actions">
          <MenuItem>Rename</MenuItem>
          <MenuItem>Duplicate</MenuItem>
          <MenuItem destructive>Delete</MenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ),
  },
  {
    cases: sliderCases,
    render: (c) => <Slider {...(c.props as SliderProps)} />,
  },
  {
    cases: rangeSliderCases,
    render: (c) => <RangeSlider {...(c.props as unknown as RangeSliderProps)} />,
  },
  {
    cases: ratingCases,
    render: (c) => <Rating {...(c.props as RatingProps)} />,
  },
  {
    cases: numberInputCases,
    render: (c) => <NumberInput {...(c.props as NumberInputProps)} />,
  },
  {
    cases: pinInputCases,
    render: (c) => <PinInput {...(c.props as PinInputProps)} />,
  },
  {
    cases: comboboxCases,
    render: (c) => <Combobox {...(c.props as unknown as ComboboxProps)} />,
  },
  {
    cases: multiSelectCases,
    render: (c) => <MultiSelect {...(c.props as unknown as MultiSelectProps)} />,
  },
  {
    cases: tagsInputCases,
    render: (c) => <TagsInput {...(c.props as TagsInputProps)} />,
  },
  {
    cases: commandPaletteCases,
    render: (c) => <CommandPalette {...(c.props as unknown as CommandPaletteProps)} />,
  },
  {
    cases: drawerCases,
    render: (c) => (
      <Drawer {...(c.props as unknown as DrawerProps)}>
        <DrawerContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <button type="button">Save</button>
          </DialogBody>
        </DrawerContent>
      </Drawer>
    ),
  },
  {
    cases: copyButtonCases,
    render: (c) => <CopyButton {...(c.props as unknown as CopyButtonProps)} />,
  },
  {
    cases: colorPickerCases,
    render: (c) => <ColorPicker {...(c.props as ColorPickerProps)} />,
  },
  {
    cases: fileUploadCases,
    render: (c) => <FileUpload {...(c.props as FileUploadProps)} />,
  },
  {
    cases: calendarCases,
    render: (c) => <Calendar {...(c.props as CalendarProps)} />,
  },
  {
    cases: datePickerCases,
    render: (c) => <DatePicker {...(c.props as DatePickerProps)} />,
  },
  {
    cases: dateRangePickerCases,
    render: (c) => <DateRangePicker {...(c.props as DateRangePickerProps)} />,
  },
  {
    cases: timePickerCases,
    render: (c) => <TimePicker {...(c.props as TimePickerProps)} />,
  },
  {
    cases: dateTimePickerCases,
    render: (c) => <DateTimePicker {...(c.props as DateTimePickerProps)} />,
  },
  {
    cases: portalCases,
    render: (c) => (
      <Portal {...(c.props as PortalProps)}>
        <div role="note" aria-label="Portal content">
          {c.children}
        </div>
      </Portal>
    ),
  },
  {
    cases: progressCases,
    render: (c) => <Progress {...(c.props as unknown as ProgressProps)}>{c.children}</Progress>,
  },
  {
    cases: radioCases,
    render: (c) => <Radio {...(c.props as unknown as RadioProps)} />,
  },
  {
    cases: scrollAreaCases,
    render: (c) => (
      <ScrollArea {...(c.props as unknown as ScrollAreaProps)}>{c.children}</ScrollArea>
    ),
  },
  {
    cases: segmentedControlCases,
    render: (c) => <SegmentedControl {...(c.props as unknown as SegmentedControlProps)} />,
  },
  {
    cases: selectCases,
    render: (c) => <Select {...(c.props as unknown as SelectProps)} />,
  },
  {
    cases: skeletonCases,
    render: (c) => <Skeleton {...(c.props as unknown as SkeletonProps)}>{c.children}</Skeleton>,
  },
  {
    cases: spinnerCases,
    render: (c) => <Spinner {...(c.props as unknown as SpinnerProps)}>{c.children}</Spinner>,
  },
  {
    cases: stackCases,
    render: (c) => <Stack {...(c.props as unknown as StackProps)}>{c.children}</Stack>,
  },
  {
    cases: statCases,
    render: (c) => <Stat {...(c.props as unknown as StatProps)}>{c.children}</Stat>,
  },
  {
    cases: switchCases,
    render: (c) => <Switch {...(c.props as unknown as SwitchProps)} />,
  },
  {
    cases: tableCases,
    render: (c) => (
      <Table {...(c.props as unknown as TableProps)}>
        <TableCaption>Invoices</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead numeric sort="ascending">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ada Lovelace</TableCell>
            <TableCell numeric>$250.00</TableCell>
          </TableRow>
          <TableRow selected>
            <TableCell>Grace Hopper</TableCell>
            <TableCell numeric>$125.00</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell numeric>$375.00</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    ),
  },
  {
    cases: tabsCases,
    render: (c) => (
      <Tabs {...(c.props as unknown as TabsProps)}>
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">Panel one</TabsContent>
        <TabsContent value="two">Panel two</TabsContent>
      </Tabs>
    ),
  },
  {
    cases: tagCases,
    render: (c) => {
      const { closable, ...props } = c.props as TagProps & { closable?: boolean };
      return (
        <Tag {...props} onClose={closable ? (props.onClose ?? (() => {})) : undefined}>
          {c.children}
        </Tag>
      );
    },
  },
  {
    cases: textCases,
    render: (c) => <Text {...(c.props as unknown as TextProps)}>{c.children}</Text>,
  },
  {
    cases: textareaCases,
    render: (c) => <Textarea {...(c.props as unknown as TextareaProps)} />,
  },
  {
    cases: toastCases,
    render: (c) => <Toast {...(c.props as unknown as ToastProps)}>{c.children}</Toast>,
  },
  {
    cases: toggleCases,
    render: (c) => <Toggle {...(c.props as unknown as ToggleProps)}>{c.children}</Toggle>,
  },
  {
    cases: toggleGroupCases,
    render: (c) => (
      <ToggleGroup {...(c.props as unknown as ToggleGroupProps)}>
        <ToggleGroupItem value="left">left</ToggleGroupItem>
        <ToggleGroupItem value="center">center</ToggleGroupItem>
        <ToggleGroupItem value="right" disabled>
          right
        </ToggleGroupItem>
      </ToggleGroup>
    ),
  },
  {
    cases: tooltipCases,
    render: (c) => (
      <Tooltip {...(c.props as unknown as Omit<TooltipProps, "children">)}>
        <button type="button">Save</button>
      </Tooltip>
    ),
  },
];

/** The renderer of a component's shared cases (throws if the component has none). */
export function rendererFor(cases: ComponentCases): CaseRenderer["render"] {
  const renderer = caseRenderers.find((entry) => entry.cases === cases);
  if (!renderer)
    throw new Error(`No case renderer for ${cases.component}: add it to case-renderers.tsx`);
  return renderer.render;
}
