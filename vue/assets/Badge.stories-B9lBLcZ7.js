import{_ as o}from"./Badge-Hlve-GNL.js";import"./vue.esm-bundler-BK_0-O8C.js";import"./cn-CTdd_bgG.js";const d={title:"Data Display/Badge",component:o,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"Small inline status label (static text). For a removable label use `Tag` (Data Display/Tag)."}}},argTypes:{variant:{control:"radio",options:["subtle","solid","outline"]},colorScheme:{control:"select",options:["gray","primary","success","warning","danger","info"]},size:{control:"radio",options:["sm","md","lg"]},pill:{control:"boolean"},dot:{control:"boolean"}}},e={render:r=>({components:{Badge:o},setup:()=>({args:r}),template:'<Badge v-bind="args">New</Badge>'})},a={render:()=>({components:{Badge:o},template:`
      <div class="flex flex-wrap items-center gap-2">
        <Badge>Gray</Badge>
        <Badge color-scheme="primary">Primary</Badge>
        <Badge variant="solid" color-scheme="success" dot>Live</Badge>
        <Badge variant="outline" color-scheme="warning" pill>Beta</Badge>
        <Badge variant="solid" color-scheme="danger" size="sm">3</Badge>
        <Badge color-scheme="info" size="lg">Info</Badge>
      </div>
    `})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Badge
    },
    setup: () => ({
      args
    }),
    template: '<Badge v-bind="args">New</Badge>'
  })
}`,...e.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Badge
    },
    template: \`
      <div class="flex flex-wrap items-center gap-2">
        <Badge>Gray</Badge>
        <Badge color-scheme="primary">Primary</Badge>
        <Badge variant="solid" color-scheme="success" dot>Live</Badge>
        <Badge variant="outline" color-scheme="warning" pill>Beta</Badge>
        <Badge variant="solid" color-scheme="danger" size="sm">3</Badge>
        <Badge color-scheme="info" size="lg">Info</Badge>
      </div>
    \`
  })
}`,...a.parameters?.docs?.source}}};const i=["Default","Variants"];export{e as Default,a as Variants,i as __namedExportsOrder,d as default};
