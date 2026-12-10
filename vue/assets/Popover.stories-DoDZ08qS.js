import{_ as l}from"./Text-CZYtXs8k.js";import{u as m,a as d,b as u,_ as n}from"./PopoverContent-01JtbSUJ.js";import{e as v,O as g}from"./vue.esm-bundler-BK_0-O8C.js";import{o as f}from"./only-child-mMKlfJUD.js";import{_ as P}from"./Label-CVINcnZ7.js";import{_ as h}from"./Input-CJptmVjD.js";import{_}from"./Button-BW5VhfxQ.js";import"./cn-CTdd_bgG.js";import"./useId-CGJzWRH8.js";import"./useControllable-BqdUCm5m.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./useMachine-DPqRpNaS.js";import"./Portal-MYT4I7J-.js";import"./input-BiOxQ7f2.js";const p=v({name:"PopoverClose",setup(e,{slots:i}){const c=m("PopoverClose");return()=>g(f(i.default?.()??[],"PopoverClose"),{onClick:()=>c.setOpen(!1)},!0)}});p.__docgenInfo={displayName:"PopoverClose",description:"Makes its single child (a `Button`) close the popover when clicked.",tags:{},exportName:"default",sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Popover/PopoverClose.vue"]};const L={title:"Overlay/Popover",component:n,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A panel anchored to its trigger: a non-modal dialog (`role="dialog"`, named by the trigger). The trigger gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; opening moves focus into the panel; Escape, a click outside or (unless `trapFocus`) focus leaving it closes it, and focus returns to the trigger (`v-model:open`). It flips to the other side and shifts to stay in the viewport, and shares the overlay stack with dialogs and menus (Escape closes the topmost). Behaviour from `@mild-ui/primitives/popover`; keyboard tests: `packages/test-cases/src/keyboard/popover.keys.ts` and `packages/vue/src/components/Popover/Popover.test.ts`.'}}},argTypes:{placement:{control:"select",options:["top","top-start","top-end","bottom","bottom-start","bottom-end","left","right"]},trapFocus:{control:"boolean"},closeOnEscape:{control:"boolean"},closeOnOutsideClick:{control:"boolean"},"onUpdate:open":{action:"update:open"}},args:{placement:"bottom"}},s={Button:_,Input:h,Label:P,Popover:n,PopoverClose:p,PopoverContent:u,PopoverTrigger:d,Text:l},a=e=>`
  <PopoverTrigger><Button variant="outline">Filters</Button></PopoverTrigger>
  <PopoverContent :arrow="${e}" class="w-72">
    <div class="flex flex-col gap-3">
      <Text as="p" font-weight="medium">Filter invoices</Text>
      <div class="flex flex-col gap-1">
        <Label for="popover-customer">Customer</Label>
        <Input id="popover-customer" placeholder="Any customer" />
      </div>
      <div class="flex justify-end gap-2">
        <PopoverClose><Button size="sm" variant="ghost">Cancel</Button></PopoverClose>
        <PopoverClose><Button size="sm">Apply</Button></PopoverClose>
      </div>
    </div>
  </PopoverContent>`,r={render:e=>({components:s,setup:()=>({args:e}),template:`<Popover v-bind="args">${a(!1)}</Popover>`})},o={render:e=>({components:s,setup:()=>({args:e}),template:`<div class="h-72"><Popover v-bind="args" default-open>${a(!0)}</Popover></div>`})},t={name:"Trap focus",render:e=>({components:s,setup:()=>({args:e}),template:`<Popover v-bind="args" trap-focus>${a(!1)}</Popover>`})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components,
    setup: () => ({
      args
    }),
    template: \`<Popover v-bind="args">\${panel(false)}</Popover>\`
  })
}`,...r.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components,
    setup: () => ({
      args
    }),
    template: \`<div class="h-72"><Popover v-bind="args" default-open>\${panel(true)}</Popover></div>\`
  })
}`,...o.parameters?.docs?.source},description:{story:"Open, with an arrow pointing at the trigger.",...o.parameters?.docs?.description}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  name: "Trap focus",
  render: args => ({
    components,
    setup: () => ({
      args
    }),
    template: \`<Popover v-bind="args" trap-focus>\${panel(false)}</Popover>\`
  })
}`,...t.parameters?.docs?.source},description:{story:"Tab and Shift+Tab stay inside the panel; focus cannot wander off and close it.",...t.parameters?.docs?.description}}};const N=["Default","Open","TrapFocus"];export{r as Default,o as Open,t as TrapFocus,N as __namedExportsOrder,L as default};
