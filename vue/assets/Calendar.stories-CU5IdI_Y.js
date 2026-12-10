import{e as g,f as y,c as m,l as C,r as k}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as D,p as w,t as x,a as b}from"./CalendarView-DkiYGie4.js";import{u as V}from"./useControllable-BqdUCm5m.js";import{_ as S}from"./Text-CZYtXs8k.js";import"./intl-B-iz0GCI.js";import"./useMachine-DPqRpNaS.js";import"./useId-CGJzWRH8.js";import"./icons-Bvh_VKfW.js";import"./cn-CTdd_bgG.js";const s=g({__name:"Calendar",props:{modelValue:{default:void 0},defaultValue:{default:null},defaultMonth:{default:void 0},ui:{default:void 0},min:{default:void 0},max:{default:void 0},isDateDisabled:{type:Function,default:void 0},locale:{default:void 0},timeZone:{default:void 0}},emits:["update:modelValue","monthChange"],setup(e,{emit:p}){const a=e,i=p,u=V(()=>a.modelValue,a.defaultValue,n=>n!==null&&i("update:modelValue",n)),r=m(()=>w(u.value.value)),f=m(()=>x(a.min,a.max,a.isDateDisabled)),h=n=>u.set(b(n));return(n,c)=>(C(),y(D,{anchor:r.value,selection:{start:r.value,end:r.value},constraints:f.value,locale:e.locale,"time-zone":e.timeZone,"default-month":e.defaultMonth,ui:e.ui,onSelect:h,onMonthChange:c[0]||(c[0]=v=>i("monthChange",v))},null,8,["anchor","selection","constraints","locale","time-zone","default-month","ui"]))}});s.__docgenInfo={exportName:"default",displayName:"Calendar",description:"",tags:{},props:[{name:"timeZone",description:`IANA time zone whose date is "today" (marked in the calendar). Default: the runtime's, once
the page is running in the browser (UTC while server-rendering and hydrating).`,required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"locale",description:'Locale of the month and day names and of typed dates ("31/1/2025" in `"id-ID"`). Default:\nthe runtime\'s (set it when the page is server-rendered).',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"isDateDisabled",description:"Dates that cannot be picked (weekends, holidays, booked days), by ISO date.",required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:"undefined"}},{name:"max",description:"The last date that can be picked (ISO).",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"min",description:'The first date that can be picked (ISO, "2025-01-01").',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"modelValue",description:"`v-model`: the selected date (ISO), or `null` for none.",required:!1,type:{name:"union",elements:[{name:"string"},{name:"null"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"union",elements:[{name:"string"},{name:"null"}]},defaultValue:{func:!1,value:"null"}},{name:"defaultMonth",description:`The month shown when there is no value ("2025-01"). Default: today's.`,required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"ui",description:"Class names for the inner parts.",required:!1,type:{name:"CalendarUi"},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:modelValue",type:{names:["string"]},description:"`v-model`"},{name:"monthChange",type:{names:["string"]},description:'The month shown changed ("2025-02").'}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Calendar/Calendar.vue"]};const _={title:"Components/Calendar",component:s,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A month to pick a day from: a `role="grid"` named by the month, weeks from Monday, per the [WAI-ARIA APG date picker grid](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/). One day is the tab stop; arrows move by a day or a week, PageUp / PageDown by a month (Shift: a year), Home / End to the week\'s ends, Enter or Space picks. The value is an ISO date ("2025-01-15"), the same day in every time zone; `timeZone` only decides which day is today. Behaviour from `@mild-ui/primitives/calendar`; keyboard contract: `packages/test-cases/src/keyboard/calendar.keys.ts`.'}}},argTypes:{locale:{control:"select",options:["en-US","en-GB","id-ID","de-DE","ja-JP"]},min:{control:"text"},max:{control:"text"},"onUpdate:modelValue":{action:"update:modelValue"},onMonthChange:{action:"monthChange"}},args:{defaultValue:"2025-01-15",locale:"en-US"}},l={render:e=>({components:{Calendar:s},setup:()=>({args:e}),template:'<Calendar v-bind="args" />'})},I=e=>[0,6].includes(new Date(`${e}T00:00:00Z`).getUTCDay()),t={...l,args:{min:"2025-01-06",max:"2025-01-24",isDateDisabled:I}},o={render:()=>({components:{Calendar:s},template:`
      <div class="flex flex-wrap gap-8">
        <Calendar default-value="2025-01-15" locale="id-ID" />
        <Calendar default-value="2025-01-15" locale="de-DE" />
      </div>
    `})},d={render:()=>({components:{Calendar:s,Text:S},setup:()=>({value:k("2025-03-10")}),template:`
      <div class="flex flex-col gap-3">
        <Calendar v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Picked: {{ value ?? "nothing" }}</Text>
      </div>
    `})};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Calendar
    },
    setup: () => ({
      args
    }),
    template: '<Calendar v-bind="args" />'
  })
}`,...l.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  ...Default,
  args: {
    min: "2025-01-06",
    max: "2025-01-24",
    isDateDisabled: weekend
  }
}`,...t.parameters?.docs?.source},description:{story:"Only weekdays between the 6th and the 24th can be picked.",...t.parameters?.docs?.description}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Calendar
    },
    template: \`
      <div class="flex flex-wrap gap-8">
        <Calendar default-value="2025-01-15" locale="id-ID" />
        <Calendar default-value="2025-01-15" locale="de-DE" />
      </div>
    \`
  })
}`,...o.parameters?.docs?.source},description:{story:"Month and day names, and the week, come from the locale.",...o.parameters?.docs?.description}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Calendar,
      Text
    },
    setup: () => ({
      value: ref<string | null>("2025-03-10")
    }),
    template: \`
      <div class="flex flex-col gap-3">
        <Calendar v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Picked: {{ value ?? "nothing" }}</Text>
      </div>
    \`
  })
}`,...d.parameters?.docs?.source}}};const Z=["Default","Constraints","Locales","Controlled"];export{t as Constraints,d as Controlled,l as Default,o as Locales,Z as __namedExportsOrder,_ as default};
