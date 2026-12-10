import{_ as t}from"./Code-DZY7eODw.js";import{_ as s}from"./Text-CZYtXs8k.js";import"./vue.esm-bundler-BK_0-O8C.js";import"./cn-CTdd_bgG.js";const l={title:"Typography/Code",component:t,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Inline code. `block` keeps the whitespace and scrolls horizontally instead; pair it with `as="pre"` for a real code block.'}}},argTypes:{variant:{control:"radio",options:["subtle","solid","outline"]},size:{control:"radio",options:["sm","md","lg"]},block:{control:"boolean"},as:{control:"text"}}},e={render:n=>({components:{Code:t},setup:()=>({args:n}),template:'<Code v-bind="args">npm install @mild-ui/vue</Code>'})},o={render:()=>({components:{Code:t,Text:s},template:`
      <div class="flex flex-col gap-3">
        <Text>Run <Code>pnpm install</Code>, <Code variant="solid">pnpm build</Code> or <Code variant="outline">pnpm test</Code>.</Text>
        <Text>Sizes: <Code size="sm">sm</Code> <Code>md</Code> <Code size="lg">lg</Code></Text>
        <Code as="pre" block>import { Button } from "@mild-ui/vue";

export default { components: { Button } };</Code>
      </div>
    `})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Code
    },
    setup: () => ({
      args
    }),
    template: '<Code v-bind="args">npm install @mild-ui/vue</Code>'
  })
}`,...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Code,
      Text
    },
    template: \`
      <div class="flex flex-col gap-3">
        <Text>Run <Code>pnpm install</Code>, <Code variant="solid">pnpm build</Code> or <Code variant="outline">pnpm test</Code>.</Text>
        <Text>Sizes: <Code size="sm">sm</Code> <Code>md</Code> <Code size="lg">lg</Code></Text>
        <Code as="pre" block>import { Button } from "@mild-ui/vue";

export default { components: { Button } };</Code>
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};const p=["Default","Variants"];export{e as Default,o as Variants,p as __namedExportsOrder,l as default};
