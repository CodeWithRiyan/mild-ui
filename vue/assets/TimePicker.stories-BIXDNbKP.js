import{r as i}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as s}from"./TimePicker-BHUeifBE.js";import{_ as m}from"./Text-CZYtXs8k.js";import"./useMachine-DPqRpNaS.js";import"./useControllable-BqdUCm5m.js";import"./PopoverContent-01JtbSUJ.js";import"./useId-CGJzWRH8.js";import"./only-child-mMKlfJUD.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./Portal-MYT4I7J-.js";import"./icons-Bvh_VKfW.js";import"./listbox-CogJfYBr.js";import"./cn-CTdd_bgG.js";const A={title:"Components/TimePicker",component:s,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A time: an hour and a minute, each a [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/), and a button that opens the hours and the minutes as two [listboxes](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) (an hour, then a minute; Enter or a click picks). By default the time runs from 00:00 to 12:00 (`min`, `max`): at 12 the minute is 00 and cannot change, so 12:59 cannot be picked; `max="23:59"` allows the whole day. ArrowUp / ArrowDown change the focused segment, ArrowLeft / ArrowRight move between them, typing "9" or "1" "1" sets the hour and moves on, Backspace empties it. The value is "HH:mm" once both are set, else `null`. Behaviour from `@mild-ui/primitives/time-field` and `@mild-ui/primitives/listbox`; keyboard contract: `packages/test-cases/src/keyboard/time-picker.keys.ts`.'}}},argTypes:{minuteStep:{control:"select",options:[1,5,15,30]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},readOnly:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{label:"Alarm",defaultValue:"07:30"}},e={render:l=>({components:{TimePicker:s},setup:()=>({args:l}),template:'<TimePicker v-bind="args" />'})},a={args:{label:"Alarm",defaultValue:"07:30",defaultOpen:!0},render:l=>({components:{TimePicker:s},setup:()=>({args:l}),template:'<div class="h-80"><TimePicker v-bind="args" /></div>'})},t={...e,args:{label:"Departure",defaultValue:"18:30",max:"23:59"}},r={...e,args:{label:"Meeting",defaultValue:"10:00",minuteStep:15}},o={render:()=>({components:{TimePicker:s},template:`
      <div class="flex flex-col items-start gap-3">
        <TimePicker label="Empty" />
        <TimePicker label="Small" size="sm" default-value="09:05" />
        <TimePicker label="Large" size="lg" default-value="11:45" />
        <TimePicker label="Past 12:00" default-value="18:30" />
        <TimePicker label="Disabled" disabled default-value="12:00" />
      </div>
    `})},n={render:()=>({components:{Text:m,TimePicker:s},setup:()=>({value:i("08:15")}),template:`
      <div class="flex flex-col gap-2">
        <TimePicker label="Opens at" v-model="value" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    `})};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      TimePicker
    },
    setup: () => ({
      args
    }),
    template: '<TimePicker v-bind="args" />'
  })
}`,...e.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Alarm",
    defaultValue: "07:30",
    defaultOpen: true
  },
  render: args => ({
    components: {
      TimePicker
    },
    setup: () => ({
      args
    }),
    template: '<div class="h-80"><TimePicker v-bind="args" /></div>'
  })
}`,...a.parameters?.docs?.source},description:{story:"The list of hours and minutes, open on the value.",...a.parameters?.docs?.description}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  ...Default,
  args: {
    label: "Departure",
    defaultValue: "18:30",
    max: "23:59"
  }
}`,...t.parameters?.docs?.source},description:{story:'`max="23:59"`: the hours go to 23.',...t.parameters?.docs?.description}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  ...Default,
  args: {
    label: "Meeting",
    defaultValue: "10:00",
    minuteStep: 15
  }
}`,...r.parameters?.docs?.source},description:{story:"ArrowUp / ArrowDown move the minutes by a quarter of an hour.",...r.parameters?.docs?.description}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      TimePicker
    },
    template: \`
      <div class="flex flex-col items-start gap-3">
        <TimePicker label="Empty" />
        <TimePicker label="Small" size="sm" default-value="09:05" />
        <TimePicker label="Large" size="lg" default-value="11:45" />
        <TimePicker label="Past 12:00" default-value="18:30" />
        <TimePicker label="Disabled" disabled default-value="12:00" />
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Text,
      TimePicker
    },
    setup: () => ({
      value: ref<string | null>("08:15")
    }),
    template: \`
      <div class="flex flex-col gap-2">
        <TimePicker label="Opens at" v-model="value" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    \`
  })
}`,...n.parameters?.docs?.source}}};const y=["Default","Open","WholeDay","Steps","States","Controlled"];export{n as Controlled,e as Default,a as Open,o as States,r as Steps,t as WholeDay,y as __namedExportsOrder,A as default};
