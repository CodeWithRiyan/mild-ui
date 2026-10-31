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
  const walk = (nodes: VNodeArrayChildren): void => {
    for (const child of nodes) {
      if (!isVNode(child)) continue;
      if (child.type === Fragment && Array.isArray(child.children)) walk(child.children);
      else if (child.type !== Comment && !(child.type === Text && !String(child.children).trim()))
        elements.push(child);
    }
  };
  walk(children);
  if (elements.length !== 1) throw new Error(`<${owner}> expects exactly one trigger element`);
  return elements[0];
}

/** The DOM element behind a template ref callback value (element or component instance). */
export function elementOf(value: Element | ComponentPublicInstance | null): HTMLElement | null {
  const element = value instanceof Element ? value : (value?.$el ?? null);
  return element instanceof HTMLElement ? element : null;
}
