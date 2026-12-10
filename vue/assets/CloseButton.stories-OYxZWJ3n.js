import{_ as e}from"./CloseButton-DkmpjC8n.js";import"./vue.esm-bundler-BK_0-O8C.js";import"./icons-Bvh_VKfW.js";import"./IconButton-CUW6O0qX.js";import"./cn-CTdd_bgG.js";import"./Button-BW5VhfxQ.js";const m={title:"Components/CloseButton",component:e,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A ghost `IconButton` with an X glyph, for dismissing dialogs, alerts and toasts. Its accessible name defaults to "Close"; pass `label` to say what it closes.'}}},argTypes:{label:{control:"text"},variant:{control:"select",options:["primary","secondary","outline","ghost","link","destructive"]},size:{control:"select",options:["xs","sm","md","lg","xl"]},round:{control:"boolean"},disabled:{control:"boolean"},onClick:{action:"click"}}},t={render:s=>({components:{CloseButton:e},setup:()=>({args:s}),template:'<CloseButton v-bind="args" />'})},o={render:()=>({components:{CloseButton:e},template:`
      <div class="flex items-center gap-3">
        <CloseButton />
        <CloseButton size="sm" label="Dismiss notification" />
        <CloseButton variant="outline" round />
        <CloseButton disabled />
      </div>
    `})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      CloseButton
    },
    setup: () => ({
      args
    }),
    template: '<CloseButton v-bind="args" />'
  })
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      CloseButton
    },
    template: \`
      <div class="flex items-center gap-3">
        <CloseButton />
        <CloseButton size="sm" label="Dismiss notification" />
        <CloseButton variant="outline" round />
        <CloseButton disabled />
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};const d=["Default","Variants"];export{t as Default,o as Variants,d as __namedExportsOrder,m as default};
