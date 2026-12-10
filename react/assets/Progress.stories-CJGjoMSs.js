import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{P as r}from"./Progress-DID29SL6.js";import"./index-B0WjJBI_.js";import"./_commonjsHelpers-CqkleIqs.js";import"./cn-BaF2GUMg.js";import"./progress-BOFpszjt.js";const d={title:"Feedback/Progress",component:r,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Linear progress indicator with `role="progressbar"`. Without a `value`, or with `indeterminate`, it animates and announces itself as busy. For a ring, see `CircularProgress` (Feedback/CircularProgress).'}}},argTypes:{value:{control:{type:"range",min:0,max:100}},indeterminate:{control:"boolean"},size:{control:"select",options:["xs","sm","md","lg"]},colorScheme:{control:"select",options:["primary","success","warning","danger","info"]},striped:{control:"boolean"},animated:{control:"boolean"},showValue:{control:"boolean"},label:{control:"text"}},args:{value:40,label:"Upload"}},s={render:o=>e.jsx("div",{className:"w-80",children:e.jsx(r,{...o})})},a={render:()=>e.jsxs("div",{className:"flex flex-col gap-4 w-80",children:[e.jsx(r,{value:30,label:"Small",size:"sm"}),e.jsx(r,{value:60,label:"Success",colorScheme:"success",showValue:!0}),e.jsx(r,{value:80,label:"Striped",striped:!0,animated:!0,colorScheme:"warning",size:"lg"}),e.jsx(r,{indeterminate:!0,label:"Working"})]})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: args => <div className="w-80">
      <Progress {...args} />
    </div>
} satisfies Story`,...s.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-4 w-80">
      <Progress value={30} label="Small" size="sm" />
      <Progress value={60} label="Success" colorScheme="success" showValue />
      <Progress value={80} label="Striped" striped animated colorScheme="warning" size="lg" />
      <Progress indeterminate label="Working" />
    </div>
} satisfies Story`,...a.parameters?.docs?.source}}};const u=["Default","Variants"];export{s as Default,a as Variants,u as __namedExportsOrder,d as default};
