import{e as Q,b as W,y as k,E,A as G,B as y,D as F,z as M,v as K,c as L,L as X,l as q,r as H}from"./vue.esm-bundler-BK_0-O8C.js";import{f as j,a as Y,p as Z}from"./intl-B-iz0GCI.js";import{u as ee}from"./useMachine-DPqRpNaS.js";import{u as ae}from"./useControllable-BqdUCm5m.js";import{j as te,a as ne}from"./icons-Bvh_VKfW.js";import{_ as le}from"./Text-CZYtXs8k.js";import{_ as re}from"./Label-CVINcnZ7.js";import"./cn-CTdd_bgG.js";let ue=0;const $=a=>(String(a).split(".")[1]??"").length;function ie(a){const{input:l,increment:t=null,decrement:h=null,onChange:i}=a;let d=a.min,o=a.max,s=a.step??1,c=a.largeStep??10,p=a.locale,v=a.formatOptions,f=a.disabled??!1,u=a.readOnly??!1,r=a.value??null;l.id||(l.id=`mild-number-input-${++ue}`),l.setAttribute("role","spinbutton"),l.setAttribute("inputmode","decimal"),l.setAttribute("autocomplete","off");const T=e=>j(e,{...v??{maximumFractionDigits:20},locale:p});function J(e){let n=e;const m=Y(p,v??{}).formatToParts(-1234.5);for(const R of m){const _=R.value.trim();["currency","percentSign","unit","literal"].includes(R.type)&&_!==""&&(n=n.split(_).join(""))}const x=Z(n,{locale:p});return v?.style==="percent"?x/100:x}function A(e){let n=e;return d!==void 0&&(n=Math.max(d,n)),o!==void 0&&(n=Math.min(o,n)),n}function I(e=!0){e&&(l.value=r===null?"":T(r)),r===null?(l.removeAttribute("aria-valuenow"),l.removeAttribute("aria-valuetext")):(l.setAttribute("aria-valuenow",String(r)),l.setAttribute("aria-valuetext",T(r)));for(const[m,x]of[["aria-valuemin",d],["aria-valuemax",o]])x===void 0?l.removeAttribute(m):l.setAttribute(m,String(x));l.disabled=f,l.readOnly=u;const n=f||u;B(t,"Increase",n||r!==null&&o!==void 0&&r>=o),B(h,"Decrease",n||r!==null&&d!==void 0&&r<=d)}function B(e,n,m){e&&(e.setAttribute("tabindex","-1"),e.setAttribute("aria-controls",l.id),e.hasAttribute("aria-label")||e.setAttribute("aria-label",n),m?e.setAttribute("aria-disabled","true"):e.removeAttribute("aria-disabled"))}function b(e){const n=e!==r;r=e,I(),n&&i?.(r)}function w(){const e=l.value.trim();if(e==="")return b(null);const n=J(e);if(Number.isNaN(n))return I();b(A(n))}function O(e){if(f||u)return;if(w(),r===null)return b(A(e>0?d??0:o??0));const n=Math.max($(s),$(r));b(A(Number((r+e*s).toFixed(n))))}function z(e){const n={ArrowUp:1,ArrowDown:-1,PageUp:c,PageDown:-c};e.key in n?(e.preventDefault(),O(n[e.key])):e.key==="Home"&&d!==void 0&&!u?(e.preventDefault(),b(d)):e.key==="End"&&o!==void 0&&!u?(e.preventDefault(),b(o)):e.key==="Enter"&&w()}const C=()=>w(),P=()=>O(1),U=()=>O(-1);return l.addEventListener("keydown",z),l.addEventListener("blur",C),t?.addEventListener("click",P),h?.addEventListener("click",U),I(),{input:l,getValue:()=>r,setValue:e=>{const n=document.activeElement===l,m=e===r;r=e,I(!(n&&m))},setOptions:e=>{"min"in e&&(d=e.min),"max"in e&&(o=e.max),s=e.step??s,c=e.largeStep??c,"locale"in e&&(p=e.locale),"formatOptions"in e&&(v=e.formatOptions),f=e.disabled??f,u=e.readOnly??u,I(document.activeElement!==l)},commit:w,destroy:()=>{l.removeEventListener("keydown",z),l.removeEventListener("blur",C),t?.removeEventListener("click",P),h?.removeEventListener("click",U)}}}const de=["data-invalid","data-disabled"],oe=["^value","aria-valuenow","aria-valuetext","aria-valuemin","aria-valuemax","aria-invalid","disabled","readonly"],se={key:0,class:"mild-number-input__stepper"},me=["aria-disabled"],ce=["aria-disabled"],fe=["name","value"],g=Q({inheritAttrs:!1,__name:"NumberInput",props:{modelValue:{default:void 0},defaultValue:{default:null},min:{default:void 0},max:{default:void 0},step:{default:1},largeStep:{default:10},locale:{default:void 0},formatOptions:{default:void 0},disabled:{type:Boolean,default:!1},readOnly:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},size:{default:"md"},hideStepper:{type:Boolean,default:!1},name:{default:void 0}},emits:["update:modelValue"],setup(a,{emit:l}){const t=a,h=l,i=ae(()=>t.modelValue,t.defaultValue,u=>h("update:modelValue",u)),d=H(null);function o(u){u.setOptions({min:t.min,max:t.max,step:t.step,largeStep:t.largeStep,locale:t.locale,formatOptions:t.formatOptions,disabled:t.disabled,readOnly:t.readOnly}),u.setValue(i.value.value)}const{instance:s}=ee(d,(u,r)=>ie({input:u.querySelector(".mild-number-input__field"),increment:u.querySelector("[data-increment]"),decrement:u.querySelector("[data-decrement]"),...r}),()=>({value:i.value.value,min:t.min,max:t.max,step:t.step,largeStep:t.largeStep,locale:t.locale,formatOptions:t.formatOptions,disabled:t.disabled,readOnly:t.readOnly,onChange:u=>{i.set(u),X(()=>s.value&&o(s.value))}}),void 0,()=>t.hideStepper);W(()=>s.value&&o(s.value),{flush:"post"});const c=L(()=>i.value.value===null?"":j(i.value.value,{...t.formatOptions??{maximumFractionDigits:20},locale:t.locale})),p=c.value,v=L(()=>i.value.value!==null&&t.max!==void 0&&i.value.value>=t.max),f=L(()=>i.value.value!==null&&t.min!==void 0&&i.value.value<=t.min);return(u,r)=>(q(),k("div",{ref_key:"root",ref:d,class:K(["mild-number-input",`mild-number-input--${a.size}`]),"data-invalid":a.invalid?"":void 0,"data-disabled":a.disabled?"":void 0},[E("input",G(u.$attrs,{type:"text",role:"spinbutton",inputmode:"decimal",autocomplete:"off","^value":y(p),"aria-valuenow":y(i).value.value??void 0,"aria-valuetext":y(i).value.value===null?void 0:c.value,"aria-valuemin":a.min,"aria-valuemax":a.max,"aria-invalid":a.invalid?"true":void 0,disabled:a.disabled,readonly:a.readOnly,class:"mild-number-input__field"}),null,16,oe),a.hideStepper?M("",!0):(q(),k("div",se,[E("button",{type:"button","data-increment":"",tabindex:"-1","aria-label":"Increase","aria-disabled":a.disabled||a.readOnly||v.value?"true":void 0,class:"mild-number-input__button"},[F(y(te))],8,me),E("button",{type:"button","data-decrement":"",tabindex:"-1","aria-label":"Decrease","aria-disabled":a.disabled||a.readOnly||f.value?"true":void 0,class:"mild-number-input__button"},[F(y(ne))],8,ce)])),a.name!==void 0?(q(),k("input",{key:1,type:"hidden",name:a.name,value:y(i).value.value??""},null,8,fe)):M("",!0)],10,de))}});g.__docgenInfo={exportName:"default",displayName:"NumberInput",description:"",tags:{},props:[{name:"modelValue",description:"`v-model`: the number, or `null` for an empty field.",required:!1,type:{name:"union",elements:[{name:"number"},{name:"null"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"union",elements:[{name:"number"},{name:"null"}]},defaultValue:{func:!1,value:"null"}},{name:"min",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"undefined"}},{name:"max",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"undefined"}},{name:"step",description:"Default `1`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"1"}},{name:"largeStep",description:"Steps moved by PageUp / PageDown. Default `10`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"10"}},{name:"locale",description:'Locale the text is read and written in: in `"id-ID"`, "1.500" is fifteen hundred.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"formatOptions",description:'`Intl.NumberFormat` options (`{ style: "currency", currency: "EUR" }`, digits, ...).',required:!1,type:{name:"TSTypeReference"},defaultValue:{func:!1,value:"undefined"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"readOnly",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"invalid",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"size",description:'Default `"md"`.',required:!1,type:{name:"ValueInputSize"},defaultValue:{func:!1,value:'"md"'}},{name:"hideStepper",description:"Hide the increase / decrease buttons.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"name",description:"Submits the number (not the formatted text) through a hidden input.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:modelValue",type:{names:["union"],elements:[{name:"number"},{name:"null"}]},description:"`v-model`"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/NumberInput/NumberInput.vue"]};const Ne={title:"Components/NumberInput",component:g,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A number field (`v-model` of a number or `null`): `role="spinbutton"`, per the [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/). ArrowUp / ArrowDown change it by `step`, PageUp / PageDown by ten steps, Home / End go to `min` / `max`; the buttons step too. The text is read and written in `locale` with `@mild-ui/primitives/intl`: in id-ID, "1.500" is fifteen hundred. Behaviour from `@mild-ui/primitives/number-input`; keyboard contract: `packages/test-cases/src/keyboard/number-input.keys.ts`.'}}},argTypes:{min:{control:"number"},max:{control:"number"},step:{control:"number"},locale:{control:"select",options:["en-US","id-ID","de-DE","fr-FR"]},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},readOnly:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{defaultValue:1,min:0,max:99}},V={render:a=>({components:{NumberInput:g},setup:()=>({args:a}),template:'<div class="w-48"><NumberInput v-bind="args" aria-label="Quantity" /></div>'})},N={render:()=>({components:{Label:re,NumberInput:g,Text:le},setup:()=>({value:H(1500)}),template:`
      <div class="flex flex-col gap-2 w-64">
        <Label for="amount-id">Jumlah (id-ID)</Label>
        <NumberInput id="amount-id" v-model="value" locale="id-ID" :step="100" />
        <Text as="p" font-size="sm" color="muted">Type 1.500 or 2,5: the value is {{ value === null ? "empty" : value }}.</Text>
      </div>
    `})},D={render:()=>({components:{NumberInput:g},setup:()=>({format:{style:"currency",currency:"EUR"}}),template:`
      <div class="w-56">
        <NumberInput aria-label="Price" :default-value="1234.5" locale="de-DE" :step="0.5" :format-options="format" />
      </div>
    `})},S={render:()=>({components:{NumberInput:g},template:`
      <div class="flex flex-col gap-3 w-48">
        <NumberInput aria-label="Small" size="sm" :default-value="2" />
        <NumberInput aria-label="Invalid" invalid :default-value="120" />
        <NumberInput aria-label="Disabled" disabled :default-value="5" />
        <NumberInput aria-label="Read-only" read-only hide-stepper :default-value="8" />
      </div>
    `})};V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      NumberInput
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-48"><NumberInput v-bind="args" aria-label="Quantity" /></div>'
  })
}`,...V.parameters?.docs?.source}}};N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Label,
      NumberInput,
      Text
    },
    setup: () => ({
      value: ref<number | null>(1500)
    }),
    template: \`
      <div class="flex flex-col gap-2 w-64">
        <Label for="amount-id">Jumlah (id-ID)</Label>
        <NumberInput id="amount-id" v-model="value" locale="id-ID" :step="100" />
        <Text as="p" font-size="sm" color="muted">Type 1.500 or 2,5: the value is {{ value === null ? "empty" : value }}.</Text>
      </div>
    \`
  })
}`,...N.parameters?.docs?.source},description:{story:'"1.500" is fifteen hundred in Indonesian.',...N.parameters?.docs?.description}}};D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      NumberInput
    },
    setup: () => ({
      format: {
        style: "currency",
        currency: "EUR"
      }
    }),
    template: \`
      <div class="w-56">
        <NumberInput aria-label="Price" :default-value="1234.5" locale="de-DE" :step="0.5" :format-options="format" />
      </div>
    \`
  })
}`,...D.parameters?.docs?.source}}};S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      NumberInput
    },
    template: \`
      <div class="flex flex-col gap-3 w-48">
        <NumberInput aria-label="Small" size="sm" :default-value="2" />
        <NumberInput aria-label="Invalid" invalid :default-value="120" />
        <NumberInput aria-label="Disabled" disabled :default-value="5" />
        <NumberInput aria-label="Read-only" read-only hide-stepper :default-value="8" />
      </div>
    \`
  })
}`,...S.parameters?.docs?.source}}};const we=["Default","Locale","Currency","States"];export{D as Currency,V as Default,N as Locale,S as States,we as __namedExportsOrder,Ne as default};
