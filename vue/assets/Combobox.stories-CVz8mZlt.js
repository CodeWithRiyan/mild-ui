import{e as R,G as U,r as y,w as $,o as G,d as W,y as T,E as b,A as j,B as r,D as F,v as f,H as J,z as H,c as w,l as D}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as K}from"./Text-CZYtXs8k.js";import{_ as Q}from"./Label-CVINcnZ7.js";import{_ as X,d as Y,f as A,c as Z}from"./ComboboxList-BlmkrouR.js";import{u as ee}from"./useMachine-DPqRpNaS.js";import{u as O}from"./useControllable-BqdUCm5m.js";import{u as ae}from"./useId-CGJzWRH8.js";import{a as le}from"./icons-Bvh_VKfW.js";import"./cn-CTdd_bgG.js";import"./listbox-CogJfYBr.js";const oe=["data-invalid","data-disabled"],te=["aria-expanded","value","disabled","readonly","aria-invalid"],se=["aria-expanded","disabled"],ne=["hidden"],ue=["name","value"],n=R({inheritAttrs:!1,__name:"Combobox",props:{modelValue:{default:void 0},defaultValue:{default:null},allowCustomValue:{type:Boolean,default:!1},name:{default:void 0},ui:{default:void 0},options:{},open:{type:Boolean,default:void 0},defaultOpen:{type:Boolean,default:!1},filter:{type:Function,default:void 0},emptyMessage:{default:"No results"},listLabel:{default:void 0},disabled:{type:Boolean,default:!1},readOnly:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},size:{default:"md"}},emits:["update:modelValue","update:open","inputValueChange"],setup(a,{emit:B}){const l=a,h=B,z=U(),t=O(()=>l.modelValue,l.defaultValue,e=>h("update:modelValue",e)),u=O(()=>l.open,l.defaultOpen,e=>h("update:open",e)),c=e=>e===null?"":l.options.find(o=>o.value===e)?.label??(l.allowCustomValue?e:""),s=y(c(t.value.value)),i=y("");$(()=>t.value.value,e=>{s.value=c(e),i.value=""});const C=`${ae()}-listbox`,S=y(null),k=w(()=>l.options.filter(e=>(l.filter??Y)(e,i.value)));function I(e){s.value=e,i.value=e,h("inputValueChange",e)}function d(e){e!==t.value.value&&t.set(e)}function L(e){e.setDisabled(l.disabled||l.readOnly),e.setValue(t.value.value),e.setOpen(u.value.value)}const{instance:q}=ee(S,(e,o)=>Z({input:e.querySelector(".mild-combobox__input"),listbox:e.querySelector('[role="listbox"]'),trigger:e.querySelector(".mild-combobox__trigger"),...o}),()=>({value:t.value.value,allowCustomValue:l.allowCustomValue,disabled:l.disabled||l.readOnly,onInputChange:I,onSelect:e=>{s.value=c(e),i.value="",d(e)},onCommit:e=>{const o=A(l.options,e);s.value=o?o.label:e,i.value="",d(o?o.value:e)},onOpenChange:u.set}),L);G(()=>q.value?.refresh()),W(()=>q.value?.refresh());function M(e){I(e.target.value)}function N(){i.value="";const e=s.value.trim();if(e===""){d(null);return}const o=A(l.options,e);o?(s.value=o.label,d(o.value)):l.allowCustomValue?d(e):s.value=c(t.value.value)}const _=w(()=>u.value.value&&k.value.length===0?l.emptyMessage:""),E=w(()=>l.listLabel??z["aria-label"]??"Suggestions");return(e,o)=>(D(),T("div",{ref_key:"root",ref:S,class:f(["mild-combobox",`mild-combobox--${a.size}`,a.ui?.root]),"data-invalid":a.invalid?"":void 0,"data-disabled":a.disabled?"":void 0},[b("input",j({type:"text",role:"combobox","aria-autocomplete":"list","aria-expanded":r(u).value.value?"true":"false","aria-controls":C,autocomplete:"off",value:s.value,disabled:a.disabled,readonly:a.readOnly,"aria-invalid":a.invalid?"true":void 0},e.$attrs,{class:"mild-combobox__input",onInput:M,onBlur:N}),null,16,te),b("button",{type:"button",tabindex:"-1","aria-label":"Show suggestions","aria-expanded":r(u).value.value?"true":"false","aria-controls":C,disabled:a.disabled||a.readOnly,class:f(["mild-combobox__trigger",a.ui?.trigger])},[F(r(le))],10,se),b("div",{class:f(["mild-combobox__content",a.ui?.content]),hidden:!r(u).value.value},[F(X,{id:C,block:"mild-combobox",label:E.value,options:k.value,"all-options":a.options,"is-selected":P=>P===r(t).value.value,ui:a.ui},null,8,["label","options","all-options","is-selected","ui"]),b("div",{class:f(["mild-combobox__empty",a.ui?.empty]),role:"status"},J(_.value),3)],10,ne),a.name!==void 0?(D(),T("input",{key:0,type:"hidden",name:a.name,value:r(t).value.value??""},null,8,ue)):H("",!0)],10,oe))}});n.__docgenInfo={exportName:"default",displayName:"Combobox",description:"",tags:{},props:[{name:"size",description:'Default `"md"`.',required:!1,type:{name:"CompositeSize"},defaultValue:{func:!1,value:'"md"'}},{name:"invalid",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"readOnly",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"listLabel",description:'Name of the listbox. Default: the input\'s `aria-label`, else `"Suggestions"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"emptyMessage",description:'Shown when nothing matches. Default `"No results"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"No results"'}},{name:"filter",description:"Whether an option matches what was typed. Default: every word found, any case or accent.",required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:"undefined"}},{name:"defaultOpen",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"open",description:"`v-model:open`: whether the listbox is shown.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"undefined"}},{name:"options",required:!0,type:{name:"Array",elements:[{name:"ComboboxOption"}]}},{name:"modelValue",description:"`v-model`: the selected option's value (or, with `allowCustomValue`, the text), or `null`.",required:!1,type:{name:"union",elements:[{name:"string"},{name:"null"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"union",elements:[{name:"string"},{name:"null"}]},defaultValue:{func:!1,value:"null"}},{name:"allowCustomValue",description:"Free text: Enter or leaving the field keeps what was typed as the value. Default `false`.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"name",description:"Submits the value through a hidden input.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"ui",required:!1,type:{name:"ComboboxUi"},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:modelValue",type:{names:["union"],elements:[{name:"string"},{name:"null"}]},description:"`v-model`"},{name:"update:open",type:{names:["boolean"]},description:"`v-model:open`"},{name:"inputValueChange",type:{names:["string"]},description:"The text, as the user types."}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Combobox/Combobox.vue"]};const V=[{value:"apple",label:"Apple"},{value:"apricot",label:"Apricot"},{value:"banana",label:"Banana"},{value:"blueberry",label:"Blueberry"},{value:"cherry",label:"Cherry"},{value:"durian",label:"Durian",disabled:!0},{value:"mango",label:"Mango",keywords:["tropical"]}],ie=[{value:"jakarta",label:"Jakarta",group:"Indonesia"},{value:"makassar",label:"Makassar",group:"Indonesia"},{value:"jayapura",label:"Jayapura",group:"Indonesia"},{value:"kuala-lumpur",label:"Kuala Lumpur",group:"Malaysia"},{value:"penang",label:"Penang",group:"Malaysia"}],ye={title:"Components/Combobox",component:n,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A text input with a popup list of suggestions, filtered as you type: the [WAI-ARIA APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with list autocomplete. Focus stays in the input; the active option is its `aria-activedescendant`. Down Arrow opens the list and moves, Up Arrow moves back, Enter picks, Escape closes and then clears. `allowCustomValue` keeps free text. Behaviour from `@mild-ui/primitives/combobox` (built on `./listbox`); keyboard contract: `packages/test-cases/src/keyboard/combobox.keys.ts`."}}},argTypes:{size:{control:"radio",options:["sm","md","lg"]},allowCustomValue:{control:"boolean"},disabled:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{options:V}},v={render:a=>({components:{Combobox:n},setup:()=>({args:a}),template:'<div class="w-64"><Combobox v-bind="args" aria-label="Fruit" placeholder="Pick a fruit" /></div>'})},m={args:{options:ie,defaultOpen:!0},render:a=>({components:{Combobox:n},setup:()=>({args:a}),template:'<div class="w-64 h-80"><Combobox v-bind="args" aria-label="City" placeholder="Pick a city" /></div>'})},p={args:{allowCustomValue:!0,defaultValue:"Dragon fruit"},render:a=>({components:{Combobox:n},setup:()=>({args:a}),template:'<div class="w-64"><Combobox v-bind="args" aria-label="Fruit" /></div>'})},g={render:()=>({components:{Combobox:n},setup:()=>({fruits:V}),template:`
      <div class="flex flex-col gap-3 w-64">
        <Combobox aria-label="Small" size="sm" :options="fruits" default-value="apple" />
        <Combobox aria-label="Large" size="lg" :options="fruits" default-value="banana" />
        <Combobox aria-label="Invalid" invalid :options="fruits" placeholder="Required" />
        <Combobox aria-label="Disabled" disabled :options="fruits" default-value="cherry" />
      </div>
    `})},x={render:()=>({components:{Combobox:n,Label:Q,Text:K},setup:()=>({fruits:V,value:y("mango")}),template:`
      <div class="flex flex-col gap-2 w-64">
        <Label for="favourite">Favourite fruit</Label>
        <Combobox id="favourite" v-model="value" :options="fruits" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    `})};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Combobox
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-64"><Combobox v-bind="args" aria-label="Fruit" placeholder="Pick a fruit" /></div>'
  })
}`,...v.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    options: CITIES,
    defaultOpen: true
  },
  render: args => ({
    components: {
      Combobox
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-64 h-80"><Combobox v-bind="args" aria-label="City" placeholder="Pick a city" /></div>'
  })
}`,...m.parameters?.docs?.source},description:{story:"The list open, in groups.",...m.parameters?.docs?.description}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    allowCustomValue: true,
    defaultValue: "Dragon fruit"
  },
  render: args => ({
    components: {
      Combobox
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-64"><Combobox v-bind="args" aria-label="Fruit" /></div>'
  })
}`,...p.parameters?.docs?.source},description:{story:"Free text: what is typed is kept when it is not an option.",...p.parameters?.docs?.description}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Combobox
    },
    setup: () => ({
      fruits: FRUITS
    }),
    template: \`
      <div class="flex flex-col gap-3 w-64">
        <Combobox aria-label="Small" size="sm" :options="fruits" default-value="apple" />
        <Combobox aria-label="Large" size="lg" :options="fruits" default-value="banana" />
        <Combobox aria-label="Invalid" invalid :options="fruits" placeholder="Required" />
        <Combobox aria-label="Disabled" disabled :options="fruits" default-value="cherry" />
      </div>
    \`
  })
}`,...g.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Combobox,
      Label,
      Text
    },
    setup: () => ({
      fruits: FRUITS,
      value: ref<string | null>("mango")
    }),
    template: \`
      <div class="flex flex-col gap-2 w-64">
        <Label for="favourite">Favourite fruit</Label>
        <Combobox id="favourite" v-model="value" :options="fruits" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    \`
  })
}`,...x.parameters?.docs?.source}}};const he=["Default","Grouped","FreeText","States","Controlled"];export{x as Controlled,v as Default,p as FreeText,m as Grouped,g as States,he as __namedExportsOrder,ye as default};
