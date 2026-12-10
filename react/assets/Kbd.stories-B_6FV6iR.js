import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{K as s}from"./Kbd-C705dTYu.js";import{T as o}from"./Text-Dop0KOme.js";import"./index-B0WjJBI_.js";import"./_commonjsHelpers-CqkleIqs.js";import"./cn-BaF2GUMg.js";const l={title:"Typography/Kbd",component:s,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A keyboard key (`<kbd>`). Combine several for a shortcut."}}},argTypes:{size:{control:"radio",options:["sm","md","lg"]},as:{control:"text"}},args:{children:"⌘"}},r={},t={render:()=>e.jsxs("div",{className:"flex flex-col gap-3",children:[e.jsxs(o,{children:["Search: ",e.jsx(s,{children:"⌘"})," + ",e.jsx(s,{children:"K"})]}),e.jsxs(o,{children:["Save: ",e.jsx(s,{size:"sm",children:"Ctrl"})," + ",e.jsx(s,{size:"sm",children:"S"})]}),e.jsxs(o,{children:["Submit: ",e.jsx(s,{size:"lg",children:"Enter"})]})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{} satisfies Story",...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-3">
      <Text>
        Search: <Kbd>⌘</Kbd> + <Kbd>K</Kbd>
      </Text>
      <Text>
        Save: <Kbd size="sm">Ctrl</Kbd> + <Kbd size="sm">S</Kbd>
      </Text>
      <Text>
        Submit: <Kbd size="lg">Enter</Kbd>
      </Text>
    </div>
} satisfies Story`,...t.parameters?.docs?.source}}};const p=["Default","Shortcuts"];export{r as Default,t as Shortcuts,p as __namedExportsOrder,l as default};
