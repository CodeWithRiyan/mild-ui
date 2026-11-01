// Stepper, TreeView, TransferList and Carousel utility functions
import { cn } from "./cn";

export interface StepperVariantProps {
  size?: "sm" | "md" | "lg";
  orientation?: "horizontal" | "vertical";
  className?: string;
}

export function stepperVariants(props: StepperVariantProps = {}): string {
  const { size = "md", orientation = "horizontal", className } = props;
  return cn("mild-stepper", `mild-stepper--${size}`, `mild-stepper--${orientation}`, className);
}

export interface TreeViewVariantProps {
  size?: "sm" | "md" | "lg";
  virtualized?: boolean;
  className?: string;
}

export function treeViewVariants(props: TreeViewVariantProps = {}): string {
  const { size = "md", virtualized = false, className } = props;
  return cn(
    "mild-tree-view",
    `mild-tree-view--${size}`,
    virtualized && "mild-tree-view--virtualized",
    className,
  );
}

export interface SizedVariantProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function transferListVariants(props: SizedVariantProps = {}): string {
  const { size = "md", className } = props;
  return cn("mild-transfer-list", `mild-transfer-list--${size}`, className);
}

export function carouselVariants(props: SizedVariantProps = {}): string {
  const { size = "md", className } = props;
  return cn("mild-carousel", `mild-carousel--${size}`, className);
}
