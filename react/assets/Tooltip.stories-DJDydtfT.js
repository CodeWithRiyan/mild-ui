import{j as t}from"./jsx-runtime-DSvmvvsx.js";import{S as l}from"./search-BCaW7rQP.js";import{T as e}from"./Tooltip-D_hjshfL.js";import{B as o}from"./Button-Dd0M_4nK.js";import{I as n}from"./IconButton-CSckWhDa.js";import"./index-B0WjJBI_.js";import"./_commonjsHelpers-CqkleIqs.js";import"./createLucideIcon-DYphhiRx.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./useMachine-DsNGu_6_.js";import"./useHydrated-DaRSbBeD.js";import"./refs-BWezXKfH.js";import"./cn-BaF2GUMg.js";const B={title:"Overlay/Tooltip",component:e,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Describes its child with a small bubble (`role="tooltip"`, linked through `aria-describedby`). Shows on hover after a delay and on keyboard focus at once; hides on leave, blur or Escape. Behaviour from `@mild-ui/primitives/tooltip`, per the [WAI-ARIA APG tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/); keyboard tests: `packages/react/src/components/Tooltip/Tooltip.test.tsx`.'}}},argTypes:{label:{control:"text"},placement:{control:"select",options:["top","bottom","left","right"]},openDelay:{control:"number"},closeDelay:{control:"number"},multiline:{control:"boolean"},disabled:{control:"boolean"},children:{control:!1}},args:{label:"Save your changes",children:t.jsx(o,{children:"Save"})}},r={},a={render:()=>t.jsxs("div",{className:"flex items-center gap-6 p-12",children:[t.jsx(e,{label:"Top",placement:"top",children:t.jsx(o,{variant:"outline",children:"Top"})}),t.jsx(e,{label:"Bottom",placement:"bottom",children:t.jsx(o,{variant:"outline",children:"Bottom"})}),t.jsx(e,{label:"Left",placement:"left",children:t.jsx(o,{variant:"outline",children:"Left"})}),t.jsx(e,{label:"Right",placement:"right",children:t.jsx(o,{variant:"outline",children:"Right"})}),t.jsx(e,{label:"Search the docs",multiline:!0,children:t.jsx(n,{label:"Search",variant:"ghost",icon:t.jsx(l,{size:16})})})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{} satisfies Story",...r.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-6 p-12">
      <Tooltip label="Top" placement="top">
        <Button variant="outline">Top</Button>
      </Tooltip>
      <Tooltip label="Bottom" placement="bottom">
        <Button variant="outline">Bottom</Button>
      </Tooltip>
      <Tooltip label="Left" placement="left">
        <Button variant="outline">Left</Button>
      </Tooltip>
      <Tooltip label="Right" placement="right">
        <Button variant="outline">Right</Button>
      </Tooltip>
      <Tooltip label="Search the docs" multiline>
        <IconButton label="Search" variant="ghost" icon={<Search size={16} />} />
      </Tooltip>
    </div>
} satisfies Story`,...a.parameters?.docs?.source}}};const j=["Default","Placements"];export{r as Default,a as Placements,j as __namedExportsOrder,B as default};
