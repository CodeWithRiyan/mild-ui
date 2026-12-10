import{S as a}from"./search-BBWwYAuv.js";import{_ as e}from"./IconButton-CUW6O0qX.js";import{U as r}from"./underline-CBHQ9bt-.js";import{I as s,B as l}from"./italic-BYfU7sTe.js";import{_ as i}from"./ButtonGroup-BM9saHTJ.js";import"./createLucideIcon-CCII1jqt.js";import"./vue.esm-bundler-BK_0-O8C.js";import"./cn-CTdd_bgG.js";import"./Button-BW5VhfxQ.js";const g={title:"Components/IconButton",component:e,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A square button that shows one glyph (the default slot). `label` is its accessible name (there is no visible text), applied as `aria-label`; the glyph itself is hidden from assistive technology. `CloseButton` (Components/CloseButton) is a ghost IconButton with an X."}}},argTypes:{label:{control:"text"},variant:{control:"select",options:["primary","secondary","outline","ghost","link","destructive"]},size:{control:"select",options:["xs","sm","md","lg","xl"]},round:{control:"boolean"},disabled:{control:"boolean"},loading:{control:"boolean"},onClick:{action:"click"}},args:{label:"Search"}},n={render:c=>({components:{IconButton:e,SearchIcon:a},setup:()=>({args:c}),template:'<IconButton v-bind="args"><SearchIcon :size="16" /></IconButton>'})},o={render:()=>({components:{IconButton:e,SearchIcon:a},template:`
      <div class="flex items-center gap-3">
        <IconButton label="Search"><SearchIcon :size="16" /></IconButton>
        <IconButton label="Search" variant="outline"><SearchIcon :size="16" /></IconButton>
        <IconButton label="Search" variant="ghost" round><SearchIcon :size="16" /></IconButton>
        <IconButton label="Search" size="sm"><SearchIcon :size="14" /></IconButton>
        <IconButton label="Search" size="lg" loading><SearchIcon :size="20" /></IconButton>
      </div>
    `})},t={render:()=>({components:{ButtonGroup:i,IconButton:e,BoldIcon:l,ItalicIcon:s,UnderlineIcon:r},template:`
      <ButtonGroup attached variant="outline" size="sm" aria-label="Formatting">
        <IconButton label="Bold"><BoldIcon :size="14" /></IconButton>
        <IconButton label="Italic"><ItalicIcon :size="14" /></IconButton>
        <IconButton label="Underline"><UnderlineIcon :size="14" /></IconButton>
      </ButtonGroup>
    `})};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      IconButton,
      SearchIcon
    },
    setup: () => ({
      args
    }),
    template: '<IconButton v-bind="args"><SearchIcon :size="16" /></IconButton>'
  })
}`,...n.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      IconButton,
      SearchIcon
    },
    template: \`
      <div class="flex items-center gap-3">
        <IconButton label="Search"><SearchIcon :size="16" /></IconButton>
        <IconButton label="Search" variant="outline"><SearchIcon :size="16" /></IconButton>
        <IconButton label="Search" variant="ghost" round><SearchIcon :size="16" /></IconButton>
        <IconButton label="Search" size="sm"><SearchIcon :size="14" /></IconButton>
        <IconButton label="Search" size="lg" loading><SearchIcon :size="20" /></IconButton>
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      ButtonGroup,
      IconButton,
      BoldIcon,
      ItalicIcon,
      UnderlineIcon
    },
    template: \`
      <ButtonGroup attached variant="outline" size="sm" aria-label="Formatting">
        <IconButton label="Bold"><BoldIcon :size="14" /></IconButton>
        <IconButton label="Italic"><ItalicIcon :size="14" /></IconButton>
        <IconButton label="Underline"><UnderlineIcon :size="14" /></IconButton>
      </ButtonGroup>
    \`
  })
}`,...t.parameters?.docs?.source}}};const z=["Default","Variants","InAButtonGroup"];export{n as Default,t as InAButtonGroup,o as Variants,z as __namedExportsOrder,g as default};
