import{e as w,o as N,r as k,w as U,y,D as z,v as p,E as I,H as J,z as C,c as T,L as q,l as S}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as O}from"./Text-CZYtXs8k.js";import{z as Z,a as B,p as L,b as Y,r as $,e as E}from"./CalendarView-DkiYGie4.js";import{_ as K,f as M,p as F}from"./TimePicker-BHUeifBE.js";import{u as H}from"./useControllable-BqdUCm5m.js";import{u as G}from"./useId-CGJzWRH8.js";import{_ as W}from"./DatePicker-siLFhPZH.js";import"./cn-CTdd_bgG.js";import"./intl-B-iz0GCI.js";import"./useMachine-DPqRpNaS.js";import"./icons-Bvh_VKfW.js";import"./PopoverContent-01JtbSUJ.js";import"./only-child-mMKlfJUD.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./Portal-MYT4I7J-.js";import"./listbox-CogJfYBr.js";const j=["aria-label","data-invalid","data-disabled"],Q=["name","value"],o=w({__name:"DateTimePicker",props:{modelValue:{default:void 0},defaultValue:{default:null},timeZone:{default:void 0},label:{default:"Date and time"},dateLabel:{default:"Date"},timeLabel:{default:"Time"},minTime:{default:void 0},maxTime:{default:void 0},minuteStep:{default:1},disabled:{type:Boolean,default:!1},readOnly:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},size:{default:"md"},name:{default:void 0},ui:{default:void 0},min:{default:void 0},max:{default:void 0},isDateDisabled:{type:Function,default:void 0},locale:{default:void 0}},emits:["update:modelValue"],setup(e,{emit:x}){const v=e,P=x,D=H(()=>v.modelValue,v.defaultValue,a=>P("update:modelValue",a)),b=k(!1);N(()=>{b.value=!0});const l=T(()=>v.timeZone??(b.value?$():"UTC")),i=T(()=>{const a=D.value.value;return a&&!Number.isNaN(a.getTime())?a.getTime():null}),h=`${G()}-zone`;function u(a,n){if(a===null)return{date:null,time:null};const t=Z(a,n);return{date:B(t.date),time:M(t.time)}}const s=k(u(i.value,l.value));let d=i.value;U([i,l],([a,n],[,t])=>{(a!==d||n!==t)&&(s.value=u(a,n)),d=a});function g(a){const n=L(a.date),t=n?Y(n,F(a.time)??{hour:0,minute:0},l.value):null;s.value=t!==null&&a.time!==null?u(t,l.value):a,d=t,t!==i.value&&(D.set(t===null?null:new Date(t)),q(()=>{i.value!==d&&(s.value=u(i.value,l.value),d=i.value)}))}const V=T(()=>`${l.value} (${E(l.value,i.value??Date.now())})`);return(a,n)=>(S(),y("div",{role:"group","aria-label":e.label,"aria-describedby":h,class:p(["mild-date-time-picker",`mild-date-time-picker--${e.size}`]),"data-invalid":e.invalid?"":void 0,"data-disabled":e.disabled?"":void 0},[z(W,{"aria-label":e.dateLabel,"model-value":s.value.date,min:e.min,max:e.max,"is-date-disabled":e.isDateDisabled,locale:e.locale,"time-zone":l.value,disabled:e.disabled,"read-only":e.readOnly,invalid:e.invalid,size:e.size,ui:{root:["mild-date-time-picker__date",e.ui?.date].filter(Boolean).join(" ")},"onUpdate:modelValue":n[0]||(n[0]=t=>g({...s.value,date:t}))},null,8,["aria-label","model-value","min","max","is-date-disabled","locale","time-zone","disabled","read-only","invalid","size","ui"]),z(K,{label:e.timeLabel,min:e.minTime,max:e.maxTime,"model-value":s.value.time,"minute-step":e.minuteStep,disabled:e.disabled,"read-only":e.readOnly,invalid:e.invalid,size:e.size,class:p(["mild-date-time-picker__time",e.ui?.time]),"onUpdate:modelValue":n[1]||(n[1]=t=>g({...s.value,time:t}))},null,8,["label","min","max","model-value","minute-step","disabled","read-only","invalid","size","class"]),I("span",{id:h,class:p(["mild-date-time-picker__zone",e.ui?.zone])},J(V.value),3),e.name!==void 0?(S(),y("input",{key:0,type:"hidden",name:e.name,value:i.value===null?"":new Date(i.value).toISOString()},null,8,Q)):C("",!0)],10,j))}});o.__docgenInfo={exportName:"default",displayName:"DateTimePicker",description:"",tags:{},props:[{name:"modelValue",description:"`v-model`: the instant, or `null` while there is no date.",required:!1,type:{name:"union",elements:[{name:"Date"},{name:"null"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"union",elements:[{name:"Date"},{name:"null"}]},defaultValue:{func:!1,value:"null"}},{name:"timeZone",description:`IANA time zone the date and time are read and shown in ("Asia/Jakarta"); it is shown next
to the fields. Default: the runtime's, once the page is running in the browser (UTC while
server-rendering and hydrating): set it when the page is server-rendered.`,required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"label",description:'The group\'s name. Default `"Date and time"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Date and time"'}},{name:"dateLabel",description:'Name of the date field. Default `"Date"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Date"'}},{name:"timeLabel",description:'Name of the time group. Default `"Time"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Time"'}},{name:"minTime",description:'The earliest time of day ("HH:mm"). Default `"00:00"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"maxTime",description:'The latest time of day ("HH:mm"). Default `"12:00"`, like the TimePicker\'s `max`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"minuteStep",description:"Minutes moved by ArrowUp / ArrowDown in the minute. Default `1`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"1"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"readOnly",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"invalid",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"size",description:'Default `"md"`.',required:!1,type:{name:"DateTimeSize"},defaultValue:{func:!1,value:'"md"'}},{name:"name",description:'Submits the instant (ISO 8601, UTC: "2025-01-15T02:30:00.000Z") through a hidden input.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"ui",description:"Class names for the inner parts.",required:!1,type:{name:`{
    date?: string;
    time?: string;
    zone?: string;
}`},defaultValue:{func:!1,value:"undefined"}},{name:"locale",defaultValue:{func:!1,value:"undefined"}},{name:"min",defaultValue:{func:!1,value:"undefined"}},{name:"max",defaultValue:{func:!1,value:"undefined"}},{name:"isDateDisabled",defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:modelValue",type:{names:["union"],elements:[{name:"Date"},{name:"null"}]},description:"`v-model`"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/DateTimePicker/DateTimePicker.vue"]};const ve={title:"Components/DateTimePicker",component:o,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A date and a time on the clock of a time zone, shown next to them ("Asia/Jakarta (GMT+7)"). The value is an instant (`Date`): the same value shows 09:30 in Jakarta and 21:30 the day before in New York. Daylight-saving gaps move a time forward (02:30 on the night New York springs ahead is 03:30). The time runs from `minTime` to `maxTime`, by default 00:00 to 12:00 like the TimePicker (`maxTime="23:59"` for the whole day). Conversions from `@mild-ui/primitives/calendar`; keyboard contract: `packages/test-cases/src/keyboard/date-time-picker.keys.ts`.'}}},argTypes:{timeZone:{control:"select",options:["UTC","Asia/Jakarta","Asia/Makassar","Asia/Jayapura","America/New_York","Pacific/Kiritimati","Pacific/Pago_Pago","America/St_Johns","Asia/Kathmandu"]},locale:{control:"select",options:["en-US","en-GB","id-ID","de-DE","ja-JP"]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},readOnly:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{defaultValue:new Date("2025-01-15T02:30:00.000Z"),timeZone:"Asia/Jakarta",locale:"en-US"}},c={render:e=>({components:{DateTimePicker:o},setup:()=>({args:e}),template:'<DateTimePicker v-bind="args" />'})},A=new Date("2025-01-15T02:30:00.000Z"),m={render:()=>({components:{DateTimePicker:o},setup:()=>({instant:A,zones:["Asia/Jakarta","Asia/Makassar","Asia/Jayapura","America/New_York","Pacific/Kiritimati","America/St_Johns","Asia/Kathmandu"]}),template:`
      <div class="flex flex-col items-start gap-3">
        <DateTimePicker
          v-for="zone in zones"
          :key="zone"
          :label="'Date and time in ' + zone"
          :default-value="instant"
          :time-zone="zone"
          locale="en-US"
          max-time="23:59"
        />
      </div>
    `})},f={render:()=>({components:{DateTimePicker:o},setup:()=>({instant:A}),template:`
      <div class="flex flex-col items-start gap-3">
        <DateTimePicker label="Empty" time-zone="Asia/Jakarta" locale="en-US" />
        <DateTimePicker label="Small" size="sm" :default-value="instant" time-zone="UTC" locale="en-GB" />
        <DateTimePicker label="Invalid" invalid time-zone="Asia/Jakarta" locale="en-US" />
        <DateTimePicker label="Disabled" disabled :default-value="instant" time-zone="Asia/Jakarta" locale="en-US" />
      </div>
    `})},r={render:()=>({components:{DateTimePicker:o,Text:O},setup:()=>({value:k(new Date("2025-03-09T06:30:00.000Z"))}),template:`
      <div class="flex flex-col items-start gap-2">
        <DateTimePicker label="Flight departs" v-model="value" time-zone="America/New_York" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Instant: {{ value ? value.toISOString() : "null" }}</Text>
      </div>
    `})};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      DateTimePicker
    },
    setup: () => ({
      args
    }),
    template: '<DateTimePicker v-bind="args" />'
  })
}`,...c.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DateTimePicker
    },
    setup: () => ({
      instant: INSTANT,
      zones: ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura", "America/New_York", "Pacific/Kiritimati", "America/St_Johns", "Asia/Kathmandu"]
    }),
    template: \`
      <div class="flex flex-col items-start gap-3">
        <DateTimePicker
          v-for="zone in zones"
          :key="zone"
          :label="'Date and time in ' + zone"
          :default-value="instant"
          :time-zone="zone"
          locale="en-US"
          max-time="23:59"
        />
      </div>
    \`
  })
}`,...m.parameters?.docs?.source},description:{story:"One instant, 2025-01-15 02:30 UTC, on eight clocks: Indonesia's WIB, WITA and WIT, then others.",...m.parameters?.docs?.description}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DateTimePicker
    },
    setup: () => ({
      instant: INSTANT
    }),
    template: \`
      <div class="flex flex-col items-start gap-3">
        <DateTimePicker label="Empty" time-zone="Asia/Jakarta" locale="en-US" />
        <DateTimePicker label="Small" size="sm" :default-value="instant" time-zone="UTC" locale="en-GB" />
        <DateTimePicker label="Invalid" invalid time-zone="Asia/Jakarta" locale="en-US" />
        <DateTimePicker label="Disabled" disabled :default-value="instant" time-zone="Asia/Jakarta" locale="en-US" />
      </div>
    \`
  })
}`,...f.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DateTimePicker,
      Text
    },
    setup: () => ({
      value: ref<Date | null>(new Date("2025-03-09T06:30:00.000Z"))
    }),
    template: \`
      <div class="flex flex-col items-start gap-2">
        <DateTimePicker label="Flight departs" v-model="value" time-zone="America/New_York" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Instant: {{ value ? value.toISOString() : "null" }}</Text>
      </div>
    \`
  })
}`,...r.parameters?.docs?.source},description:{story:"01:30 in New York on the night clocks spring ahead: ArrowUp on the hour gives 03:30.",...r.parameters?.docs?.description}}};const pe=["Default","TimeZones","States","Controlled"];export{r as Controlled,c as Default,f as States,m as TimeZones,pe as __namedExportsOrder,ve as default};
