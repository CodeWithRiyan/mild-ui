import{_ as s}from"./Progress-8L2-hU56.js";import"./vue.esm-bundler-BK_0-O8C.js";import"./cn-CTdd_bgG.js";import"./progress-BOFpszjt.js";const c={title:"Feedback/Progress",component:s,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Linear progress indicator with `role="progressbar"`. Without a `value`, or with `indeterminate`, it animates and announces itself as busy. For a ring, see `CircularProgress` (Feedback/CircularProgress).'}}},argTypes:{value:{control:{type:"range",min:0,max:100}},indeterminate:{control:"boolean"},size:{control:"select",options:["xs","sm","md","lg"]},colorScheme:{control:"select",options:["primary","success","warning","danger","info"]},striped:{control:"boolean"},animated:{control:"boolean"},showValue:{control:"boolean"},label:{control:"text"}},args:{value:40,label:"Upload"}},e={render:o=>({components:{Progress:s},setup:()=>({args:o}),template:'<div class="w-80"><Progress v-bind="args" /></div>'})},r={render:()=>({components:{Progress:s},template:`
      <div class="flex flex-col gap-4 w-80">
        <Progress :value="30" label="Small" size="sm" />
        <Progress :value="60" label="Success" color-scheme="success" show-value />
        <Progress :value="80" label="Striped" striped animated color-scheme="warning" size="lg" />
        <Progress indeterminate label="Working" />
      </div>
    `})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Progress
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-80"><Progress v-bind="args" /></div>'
  })
}`,...e.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Progress
    },
    template: \`
      <div class="flex flex-col gap-4 w-80">
        <Progress :value="30" label="Small" size="sm" />
        <Progress :value="60" label="Success" color-scheme="success" show-value />
        <Progress :value="80" label="Striped" striped animated color-scheme="warning" size="lg" />
        <Progress indeterminate label="Working" />
      </div>
    \`
  })
}`,...r.parameters?.docs?.source}}};const i=["Default","Variants"];export{e as Default,r as Variants,i as __namedExportsOrder,c as default};
