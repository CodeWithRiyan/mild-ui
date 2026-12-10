import{e as R,G as j,o as G,d as H,y as u,B as n,v as d,F as A,K as D,z as L,E as p,A as Q,D as f,j as N,H as M,r as h,c as v,l as r,J as z}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as W}from"./Text-CZYtXs8k.js";import{_ as X,d as Y,c as Z}from"./ComboboxList-BlmkrouR.js";import{u as ee}from"./useMachine-DPqRpNaS.js";import{u as B}from"./useControllable-BqdUCm5m.js";import{u as ae}from"./useId-CGJzWRH8.js";import{a as le,c as te}from"./icons-Bvh_VKfW.js";import{_ as se}from"./Tag-DK6fWMqC.js";import"./cn-CTdd_bgG.js";import"./listbox-CogJfYBr.js";const ie=["data-invalid","data-disabled"],ne=["aria-label"],oe=["aria-expanded","value","disabled","readonly","aria-invalid"],ue=["aria-expanded","disabled"],de=["hidden"],re=["name","value"],c=R({inheritAttrs:!1,__name:"MultiSelect",props:{modelValue:{default:void 0},defaultValue:{default:()=>[]},max:{default:void 0},tagsLabel:{default:"Selected"},name:{default:void 0},ui:{default:void 0},options:{},open:{type:Boolean,default:void 0},defaultOpen:{type:Boolean,default:!1},filter:{type:Function,default:void 0},emptyMessage:{default:"No results"},listLabel:{default:void 0},disabled:{type:Boolean,default:!1},readOnly:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},size:{default:"md"}},emits:["update:modelValue","update:open","inputValueChange"],setup(a,{emit:I}){const l=a,S=I,F=j(),s=B(()=>l.modelValue,l.defaultValue,e=>S("update:modelValue",e)),o=B(()=>l.open,l.defaultOpen,e=>S("update:open",e)),x=h(""),C=h(null),q=h(null),k=`${ae()}-listbox`,$=v(()=>l.max!==void 0&&s.value.value.length>=l.max),O=v(()=>l.options.filter(e=>(l.filter??Y)(e,x.value)).map(e=>$.value&&!s.value.value.includes(e.value)?{...e,disabled:!0}:e));function V(e){x.value=e,S("inputValueChange",e)}function _(e){const i=s.value.value;s.set(i.includes(e)?i.filter(t=>t!==e):[...i,e]),V("")}function E(e){s.set(s.value.value.filter(i=>i!==e)),q.value?.focus()}function K(e){e.setDisabled(l.disabled||l.readOnly),e.setOpen(o.value.value)}const{instance:T}=ee(C,(e,i)=>Z({input:e.querySelector(".mild-multi-select__input"),listbox:e.querySelector('[role="listbox"]'),trigger:e.querySelector(".mild-multi-select__trigger"),multiple:!0,...i}),()=>({disabled:l.disabled||l.readOnly,onInputChange:V,onSelect:_,onOpenChange:o.set,onBackspaceEmpty:()=>{s.value.value.length>0&&s.set(s.value.value.slice(0,-1))}}),K);G(()=>T.value?.refresh()),H(()=>T.value?.refresh());const J=e=>l.options.find(i=>i.value===e)?.label??e,P=v(()=>l.listLabel??F["aria-label"]??"Suggestions"),U=v(()=>o.value.value&&O.value.length===0?l.emptyMessage:"");return(e,i)=>(r(),u("div",{ref_key:"root",ref:C,class:d(["mild-multi-select",`mild-multi-select--${a.size}`,a.ui?.root]),"data-invalid":a.invalid?"":void 0,"data-disabled":a.disabled?"":void 0},[n(s).value.value.length>0?(r(),u("ul",{key:0,"aria-label":a.tagsLabel,class:d(["mild-multi-select__tags",a.ui?.tags])},[(r(!0),u(A,null,D(n(s).value.value,t=>(r(),u("li",{key:t},[f(se,{size:"sm",closable:"",disabled:a.disabled||a.readOnly,class:d(a.ui?.tag),onClose:ce=>E(t)},{default:N(()=>[z(M(J(t)),1)]),_:2},1032,["disabled","class","onClose"])]))),128))],10,ne)):L("",!0),p("input",Q({ref_key:"input",ref:q,type:"text",role:"combobox","aria-autocomplete":"list","aria-expanded":n(o).value.value?"true":"false","aria-controls":k,autocomplete:"off",value:x.value,disabled:a.disabled,readonly:a.readOnly,"aria-invalid":a.invalid?"true":void 0},e.$attrs,{class:"mild-multi-select__input",onInput:i[0]||(i[0]=t=>V(t.target.value))}),null,16,oe),p("button",{type:"button",tabindex:"-1","aria-label":"Show suggestions","aria-expanded":n(o).value.value?"true":"false","aria-controls":k,disabled:a.disabled||a.readOnly,class:d(["mild-multi-select__trigger",a.ui?.trigger])},[f(n(le))],10,ue),p("div",{class:d(["mild-multi-select__content",a.ui?.content]),hidden:!n(o).value.value},[f(X,{id:k,block:"mild-multi-select",label:P.value,options:O.value,"all-options":a.options,"is-selected":t=>n(s).value.value.includes(t),multiselectable:"",ui:a.ui},{option:N(({option:t})=>[f(n(te),{class:"mild-multi-select__check"}),z(M(t.label),1)]),_:1},8,["label","options","all-options","is-selected","ui"]),p("div",{class:d(["mild-multi-select__empty",a.ui?.empty]),role:"status"},M(U.value),3)],10,de),a.name!==void 0?(r(!0),u(A,{key:1},D(n(s).value.value,t=>(r(),u("input",{key:t,type:"hidden",name:a.name,value:t},null,8,re))),128)):L("",!0)],10,ie))}});c.__docgenInfo={exportName:"default",displayName:"MultiSelect",description:"",tags:{},props:[{name:"size",description:'Default `"md"`.',required:!1,type:{name:"CompositeSize"},defaultValue:{func:!1,value:'"md"'}},{name:"invalid",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"readOnly",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"listLabel",description:'Name of the listbox. Default: the input\'s `aria-label`, else `"Suggestions"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"emptyMessage",description:'Shown when nothing matches. Default `"No results"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"No results"'}},{name:"filter",description:"Whether an option matches what was typed. Default: every word found, any case or accent.",required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:"undefined"}},{name:"defaultOpen",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"open",description:"`v-model:open`: whether the listbox is shown.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"undefined"}},{name:"options",required:!0,type:{name:"Array",elements:[{name:"ComboboxOption"}]}},{name:"modelValue",description:"`v-model`: the values.",required:!1,type:{name:"Array",elements:[{name:"string"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"Array",elements:[{name:"string"}]},defaultValue:{func:!1,value:"() => []"}},{name:"max",description:"The most values.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"undefined"}},{name:"tagsLabel",description:'Name of the list of tags. Default `"Selected"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Selected"'}},{name:"name",description:"Submits the values through hidden inputs (`name`, once per value).",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"ui",required:!1,type:{name:"intersection",elements:[{name:"ComboboxUi"},{name:`{
    tags?: string;
    tag?: string;
}`}]},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:modelValue",type:{names:["Array"],elements:[{name:"string"}]},description:"`v-model`"},{name:"update:open",type:{names:["boolean"]},description:"`v-model:open`"},{name:"inputValueChange",type:{names:["string"]},description:"The text, as the user types."}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/MultiSelect/MultiSelect.vue"]};const w=[{value:"react",label:"React"},{value:"vue",label:"Vue"},{value:"svelte",label:"Svelte"},{value:"angular",label:"Angular"},{value:"solid",label:"Solid"},{value:"qwik",label:"Qwik",disabled:!0}],ke={title:"Components/MultiSelect",component:c,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"Several values picked from a list: a combobox (`aria-multiselectable` listbox) whose values show as tags with a Remove button. Typing filters, Enter or a click toggles the active option and leaves the list open, Backspace in the empty input removes the last value; `max` caps the count. Behaviour from `@mild-ui/primitives/combobox`; keyboard contract: `packages/test-cases/src/keyboard/multi-select.keys.ts`."}}},argTypes:{size:{control:"radio",options:["sm","md","lg"]},max:{control:"number"},disabled:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{options:w,defaultValue:["react","vue"]}},b={render:a=>({components:{MultiSelect:c},setup:()=>({args:a}),template:'<div class="w-80"><MultiSelect v-bind="args" aria-label="Skills" placeholder="Add a skill" /></div>'})},m={args:{max:2,defaultOpen:!0},render:a=>({components:{MultiSelect:c},setup:()=>({args:a}),template:'<div class="w-80 h-80"><MultiSelect v-bind="args" aria-label="Skills" placeholder="Add a skill" /></div>'})},g={render:()=>({components:{MultiSelect:c},setup:()=>({skills:w}),template:`
      <div class="flex flex-col gap-3 w-80">
        <MultiSelect aria-label="Small" size="sm" :options="skills" :default-value="['react']" />
        <MultiSelect aria-label="Invalid" invalid :options="skills" placeholder="Pick one or more" />
        <MultiSelect aria-label="Disabled" disabled :options="skills" :default-value="['svelte']" />
      </div>
    `})},y={render:()=>({components:{MultiSelect:c,Text:W},setup:()=>({skills:w,value:h(["solid"])}),template:`
      <div class="flex flex-col gap-2 w-80">
        <MultiSelect v-model="value" aria-label="Frameworks" :options="skills" />
        <Text as="p" font-size="sm" color="muted">Value: {{ JSON.stringify(value) }}</Text>
      </div>
    `})};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      MultiSelect
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-80"><MultiSelect v-bind="args" aria-label="Skills" placeholder="Add a skill" /></div>'
  })
}`,...b.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    max: 2,
    defaultOpen: true
  },
  render: args => ({
    components: {
      MultiSelect
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-80 h-80"><MultiSelect v-bind="args" aria-label="Skills" placeholder="Add a skill" /></div>'
  })
}`,...m.parameters?.docs?.source},description:{story:"At most two: the other options are disabled once two are picked.",...m.parameters?.docs?.description}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      MultiSelect
    },
    setup: () => ({
      skills: SKILLS
    }),
    template: \`
      <div class="flex flex-col gap-3 w-80">
        <MultiSelect aria-label="Small" size="sm" :options="skills" :default-value="['react']" />
        <MultiSelect aria-label="Invalid" invalid :options="skills" placeholder="Pick one or more" />
        <MultiSelect aria-label="Disabled" disabled :options="skills" :default-value="['svelte']" />
      </div>
    \`
  })
}`,...g.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      MultiSelect,
      Text
    },
    setup: () => ({
      skills: SKILLS,
      value: ref<string[]>(["solid"])
    }),
    template: \`
      <div class="flex flex-col gap-2 w-80">
        <MultiSelect v-model="value" aria-label="Frameworks" :options="skills" />
        <Text as="p" font-size="sm" color="muted">Value: {{ JSON.stringify(value) }}</Text>
      </div>
    \`
  })
}`,...y.parameters?.docs?.source}}};const Ve=["Default","Max","States","Controlled"];export{y as Controlled,b as Default,m as Max,g as States,Ve as __namedExportsOrder,ke as default};
