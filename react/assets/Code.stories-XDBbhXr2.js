import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{C as o}from"./Code-CXhhnS4o.js";import{T as s}from"./Text-Dop0KOme.js";import"./index-B0WjJBI_.js";import"./_commonjsHelpers-CqkleIqs.js";import"./cn-BaF2GUMg.js";const p={title:"Typography/Code",component:o,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Inline code. `block` keeps the whitespace and scrolls horizontally instead; pair it with `as="pre"` for a real code block.'}}},argTypes:{variant:{control:"radio",options:["subtle","solid","outline"]},size:{control:"radio",options:["sm","md","lg"]},block:{control:"boolean"},as:{control:"text"}},args:{children:"npm install @mild-ui/react"}},t={},r={render:()=>e.jsxs("div",{className:"flex flex-col gap-3",children:[e.jsxs(s,{children:["Run ",e.jsx(o,{children:"pnpm install"}),", ",e.jsx(o,{variant:"solid",children:"pnpm build"})," or"," ",e.jsx(o,{variant:"outline",children:"pnpm test"}),"."]}),e.jsxs(s,{children:["Sizes: ",e.jsx(o,{size:"sm",children:"sm"})," ",e.jsx(o,{children:"md"})," ",e.jsx(o,{size:"lg",children:"lg"})]}),e.jsx(o,{as:"pre",block:!0,children:`import { Button } from "@mild-ui/react";

export default () => <Button>Go</Button>;`})]})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:"{} satisfies Story",...t.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-3">
      <Text>
        Run <Code>pnpm install</Code>, <Code variant="solid">pnpm build</Code> or{" "}
        <Code variant="outline">pnpm test</Code>.
      </Text>
      <Text>
        Sizes: <Code size="sm">sm</Code> <Code>md</Code> <Code size="lg">lg</Code>
      </Text>
      <Code as="pre" block>
        {'import { Button } from "@mild-ui/react";\\n\\nexport default () => <Button>Go</Button>;'}
      </Code>
    </div>
} satisfies Story`,...r.parameters?.docs?.source}}};const m=["Default","Variants"];export{t as Default,r as Variants,m as __namedExportsOrder,p as default};
