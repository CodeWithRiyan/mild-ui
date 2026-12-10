import{r as s}from"./vue.esm-bundler-BK_0-O8C.js";import{I as r,B as n}from"./italic-BYfU7sTe.js";import{_ as t}from"./Toggle-AgXcEXnP.js";import"./createLucideIcon-CCII1jqt.js";import"./cn-CTdd_bgG.js";const g={title:"Components/Toggle",component:t,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A two-state button (`aria-pressed`). Controlled through `v-model:pressed`, or uncontrolled with `defaultPressed`. For a set of toggles with one tab stop use `ToggleGroup` (Components/ToggleGroup). Pattern: [WAI-ARIA APG button (toggle)](https://www.w3.org/WAI/ARIA/apg/patterns/button/); keyboard tests: `packages/vue/src/components/Toggle/Toggle.test.ts`."}}},argTypes:{variant:{control:"radio",options:["ghost","outline"]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},defaultPressed:{control:"boolean"},"onUpdate:pressed":{action:"update:pressed"}}},e={render:a=>({components:{Toggle:t,BoldIcon:n},setup:()=>({args:a}),template:'<Toggle aria-label="Bold" v-bind="args"><BoldIcon :size="16" /></Toggle>'})},o={render:()=>({components:{Toggle:t,ItalicIcon:r},setup(){return{italic:s(!1)}},template:`
      <div class="flex items-center gap-3">
        <Toggle aria-label="Italic" v-model:pressed="italic" variant="outline"><ItalicIcon :size="16" /></Toggle>
        <output class="text-sm">{{ italic ? "on" : "off" }}</output>
      </div>
    `})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Toggle,
      BoldIcon
    },
    setup: () => ({
      args
    }),
    template: '<Toggle aria-label="Bold" v-bind="args"><BoldIcon :size="16" /></Toggle>'
  })
}`,...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Toggle,
      ItalicIcon
    },
    setup() {
      const italic = ref(false);
      return {
        italic
      };
    },
    template: \`
      <div class="flex items-center gap-3">
        <Toggle aria-label="Italic" v-model:pressed="italic" variant="outline"><ItalicIcon :size="16" /></Toggle>
        <output class="text-sm">{{ italic ? "on" : "off" }}</output>
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};const m=["Default","Controlled"];export{o as Controlled,e as Default,m as __namedExportsOrder,g as default};
