import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{r as c}from"./index-B0WjJBI_.js";import{T as a}from"./TimePicker-BIF8DKDH.js";import{T as p}from"./Text-Dop0KOme.js";import"./_commonjsHelpers-CqkleIqs.js";import"./listbox-CogJfYBr.js";import"./useMachine-DsNGu_6_.js";import"./useHydrated-DaRSbBeD.js";import"./useControllableState-BKU_X5TW.js";import"./refs-BWezXKfH.js";import"./icons-4NOrAozn.js";import"./cn-BaF2GUMg.js";import"./Popover-ry135fBD.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./slot-CA3dceFH.js";import"./Portal-DJ7UaJPr.js";import"./index-f7nPcW61.js";import"./index-CECqJXO1.js";const z={title:"Components/TimePicker",component:a,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A time: an hour and a minute, each a [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/), and a button that opens the hours and the minutes as two [listboxes](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) (an hour, then a minute; Enter or a click picks). By default the time runs from 00:00 to 12:00 (`min`, `max`): at 12 the minute is 00 and cannot change, so 12:59 cannot be picked; `max="23:59"` allows the whole day. ArrowUp / ArrowDown change the focused segment, ArrowLeft / ArrowRight move between them, typing "9" or "1" "1" sets the hour and moves on, Backspace empties it. The value is "HH:mm" once both are set, else `null`. Behaviour from `@mild-ui/primitives/time-field` and `@mild-ui/primitives/listbox`; keyboard contract: `packages/test-cases/src/keyboard/time-picker.keys.ts`.'}}},argTypes:{minuteStep:{control:"select",options:[1,5,15,30]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},readOnly:{control:"boolean"},invalid:{control:"boolean"},onValueChange:{action:"valueChange"}},args:{label:"Alarm",defaultValue:"07:30"}},l={},t={args:{label:"Alarm",defaultValue:"07:30",defaultOpen:!0},render:o=>e.jsx("div",{className:"h-80",children:e.jsx(a,{...o})})},r={args:{label:"Departure",defaultValue:"18:30",max:"23:59"}},s={args:{label:"Meeting",defaultValue:"10:00",minuteStep:15}},n={render:()=>e.jsxs("div",{className:"flex flex-col items-start gap-3",children:[e.jsx(a,{label:"Empty"}),e.jsx(a,{label:"Small",size:"sm",defaultValue:"09:05"}),e.jsx(a,{label:"Large",size:"lg",defaultValue:"11:45"}),e.jsx(a,{label:"Past 12:00",defaultValue:"18:30"}),e.jsx(a,{label:"Disabled",disabled:!0,defaultValue:"12:00"})]})};function d(){const[o,m]=c.useState("08:15");return e.jsxs("div",{className:"flex flex-col gap-2",children:[e.jsx(a,{label:"Opens at",value:o,onValueChange:m}),e.jsxs(p,{as:"p",fontSize:"sm",color:"muted",children:["Value: ",o??"null"]})]})}const i={render:()=>e.jsx(d,{})};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:"{} satisfies Story",...l.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Alarm",
    defaultValue: "07:30",
    defaultOpen: true
  },
  render: args => <div className="h-80">
      <TimePicker {...args} />
    </div>
} satisfies Story`,...t.parameters?.docs?.source},description:{story:"The list of hours and minutes, open on the value.",...t.parameters?.docs?.description}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Departure",
    defaultValue: "18:30",
    max: "23:59"
  }
} satisfies Story`,...r.parameters?.docs?.source},description:{story:'`max="23:59"`: the hours go to 23.',...r.parameters?.docs?.description}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Meeting",
    defaultValue: "10:00",
    minuteStep: 15
  }
} satisfies Story`,...s.parameters?.docs?.source},description:{story:"ArrowUp / ArrowDown move the minutes by a quarter of an hour.",...s.parameters?.docs?.description}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col items-start gap-3">
      <TimePicker label="Empty" />
      <TimePicker label="Small" size="sm" defaultValue="09:05" />
      <TimePicker label="Large" size="lg" defaultValue="11:45" />
      <TimePicker label="Past 12:00" defaultValue="18:30" />
      <TimePicker label="Disabled" disabled defaultValue="12:00" />
    </div>
} satisfies Story`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <ControlledDemo />
} satisfies Story`,...i.parameters?.docs?.source}}};const E=["Default","Open","WholeDay","Steps","States","Controlled"];export{i as Controlled,l as Default,t as Open,n as States,s as Steps,r as WholeDay,E as __namedExportsOrder,z as default};
