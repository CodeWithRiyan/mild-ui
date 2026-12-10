import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{r as a}from"./index-B0WjJBI_.js";import{P as d}from"./Portal-DJ7UaJPr.js";import{T as n}from"./Text-Dop0KOme.js";import{C as i,d as c}from"./Card-WxLNmPNF.js";import{B as p}from"./Button-Dd0M_4nK.js";import"./_commonjsHelpers-CqkleIqs.js";import"./index-f7nPcW61.js";import"./index-CECqJXO1.js";import"./useHydrated-DaRSbBeD.js";import"./cn-BaF2GUMg.js";import"./refs-BWezXKfH.js";const D={title:"Overlay/Portal",component:d,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"Renders its children into another part of the document (`document.body` by default, or `container`) with `createPortal`, so an overlay escapes the `overflow: hidden` and stacking context of where it is declared. The children stay in the React tree: context and events work as if they were rendered in place. Portals cannot be server-rendered, so `Portal` renders nothing on the server and mounts its children once the page is hydrated; `disabled` renders them in place. `Dialog` and `AlertDialog` render through it."}}},argTypes:{disabled:{control:"boolean"},container:{control:!1}},args:{disabled:!1}},t={render:r=>e.jsxs("div",{className:"overflow-hidden w-72 h-24 border border-dashed rounded p-3",children:[e.jsx(n,{as:"p",fontSize:"sm",children:"This box clips its content. The note below the story is declared inside it, and rendered into the body."}),e.jsx(d,{...r,children:e.jsx("div",{role:"note",className:"fixed bottom-4 left-1/2 -translate-x-1/2 rounded border px-3 py-2 text-sm bg-[var(--mild-background)] text-[var(--mild-foreground)]",children:"Rendered through a Portal"})})]})};function u(){const r=a.useRef(null),[l,m]=a.useState(0);return e.jsxs("div",{className:"flex gap-6 items-start",children:[e.jsx(i,{children:e.jsxs(c,{children:[e.jsx(n,{as:"p",fontSize:"sm",className:"mb-3",children:"The button lives here; its count renders in the other card."}),e.jsx(p,{size:"sm",onClick:()=>m(h=>h+1),children:"Add one"}),e.jsx(d,{container:()=>r.current,children:e.jsxs(n,{as:"p",fontSize:"sm",children:["Count: ",l]})})]})}),e.jsx(i,{children:e.jsx(c,{children:e.jsx("div",{ref:r,"data-testid":"portal-target"})})})]})}const o={name:"Custom container",render:()=>e.jsx(u,{})},s={args:{disabled:!0},render:r=>e.jsx("div",{className:"overflow-hidden w-72 border border-dashed rounded p-3",children:e.jsx(d,{...r,children:e.jsx(n,{as:"p",fontSize:"sm",children:"Rendered in place"})})})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: args => <div className="overflow-hidden w-72 h-24 border border-dashed rounded p-3">
      <Text as="p" fontSize="sm">
        This box clips its content. The note below the story is declared inside it, and rendered
        into the body.
      </Text>
      <Portal {...args}>
        <div role="note" className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded border px-3 py-2 text-sm bg-[var(--mild-background)] text-[var(--mild-foreground)]">
          Rendered through a Portal
        </div>
      </Portal>
    </div>
} satisfies Story`,...t.parameters?.docs?.source},description:{story:"A note pinned to the bottom of the page: it is a child of `<body>`, not of the story.",...t.parameters?.docs?.description}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: "Custom container",
  render: () => <ContainerDemo />
} satisfies Story`,...o.parameters?.docs?.source},description:{story:"`container` picks the destination: here, the second card.",...o.parameters?.docs?.description}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  },
  render: args => <div className="overflow-hidden w-72 border border-dashed rounded p-3">
      <Portal {...args}>
        <Text as="p" fontSize="sm">
          Rendered in place
        </Text>
      </Portal>
    </div>
} satisfies Story`,...s.parameters?.docs?.source},description:{story:"`disabled` renders the children where they are declared.",...s.parameters?.docs?.description}}};const N=["Default","CustomContainer","Disabled"];export{o as CustomContainer,t as Default,s as Disabled,N as __namedExportsOrder,D as default};
