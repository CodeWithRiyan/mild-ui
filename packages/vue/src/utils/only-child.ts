// packages/vue/src/utils/only-child.ts
// Internal: the trigger parts (Tooltip, PopoverTrigger, MenuTrigger, ...) render their slot's
// single child with extra props and a ref, instead of an element of their own.
import {
  Comment,
  Fragment,
  Text,
  isVNode,
  type ComponentPublicInstance,
  type VNode,
  type VNodeArrayChildren,
} from "vue";

/** The single element/component vnode of a slot: fragments flattened, whitespace dropped. */
export function onlyChild(children: VNodeArrayChildren, owner: string): VNode {
  const elements: VNode[] = [];
  const walk = (nodes: VNodeArrayChildren) => {
    for (const child of nodes) {
      if (!isVNode(child)) continue;
      if (child.type === Fragment && Array.isArray(child.children)) walk(child.children);
      else if (child.type !== Comment && !(child.type === Text && !String(child.children).trim()))
        elements.push(child);
    }
  };
  walk(children);
  if (elements.length !== 1) throw new Error(`<${owner}> expects exactly one child element`);
  return elements[0];
}

/** The DOM element behind a template ref (an element, or a component's root element). */
export function elementOf(value: Element | ComponentPublicInstance | null): HTMLElement | null {
  const element = value instanceof Element ? value : (value?.$el ?? null);
  return element instanceof HTMLElement ? element : null;
}
