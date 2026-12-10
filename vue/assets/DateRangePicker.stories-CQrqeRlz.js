import{e as j,y as U,E as i,A as E,B as r,D as v,j as S,F as K,z as J,v as V,r as y,c as g,l as P,f as H}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as M}from"./Text-CZYtXs8k.js";import{u as F,d as Q,t as W,_ as X,p as L,a as Y,c as ee}from"./CalendarView-DkiYGie4.js";import{u as N}from"./useControllable-BqdUCm5m.js";import{_ as ae,a as te,b as ne}from"./PopoverContent-01JtbSUJ.js";import{C as le}from"./icons-Bvh_VKfW.js";import"./cn-CTdd_bgG.js";import"./intl-B-iz0GCI.js";import"./useMachine-DPqRpNaS.js";import"./useId-CGJzWRH8.js";import"./only-child-mMKlfJUD.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./Portal-MYT4I7J-.js";const de=["data-invalid","data-disabled"],re=["aria-label","disabled"],se=["name","value"],ie=["name","value"],o=j({__name:"DateRangePicker",props:{modelValue:{default:void 0},defaultValue:{default:()=>({start:null,end:null})},startLabel:{default:"Start date"},endLabel:{default:"End date"},buttonLabel:{default:"Choose dates"},name:{default:void 0},ui:{default:void 0},open:{type:Boolean,default:void 0},defaultOpen:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},readOnly:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},size:{default:"md"},min:{default:void 0},max:{default:void 0},isDateDisabled:{type:Function,default:void 0},locale:{default:void 0},timeZone:{default:void 0}},emits:["update:modelValue","update:open"],setup(t,{emit:_}){const n=t,R=_,l=N(()=>n.modelValue,n.defaultValue,e=>R("update:modelValue",e)),C=N(()=>n.open,n.defaultOpen,e=>R("update:open",e)),x=y(0),D=g(()=>W(n.min,n.max,n.isDateDisabled)),u=F(()=>l.value.value.start,()=>n.locale,()=>D.value),s=F(()=>l.value.value.end,()=>n.locale,()=>D.value),m=y(!1),f=g(()=>L(l.value.value.start)),O=g(()=>L(l.value.value.end)),q=y(null),$=()=>q.value.$el.querySelector('[data-date][tabindex="0"]');function p(e){const a=l.value.value;(e.start!==a.start||e.end!==a.end)&&l.set(e)}function B(e){e&&(x.value+=1),C.set(e)}function T(){const e=u.read();if(e===void 0)return;const a=l.value.value,d=e!==null&&a.end!==null&&e>a.end;p({start:e,end:d?null:a.end})}function w(){const e=s.read();if(e===void 0)return;const a=l.value.value,d=e!==null&&a.start!==null&&e<a.start;m.value=d,d||p({start:a.start,end:e})}function A(e){const a=Y(e);m.value=!1,f.value&&!O.value&&ee(e,f.value)>=0?(s.show(a),p({start:l.value.value.start,end:a}),B(!1)):(u.show(a),s.show(null),p({start:a,end:null}))}const G=g(()=>n.invalid||u.invalid.value||s.invalid.value||m.value),I=(e,a,d)=>({type:"text",autocomplete:"off",value:e.text.value,placeholder:Q(n.locale),"aria-label":a,"aria-invalid":n.invalid||d?"true":void 0,disabled:n.disabled,readonly:n.readOnly,class:["mild-date-range-picker__field",n.ui?.field],onInput:Z=>{e.text.value=Z.target.value}}),z=e=>a=>{a.key==="Enter"&&e()};return(e,a)=>(P(),U("div",{role:"group",class:V(["mild-date-range-picker",`mild-date-range-picker--${t.size}`]),"data-invalid":G.value?"":void 0,"data-disabled":t.disabled?"":void 0},[i("input",E(I(r(u),t.startLabel,r(u).invalid.value),{onBlur:T,onKeydown:a[0]||(a[0]=d=>z(T)(d))}),null,16),a[2]||(a[2]=i("span",{class:"mild-date-range-picker__separator","aria-hidden":"true"},"–",-1)),i("input",E(I(r(s),t.endLabel,r(s).invalid.value||m.value),{onBlur:w,onKeydown:a[1]||(a[1]=d=>z(w)(d))}),null,16),v(ae,{open:r(C).value.value,placement:"bottom-end","trap-focus":"","onUpdate:open":B},{default:S(()=>[v(te,null,{default:S(()=>[i("button",{type:"button","aria-label":t.buttonLabel,disabled:t.disabled||t.readOnly,class:V(["mild-date-range-picker__trigger",t.ui?.trigger])},[v(r(le))],10,re)]),_:1}),v(ne,{class:V(["mild-date-range-picker__popover",t.ui?.popover]),"initial-focus":$},{default:S(()=>[(P(),H(X,{key:x.value,ref_key:"calendar",ref:q,anchor:f.value,selection:{start:f.value,end:O.value},range:"",constraints:D.value,locale:t.locale,"time-zone":t.timeZone,ui:t.ui?.calendar,onSelect:A},null,8,["anchor","selection","constraints","locale","time-zone","ui"]))]),_:1},8,["class"])]),_:1},8,["open"]),t.name!==void 0?(P(),U(K,{key:0},[i("input",{type:"hidden",name:t.name,value:r(l).value.value.start??""},null,8,se),i("input",{type:"hidden",name:t.name,value:r(l).value.value.end??""},null,8,ie)],64)):J("",!0)],10,de))}});o.__docgenInfo={exportName:"default",displayName:"DateRangePicker",description:"",tags:{},props:[{name:"size",description:'Default `"md"`.',required:!1,type:{name:"DateTimeSize"},defaultValue:{func:!1,value:'"md"'}},{name:"invalid",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"readOnly",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"defaultOpen",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"open",description:"`v-model:open`: whether the calendar is open.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"undefined"}},{name:"min",description:'The first date that can be picked (ISO, "2025-01-01").',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"max",description:"The last date that can be picked (ISO).",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"isDateDisabled",description:"Dates that cannot be picked (weekends, holidays, booked days), by ISO date.",required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:"undefined"}},{name:"locale",description:'Locale of the month and day names and of typed dates ("31/1/2025" in `"id-ID"`). Default:\nthe runtime\'s (set it when the page is server-rendered).',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"timeZone",description:`IANA time zone whose date is "today" (marked in the calendar). Default: the runtime's, once
the page is running in the browser (UTC while server-rendering and hydrating).`,required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"modelValue",description:"`v-model`: the range.",required:!1,type:{name:"DateRange"},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"DateRange"},defaultValue:{func:!1,value:"() => ({ start: null, end: null })"}},{name:"startLabel",description:'Name of the first field. Default `"Start date"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Start date"'}},{name:"endLabel",description:'Name of the second field. Default `"End date"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"End date"'}},{name:"buttonLabel",description:'Name of the button that opens the calendar. Default `"Choose dates"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Choose dates"'}},{name:"name",description:"Submits the ISO dates through two hidden inputs (`name`, twice).",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"ui",description:"Class names for the inner parts.",required:!1,type:{name:`{
    field?: string;
    trigger?: string;
    popover?: string;
    calendar?: CalendarUi;
}`},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:modelValue",type:{names:["DateRange"]},description:"`v-model`"},{name:"update:open",type:{names:["boolean"]},description:"`v-model:open`"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/DateRangePicker/DateRangePicker.vue"]};const Ve={title:"Components/DateRangePicker",component:o,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A start and an end date field, typed like a DatePicker's, and a button that opens one Calendar to pick both: the first pick is the start, the next (the same day or later) the end, which closes it. The value is `{ start, end }`, ISO dates or `null`. Behaviour from `@mild-ui/primitives/calendar` and `@mild-ui/primitives/popover`; keyboard contract: `packages/test-cases/src/keyboard/date-range-picker.keys.ts`."}}},argTypes:{locale:{control:"select",options:["en-US","en-GB","id-ID","de-DE","ja-JP"]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},readOnly:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{defaultValue:{start:"2025-03-03",end:"2025-03-08"},locale:"en-US"}},b={render:t=>({components:{DateRangePicker:o},setup:()=>({args:t}),template:'<DateRangePicker v-bind="args" aria-label="Stay" />'})},c={args:{defaultOpen:!0},render:t=>({components:{DateRangePicker:o},setup:()=>({args:t}),template:'<div class="h-96"><DateRangePicker v-bind="args" aria-label="Stay" /></div>'})},h={render:()=>({components:{DateRangePicker:o},setup:()=>({half:{start:"2025-03-03",end:null}}),template:`
      <div class="flex flex-col gap-3">
        <DateRangePicker aria-label="Small" size="sm" locale="en-US" />
        <DateRangePicker
          aria-label="Check-in and check-out"
          start-label="Check-in"
          end-label="Check-out"
          locale="en-GB"
          :default-value="half"
        />
        <DateRangePicker aria-label="Invalid" invalid locale="en-US" />
        <DateRangePicker aria-label="Disabled" disabled locale="en-US" />
      </div>
    `})},k={render:()=>({components:{DateRangePicker:o,Text:M},setup:()=>({value:y({start:"2025-05-01",end:null})}),template:`
      <div class="flex flex-col gap-2">
        <DateRangePicker aria-label="Trip" v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">From {{ value.start ?? "…" }} to {{ value.end ?? "…" }}</Text>
      </div>
    `})};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      DateRangePicker
    },
    setup: () => ({
      args
    }),
    template: '<DateRangePicker v-bind="args" aria-label="Stay" />'
  })
}`,...b.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    defaultOpen: true
  },
  render: args => ({
    components: {
      DateRangePicker
    },
    setup: () => ({
      args
    }),
    template: '<div class="h-96"><DateRangePicker v-bind="args" aria-label="Stay" /></div>'
  })
}`,...c.parameters?.docs?.source},description:{story:"The calendar open on the range.",...c.parameters?.docs?.description}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DateRangePicker
    },
    setup: () => ({
      half: {
        start: "2025-03-03",
        end: null
      }
    }),
    template: \`
      <div class="flex flex-col gap-3">
        <DateRangePicker aria-label="Small" size="sm" locale="en-US" />
        <DateRangePicker
          aria-label="Check-in and check-out"
          start-label="Check-in"
          end-label="Check-out"
          locale="en-GB"
          :default-value="half"
        />
        <DateRangePicker aria-label="Invalid" invalid locale="en-US" />
        <DateRangePicker aria-label="Disabled" disabled locale="en-US" />
      </div>
    \`
  })
}`,...h.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DateRangePicker,
      Text
    },
    setup: () => ({
      value: ref<DateRange>({
        start: "2025-05-01",
        end: null
      })
    }),
    template: \`
      <div class="flex flex-col gap-2">
        <DateRangePicker aria-label="Trip" v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">From {{ value.start ?? "…" }} to {{ value.end ?? "…" }}</Text>
      </div>
    \`
  })
}`,...k.parameters?.docs?.source}}};const Pe=["Default","Open","States","Controlled"];export{k as Controlled,b as Default,c as Open,h as States,Pe as __namedExportsOrder,Ve as default};
