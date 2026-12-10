import{r as n}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as o}from"./Tag-DK6fWMqC.js";import"./cn-CTdd_bgG.js";import"./icons-Bvh_VKfW.js";const p={title:"Data Display/Tag",component:o,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A label that can be removed. With `closable` it renders a close button that emits `close`: a real button named after the label (`closeLabel` overrides the name). Static text is `Badge`."}}},argTypes:{variant:{control:"radio",options:["subtle","solid","outline"]},colorScheme:{control:"select",options:["gray","primary","success","warning","danger","info"]},size:{control:"radio",options:["sm","md","lg"]},pill:{control:"boolean"},closable:{control:"boolean"},disabled:{control:"boolean"},onClose:{action:"close"}}},a={render:e=>({components:{Tag:o},setup:()=>({args:e}),template:'<Tag v-bind="args">Design</Tag>'})},t={render:()=>({components:{Tag:o},setup(){const e=n(["Design","Engineering","Research"]);return{tags:e,remove:r=>e.value=e.value.filter(s=>s!==r)}},template:`
      <div class="flex flex-wrap gap-2">
        <Tag v-for="tag in tags" :key="tag" closable color-scheme="primary" @close="remove(tag)">{{ tag }}</Tag>
        <Tag variant="solid" pill>Static</Tag>
        <Tag closable disabled>Disabled</Tag>
      </div>
    `})};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Tag
    },
    setup: () => ({
      args
    }),
    template: '<Tag v-bind="args">Design</Tag>'
  })
}`,...a.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Tag
    },
    setup() {
      const tags = ref(["Design", "Engineering", "Research"]);
      const remove = (tag: string) => tags.value = tags.value.filter(t => t !== tag);
      return {
        tags,
        remove
      };
    },
    template: \`
      <div class="flex flex-wrap gap-2">
        <Tag v-for="tag in tags" :key="tag" closable color-scheme="primary" @close="remove(tag)">{{ tag }}</Tag>
        <Tag variant="solid" pill>Static</Tag>
        <Tag closable disabled>Disabled</Tag>
      </div>
    \`
  })
}`,...t.parameters?.docs?.source}}};const d=["Default","Removable"];export{a as Default,t as Removable,d as __namedExportsOrder,p as default};
