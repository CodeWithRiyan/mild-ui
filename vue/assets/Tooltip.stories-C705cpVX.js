import{_ as n}from"./Button-BW5VhfxQ.js";import{_ as e}from"./Tooltip-CI2Y7X9c.js";import{S as l}from"./search-BBWwYAuv.js";import{_ as r}from"./IconButton-CUW6O0qX.js";import"./vue.esm-bundler-BK_0-O8C.js";import"./cn-CTdd_bgG.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./useMachine-DPqRpNaS.js";import"./useId-CGJzWRH8.js";import"./only-child-mMKlfJUD.js";import"./createLucideIcon-CCII1jqt.js";const v={title:"Overlay/Tooltip",component:e,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Describes its child with a small bubble (`role="tooltip"`, linked through `aria-describedby`). Shows on hover after a delay and on keyboard focus at once; hides on leave, blur or Escape. Behaviour from `@mild-ui/primitives/tooltip`, per the [WAI-ARIA APG tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/); keyboard tests: `packages/vue/src/components/Tooltip/Tooltip.test.ts`.'}}},argTypes:{label:{control:"text"},placement:{control:"select",options:["top","bottom","left","right"]},openDelay:{control:"number"},closeDelay:{control:"number"},multiline:{control:"boolean"},disabled:{control:"boolean"}},args:{label:"Save your changes"}},t={render:a=>({components:{Tooltip:e,Button:n},setup:()=>({args:a}),template:'<Tooltip v-bind="args"><Button>Save</Button></Tooltip>'})},o={render:()=>({components:{Tooltip:e,Button:n,IconButton:r,SearchIcon:l},template:`
      <div class="flex items-center gap-6 p-12">
        <Tooltip label="Top" placement="top"><Button variant="outline">Top</Button></Tooltip>
        <Tooltip label="Bottom" placement="bottom"><Button variant="outline">Bottom</Button></Tooltip>
        <Tooltip label="Left" placement="left"><Button variant="outline">Left</Button></Tooltip>
        <Tooltip label="Right" placement="right"><Button variant="outline">Right</Button></Tooltip>
        <Tooltip label="Search the docs" multiline>
          <IconButton label="Search" variant="ghost"><SearchIcon :size="16" /></IconButton>
        </Tooltip>
      </div>
    `})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Tooltip,
      Button
    },
    setup: () => ({
      args
    }),
    template: '<Tooltip v-bind="args"><Button>Save</Button></Tooltip>'
  })
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Tooltip,
      Button,
      IconButton,
      SearchIcon
    },
    template: \`
      <div class="flex items-center gap-6 p-12">
        <Tooltip label="Top" placement="top"><Button variant="outline">Top</Button></Tooltip>
        <Tooltip label="Bottom" placement="bottom"><Button variant="outline">Bottom</Button></Tooltip>
        <Tooltip label="Left" placement="left"><Button variant="outline">Left</Button></Tooltip>
        <Tooltip label="Right" placement="right"><Button variant="outline">Right</Button></Tooltip>
        <Tooltip label="Search the docs" multiline>
          <IconButton label="Search" variant="ghost"><SearchIcon :size="16" /></IconButton>
        </Tooltip>
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};const f=["Default","Placements"];export{t as Default,o as Placements,f as __namedExportsOrder,v as default};
