import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{r as d}from"./index-B0WjJBI_.js";import{D as a}from"./DatePicker-DSHE_krp.js";import{L as c}from"./Label-mrk_WNRp.js";import{T as p}from"./Text-Dop0KOme.js";import"./_commonjsHelpers-CqkleIqs.js";import"./CalendarView-DeO7SFFP.js";import"./intl-B-iz0GCI.js";import"./useMachine-DsNGu_6_.js";import"./useHydrated-DaRSbBeD.js";import"./refs-BWezXKfH.js";import"./icons-4NOrAozn.js";import"./cn-BaF2GUMg.js";import"./useControllableState-BKU_X5TW.js";import"./useDateField-BxKUkcVJ.js";import"./Popover-ry135fBD.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./slot-CA3dceFH.js";import"./Portal-DJ7UaJPr.js";import"./index-f7nPcW61.js";import"./index-CECqJXO1.js";const A={title:"Components/DatePicker",component:a,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A text field for a date, typed in the locale\'s order ("1/31/2025" in en-US, "31/1/2025" in id-ID, any separators, or ISO), and a button that opens a Calendar in a dialog, per the [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/): focus moves to the selected day, Tab stays inside, Escape closes, and picking a day closes it and returns focus to the button. The value is an ISO date or `null`. Behaviour from `@mild-ui/primitives/calendar` and `@mild-ui/primitives/popover`; keyboard contract: `packages/test-cases/src/keyboard/date-picker.keys.ts`.'}}},argTypes:{locale:{control:"select",options:["en-US","en-GB","id-ID","de-DE","ja-JP"]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},readOnly:{control:"boolean"},invalid:{control:"boolean"},onValueChange:{action:"valueChange"}},args:{"aria-label":"Due date",defaultValue:"2025-01-15",locale:"en-US"}},s={render:r=>e.jsx("div",{className:"w-56",children:e.jsx(a,{...r})})},l={args:{defaultOpen:!0,min:"2025-01-06"},render:r=>e.jsx("div",{className:"w-56 h-96",children:e.jsx(a,{...r})})},o={render:()=>e.jsxs("div",{className:"flex flex-col gap-3 w-56",children:[e.jsx(a,{"aria-label":"Tanggal (id-ID)",locale:"id-ID"}),e.jsx(a,{"aria-label":"Datum (de-DE)",locale:"de-DE",defaultValue:"2025-01-31"}),e.jsx(a,{"aria-label":"Date (en-GB)",locale:"en-GB",defaultValue:"2025-01-31"})]})},t={render:()=>e.jsxs("div",{className:"flex flex-col gap-3 w-56",children:[e.jsx(a,{"aria-label":"Small",size:"sm",locale:"en-US",defaultValue:"2025-01-15"}),e.jsx(a,{"aria-label":"Large",size:"lg",locale:"en-US",defaultValue:"2025-01-15"}),e.jsx(a,{"aria-label":"Invalid",invalid:!0,locale:"en-US",defaultValue:"2025-01-15"}),e.jsx(a,{"aria-label":"Disabled",disabled:!0,locale:"en-US",defaultValue:"2025-01-15"}),e.jsx(a,{"aria-label":"Read-only",readOnly:!0,locale:"en-US",defaultValue:"2025-01-15"})]})};function m(){const[r,n]=d.useState("2025-03-10");return e.jsxs("div",{className:"flex flex-col gap-2 w-56",children:[e.jsx(c,{htmlFor:"departure",children:"Departure"}),e.jsx(a,{id:"departure",value:r,onValueChange:n,locale:"en-US"}),e.jsxs(p,{as:"p",fontSize:"sm",color:"muted",children:["Value: ",r??"null"]})]})}const i={render:()=>e.jsx(m,{})};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: args => <div className="w-56">
      <DatePicker {...args} />
    </div>
} satisfies Story`,...s.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true,
    min: "2025-01-06"
  },
  render: args => <div className="w-56 h-96">
      <DatePicker {...args} />
    </div>
} satisfies Story`,...l.parameters?.docs?.source},description:{story:"The calendar open on the value's month, focus on its day.",...l.parameters?.docs?.description}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-3 w-56">
      <DatePicker aria-label="Tanggal (id-ID)" locale="id-ID" />
      <DatePicker aria-label="Datum (de-DE)" locale="de-DE" defaultValue="2025-01-31" />
      <DatePicker aria-label="Date (en-GB)" locale="en-GB" defaultValue="2025-01-31" />
    </div>
} satisfies Story`,...o.parameters?.docs?.source},description:{story:"The placeholder and the typed order follow the locale.",...o.parameters?.docs?.description}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-3 w-56">
      <DatePicker aria-label="Small" size="sm" locale="en-US" defaultValue="2025-01-15" />
      <DatePicker aria-label="Large" size="lg" locale="en-US" defaultValue="2025-01-15" />
      <DatePicker aria-label="Invalid" invalid locale="en-US" defaultValue="2025-01-15" />
      <DatePicker aria-label="Disabled" disabled locale="en-US" defaultValue="2025-01-15" />
      <DatePicker aria-label="Read-only" readOnly locale="en-US" defaultValue="2025-01-15" />
    </div>
} satisfies Story`,...t.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => <ControlledDemo />
} satisfies Story`,...i.parameters?.docs?.source}}};const z=["Default","Open","Locales","States","Controlled"];export{i as Controlled,s as Default,o as Locales,l as Open,t as States,z as __namedExportsOrder,A as default};
