import{r as s}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as i}from"./Text-CZYtXs8k.js";import{_ as c}from"./Label-CVINcnZ7.js";import{_ as e}from"./DatePicker-siLFhPZH.js";import"./cn-CTdd_bgG.js";import"./CalendarView-DkiYGie4.js";import"./intl-B-iz0GCI.js";import"./useMachine-DPqRpNaS.js";import"./useId-CGJzWRH8.js";import"./icons-Bvh_VKfW.js";import"./useControllable-BqdUCm5m.js";import"./PopoverContent-01JtbSUJ.js";import"./only-child-mMKlfJUD.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./Portal-MYT4I7J-.js";const w={title:"Components/DatePicker",component:e,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A text field for a date, typed in the locale\'s order ("1/31/2025" in en-US, "31/1/2025" in id-ID, any separators, or ISO), and a button that opens a Calendar in a dialog, per the [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/): focus moves to the selected day, Tab stays inside, Escape closes, and picking a day closes it and returns focus to the button. The value is an ISO date or `null`. Behaviour from `@mild-ui/primitives/calendar` and `@mild-ui/primitives/popover`; keyboard contract: `packages/test-cases/src/keyboard/date-picker.keys.ts`.'}}},argTypes:{locale:{control:"select",options:["en-US","en-GB","id-ID","de-DE","ja-JP"]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},readOnly:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{defaultValue:"2025-01-15",locale:"en-US"}},r={render:n=>({components:{DatePicker:e},setup:()=>({args:n}),template:'<div class="w-56"><DatePicker v-bind="args" aria-label="Due date" /></div>'})},a={args:{defaultOpen:!0,min:"2025-01-06"},render:n=>({components:{DatePicker:e},setup:()=>({args:n}),template:'<div class="w-56 h-96"><DatePicker v-bind="args" aria-label="Due date" /></div>'})},l={render:()=>({components:{DatePicker:e},template:`
      <div class="flex flex-col gap-3 w-56">
        <DatePicker aria-label="Tanggal (id-ID)" locale="id-ID" />
        <DatePicker aria-label="Datum (de-DE)" locale="de-DE" default-value="2025-01-31" />
        <DatePicker aria-label="Date (en-GB)" locale="en-GB" default-value="2025-01-31" />
      </div>
    `})},t={render:()=>({components:{DatePicker:e},template:`
      <div class="flex flex-col gap-3 w-56">
        <DatePicker aria-label="Small" size="sm" locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Large" size="lg" locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Invalid" invalid locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Disabled" disabled locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Read-only" read-only locale="en-US" default-value="2025-01-15" />
      </div>
    `})},o={render:()=>({components:{DatePicker:e,Label:c,Text:i},setup:()=>({value:s("2025-03-10")}),template:`
      <div class="flex flex-col gap-2 w-56">
        <Label for="departure">Departure</Label>
        <DatePicker id="departure" v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    `})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      DatePicker
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-56"><DatePicker v-bind="args" aria-label="Due date" /></div>'
  })
}`,...r.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true,
    min: "2025-01-06"
  },
  render: args => ({
    components: {
      DatePicker
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-56 h-96"><DatePicker v-bind="args" aria-label="Due date" /></div>'
  })
}`,...a.parameters?.docs?.source},description:{story:"The calendar open on the value's month, focus on its day.",...a.parameters?.docs?.description}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DatePicker
    },
    template: \`
      <div class="flex flex-col gap-3 w-56">
        <DatePicker aria-label="Tanggal (id-ID)" locale="id-ID" />
        <DatePicker aria-label="Datum (de-DE)" locale="de-DE" default-value="2025-01-31" />
        <DatePicker aria-label="Date (en-GB)" locale="en-GB" default-value="2025-01-31" />
      </div>
    \`
  })
}`,...l.parameters?.docs?.source},description:{story:"The placeholder and the typed order follow the locale.",...l.parameters?.docs?.description}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DatePicker
    },
    template: \`
      <div class="flex flex-col gap-3 w-56">
        <DatePicker aria-label="Small" size="sm" locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Large" size="lg" locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Invalid" invalid locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Disabled" disabled locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Read-only" read-only locale="en-US" default-value="2025-01-15" />
      </div>
    \`
  })
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DatePicker,
      Label,
      Text
    },
    setup: () => ({
      value: ref<string | null>("2025-03-10")
    }),
    template: \`
      <div class="flex flex-col gap-2 w-56">
        <Label for="departure">Departure</Label>
        <DatePicker id="departure" v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};const I=["Default","Open","Locales","States","Controlled"];export{o as Controlled,r as Default,l as Locales,a as Open,t as States,I as __namedExportsOrder,w as default};
