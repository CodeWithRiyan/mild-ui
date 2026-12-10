import{r as s}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as a}from"./Slider-BY80j88e.js";import{_ as n}from"./Text-CZYtXs8k.js";import{_ as i}from"./Label-CVINcnZ7.js";import"./SliderFrame-DC8Q9l1O.js";import"./useMachine-DPqRpNaS.js";import"./useControllable-BqdUCm5m.js";import"./cn-CTdd_bgG.js";const f={title:"Components/Slider",component:a,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A value between `min` and `max`, in `step`s (`v-model`): `role="slider"` with `aria-valuenow` and `aria-valuetext`. Arrow keys move one step, PageUp / PageDown ten, Home / End go to the ends; the track can be pressed and dragged. Per the [WAI-ARIA APG slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/); behaviour from `@mild-ui/primitives/slider`; keyboard contract: `packages/test-cases/src/keyboard/slider.keys.ts`.'}}},argTypes:{min:{control:"number"},max:{control:"number"},step:{control:"number"},orientation:{control:"radio",options:["horizontal","vertical"]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},showValue:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{defaultValue:40,min:0,max:100,step:1}},r={render:o=>({components:{Slider:a},setup:()=>({args:o}),template:'<div class="w-72"><Slider v-bind="args" aria-label="Volume" /></div>'})},e={name:"Value text",render:()=>({components:{Label:i,Slider:a,Text:n},setup:()=>({value:s(21),text:o=>`${o} °C`}),template:`
      <div class="flex flex-col gap-2 w-72">
        <Label id="temperature-label">Temperature</Label>
        <Slider v-model="value" aria-labelledby="temperature-label" :min="10" :max="30" :step="0.5" :get-value-text="text" show-value />
        <Text as="p" font-size="sm" color="muted">Screen readers hear "{{ value }} °C".</Text>
      </div>
    `})},l={render:()=>({components:{Slider:a},template:`
      <div class="flex flex-col gap-6 w-72">
        <Slider aria-label="Small" size="sm" :default-value="20" />
        <Slider aria-label="Medium" size="md" :default-value="50" />
        <Slider aria-label="Large" size="lg" :default-value="80" />
        <Slider aria-label="Disabled" disabled :default-value="60" />
      </div>
    `})},t={render:()=>({components:{Slider:a},template:'<Slider aria-label="Level" orientation="vertical" :default-value="70" />'})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Slider
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-72"><Slider v-bind="args" aria-label="Volume" /></div>'
  })
}`,...r.parameters?.docs?.source}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  name: "Value text",
  render: () => ({
    components: {
      Label,
      Slider,
      Text
    },
    setup: () => ({
      value: ref(21),
      text: (next: number) => \`\${next} °C\`
    }),
    template: \`
      <div class="flex flex-col gap-2 w-72">
        <Label id="temperature-label">Temperature</Label>
        <Slider v-model="value" aria-labelledby="temperature-label" :min="10" :max="30" :step="0.5" :get-value-text="text" show-value />
        <Text as="p" font-size="sm" color="muted">Screen readers hear "{{ value }} °C".</Text>
      </div>
    \`
  })
}`,...e.parameters?.docs?.source},description:{story:"A value text for screen readers, shown next to the track.",...e.parameters?.docs?.description}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Slider
    },
    template: \`
      <div class="flex flex-col gap-6 w-72">
        <Slider aria-label="Small" size="sm" :default-value="20" />
        <Slider aria-label="Medium" size="md" :default-value="50" />
        <Slider aria-label="Large" size="lg" :default-value="80" />
        <Slider aria-label="Disabled" disabled :default-value="60" />
      </div>
    \`
  })
}`,...l.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Slider
    },
    template: '<Slider aria-label="Level" orientation="vertical" :default-value="70" />'
  })
}`,...t.parameters?.docs?.source}}};const S=["Default","ValueText","Sizes","Vertical"];export{r as Default,l as Sizes,e as ValueText,t as Vertical,S as __namedExportsOrder,f as default};
