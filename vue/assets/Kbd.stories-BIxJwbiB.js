import{_ as r}from"./Kbd-B1DCpuHz.js";import{_ as o}from"./Text-CZYtXs8k.js";import"./vue.esm-bundler-BK_0-O8C.js";import"./cn-CTdd_bgG.js";const m={title:"Typography/Kbd",component:r,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A keyboard key (`<kbd>`). Combine several for a shortcut."}}},argTypes:{size:{control:"radio",options:["sm","md","lg"]},as:{control:"text"}}},e={render:s=>({components:{Kbd:r},setup:()=>({args:s}),template:'<Kbd v-bind="args">⌘</Kbd>'})},t={render:()=>({components:{Kbd:r,Text:o},template:`
      <div class="flex flex-col gap-3">
        <Text>Search: <Kbd>⌘</Kbd> + <Kbd>K</Kbd></Text>
        <Text>Save: <Kbd size="sm">Ctrl</Kbd> + <Kbd size="sm">S</Kbd></Text>
        <Text>Submit: <Kbd size="lg">Enter</Kbd></Text>
      </div>
    `})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Kbd
    },
    setup: () => ({
      args
    }),
    template: '<Kbd v-bind="args">⌘</Kbd>'
  })
}`,...e.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Kbd,
      Text
    },
    template: \`
      <div class="flex flex-col gap-3">
        <Text>Search: <Kbd>⌘</Kbd> + <Kbd>K</Kbd></Text>
        <Text>Save: <Kbd size="sm">Ctrl</Kbd> + <Kbd size="sm">S</Kbd></Text>
        <Text>Submit: <Kbd size="lg">Enter</Kbd></Text>
      </div>
    \`
  })
}`,...t.parameters?.docs?.source}}};const b=["Default","Shortcuts"];export{e as Default,t as Shortcuts,b as __namedExportsOrder,m as default};
