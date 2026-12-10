import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{B as a}from"./Badge-ZIyqZsEW.js";import"./index-B0WjJBI_.js";import"./_commonjsHelpers-CqkleIqs.js";import"./cn-BaF2GUMg.js";const l={title:"Data Display/Badge",component:a,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"Small inline status label (static text). For a removable label use `Tag` (Data Display/Tag)."}}},argTypes:{variant:{control:"radio",options:["subtle","solid","outline"]},colorScheme:{control:"select",options:["gray","primary","success","warning","danger","info"]},size:{control:"radio",options:["sm","md","lg"]},pill:{control:"boolean"},dot:{control:"boolean"}},args:{children:"New"}},r={},o={render:()=>e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx(a,{children:"Gray"}),e.jsx(a,{colorScheme:"primary",children:"Primary"}),e.jsx(a,{variant:"solid",colorScheme:"success",dot:!0,children:"Live"}),e.jsx(a,{variant:"outline",colorScheme:"warning",pill:!0,children:"Beta"}),e.jsx(a,{variant:"solid",colorScheme:"danger",size:"sm",children:"3"}),e.jsx(a,{colorScheme:"info",size:"lg",children:"Info"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{} satisfies Story",...r.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-wrap items-center gap-2">
      <Badge>Gray</Badge>
      <Badge colorScheme="primary">Primary</Badge>
      <Badge variant="solid" colorScheme="success" dot>
        Live
      </Badge>
      <Badge variant="outline" colorScheme="warning" pill>
        Beta
      </Badge>
      <Badge variant="solid" colorScheme="danger" size="sm">
        3
      </Badge>
      <Badge colorScheme="info" size="lg">
        Info
      </Badge>
    </div>
} satisfies Story`,...o.parameters?.docs?.source}}};const d=["Default","Variants"];export{r as Default,o as Variants,d as __namedExportsOrder,l as default};
