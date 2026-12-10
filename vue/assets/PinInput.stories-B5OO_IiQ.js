import{e as S,b as O,o as F,y as P,F as N,K as M,B as A,z as R,v as j,L as B,l as k,r as C}from"./vue.esm-bundler-BK_0-O8C.js";import{u as H}from"./useMachine-DPqRpNaS.js";import{u as K}from"./useControllable-BqdUCm5m.js";import{_ as W}from"./Text-CZYtXs8k.js";import"./cn-CTdd_bgG.js";const U={numeric:/^[0-9]$/,alphanumeric:/^[a-zA-Z0-9]$/};function Z(o){const{element:r,onChange:u,onComplete:V}=o,c=o.type??"numeric",f=U[c],s=()=>Array.from(r.querySelectorAll('input:not([type="hidden"])'));let a=[],h=o.disabled??!1;const m=()=>a.join("");function l(){s().forEach((e,n)=>{const t=a[n]??"";e.value!==t&&(e.value=t),e.disabled=h,e.toggleAttribute("data-filled",t!=="")})}function g(e){const n=s().length;a=Array.from({length:n},(t,i)=>e[i]??"")}function d(){const e=m();u?.(e),a.length>0&&a.every(n=>n!=="")&&V?.(e)}function p(e){const n=s(),t=n[Math.max(0,Math.min(n.length-1,e))];t?.focus(),t?.select()}function E(e,n){const t=Array.from(n).filter(b=>f.test(b));if(t.length===0)return l();const i=t.length>=a.length?0:e,y=a.slice();t.slice(0,a.length-i).forEach((b,L)=>{y[i+L]=b}),a=y,l();const v=a.findIndex(b=>b==="");p(v===-1?a.length-1:Math.max(v,i+t.length)),d()}function w(e){const n=e.target,t=s().indexOf(n);if(t===-1)return;const i=n.value;if(i===""){a[t]="",d();return}if(Array.from(i).length>1){const y=a[t],v=y&&i.length===2?i.replace(y,""):i;if(Array.from(v).length===1&&f.test(v)){a[t]=v,l(),d(),p(t+1);return}E(t,i);return}if(!f.test(i)){l();return}a[t]=i,l(),d(),t<a.length-1&&p(t+1)}function q(e){const n=e.target,t=s().indexOf(n);if(t!==-1)switch(e.key){case"Backspace":a[t]===""&&t>0&&(e.preventDefault(),a[t-1]="",l(),d(),p(t-1));return;case"Delete":e.preventDefault(),a[t]!==""&&(a[t]="",l(),d());return;case"ArrowLeft":e.preventDefault(),p(t-1);return;case"ArrowRight":e.preventDefault(),p(t+1);return;case"Home":e.preventDefault(),p(0);return;case"End":e.preventDefault(),p(a.length-1);return}}function z(e){const n=s().indexOf(e.target);n!==-1&&(e.preventDefault(),E(n,e.clipboardData?.getData("text")??""))}function $(e){const n=e.target;s().includes(n)&&n.select()}return s().forEach((e,n,t)=>{if(e.setAttribute("autocomplete","one-time-code"),e.setAttribute("inputmode",c==="numeric"?"numeric":"text"),!e.hasAttribute("aria-label")&&!e.hasAttribute("aria-labelledby")){const i=c==="numeric"?"Digit":"Character";e.setAttribute("aria-label",`${i} ${n+1} of ${t.length}`)}}),g(Array.from(o.value??"")),l(),r.addEventListener("input",w),r.addEventListener("keydown",q),r.addEventListener("paste",z),r.addEventListener("focusin",$),{element:r,getValue:m,setValue:e=>{const n=Array.from(e).filter(t=>f.test(t));n.join("")===m()&&a.length===s().length||(g(n),l())},setDisabled:e=>{h=e,l()},focus:()=>{const e=a.findIndex(n=>n==="");p(e===-1?a.length-1:e)},destroy:()=>{r.removeEventListener("input",w),r.removeEventListener("keydown",q),r.removeEventListener("paste",z),r.removeEventListener("focusin",$)}}}const G=["aria-label","data-invalid"],J=["type","inputmode","aria-label","aria-invalid","^value","data-filled","placeholder","disabled"],Q=["name","value"],I=S({__name:"PinInput",props:{modelValue:{default:void 0},defaultValue:{default:""},length:{default:4},type:{default:"numeric"},mask:{type:Boolean,default:!1},label:{default:"Verification code"},placeholder:{default:void 0},disabled:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},size:{default:"md"},name:{default:void 0},autoFocus:{type:Boolean,default:!1}},emits:["update:modelValue","complete"],setup(o,{emit:r}){const u=o,V=r,c=K(()=>u.modelValue,u.defaultValue,l=>V("update:modelValue",l)),f=C(null),s=Array.from(c.value.value),a=()=>u.type==="numeric"?"Digit":"Character";function h(l){l.setDisabled(u.disabled),l.setValue(c.value.value)}const{instance:m}=H(f,(l,g)=>Z({element:l,...g}),()=>({value:c.value.value,type:u.type,disabled:u.disabled,onChange:l=>{c.set(l),B(()=>m.value&&h(m.value))},onComplete:l=>V("complete",l)}),void 0,()=>[u.length,u.type]);return O(()=>m.value&&h(m.value),{flush:"post"}),F(()=>{u.autoFocus&&B(()=>m.value?.focus())}),(l,g)=>(k(),P("div",{ref_key:"group",ref:f,role:"group","aria-label":o.label,"data-invalid":o.invalid?"":void 0,class:j(["mild-pin-input",`mild-pin-input--${o.size}`])},[(k(!0),P(N,null,M(o.length,d=>(k(),P("input",{key:d,type:o.mask?"password":"text",inputmode:o.type==="numeric"?"numeric":"text",autocomplete:"one-time-code","aria-label":`${a()} ${d} of ${o.length}`,"aria-invalid":o.invalid?"true":void 0,"^value":A(s)[d-1]??"","data-filled":A(s)[d-1]?"":void 0,placeholder:o.placeholder,disabled:o.disabled,class:"mild-pin-input__field"},null,8,J))),128)),o.name!==void 0?(k(),P("input",{key:0,type:"hidden",name:o.name,value:A(c).value.value},null,8,Q)):R("",!0)],10,G))}});I.__docgenInfo={exportName:"default",displayName:"PinInput",description:"",tags:{},props:[{name:"modelValue",description:"`v-model`: the code.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"string"},defaultValue:{func:!1,value:'""'}},{name:"length",description:"Number of boxes. Default `4`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"4"}},{name:"type",description:'Default `"numeric"`.',required:!1,type:{name:"PinInputType"},defaultValue:{func:!1,value:'"numeric"'}},{name:"mask",description:'Hide the characters (`type="password"`).',required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"label",description:'The group\'s name. Default `"Verification code"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Verification code"'}},{name:"placeholder",description:"Shown in empty boxes.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"invalid",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"size",description:'Default `"md"`.',required:!1,type:{name:"ValueInputSize"},defaultValue:{func:!1,value:'"md"'}},{name:"name",description:"Submits the code through a hidden input.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"autoFocus",description:"Focus the first empty box on mount.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],events:[{name:"update:modelValue",type:{names:["string"]},description:"`v-model`"},{name:"complete",type:{names:["string"]}}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/PinInput/PinInput.vue"]};const ne={title:"Components/PinInput",component:I,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A one-time code or PIN, one box per character (`v-model`, `@complete`). Typing fills a box and moves to the next, Backspace on an empty box goes back, and pasting (or a code autofilled from a text message: every box has `autocomplete="one-time-code"` and `inputmode="numeric"`) spreads the code over the boxes. Behaviour from `@mild-ui/primitives/pin-input`; keyboard contract: `packages/test-cases/src/keyboard/pin-input.keys.ts`.'}}},argTypes:{length:{control:"number"},type:{control:"radio",options:["numeric","alphanumeric"]},mask:{control:"boolean"},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"},onComplete:{action:"complete"}},args:{length:4}},D={render:o=>({components:{PinInput:I},setup:()=>({args:o}),template:'<PinInput v-bind="args" />'})},x={name:"One-time code",render:()=>({components:{PinInput:I,Text:W},setup:()=>({code:C(""),done:C(null)}),template:`
      <div class="flex flex-col gap-3 items-start">
        <Text as="p">Enter the 6-digit code we sent you (try pasting 123456).</Text>
        <PinInput v-model="code" :length="6" @update:model-value="done = null" @complete="done = $event" />
        <Text as="p" font-size="sm" color="muted">{{ done ? "Complete: " + done : "Typed: " + (code || "nothing yet") }}</Text>
      </div>
    `})},T={render:()=>({components:{PinInput:I},template:`
      <div class="flex flex-col gap-3">
        <PinInput label="PIN" mask default-value="12" />
        <PinInput label="Recovery code" type="alphanumeric" :length="5" size="sm" placeholder="·" />
        <PinInput label="Wrong code" invalid default-value="9999" />
        <PinInput label="Disabled" disabled default-value="42" />
      </div>
    `})};D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      PinInput
    },
    setup: () => ({
      args
    }),
    template: '<PinInput v-bind="args" />'
  })
}`,...D.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  name: "One-time code",
  render: () => ({
    components: {
      PinInput,
      Text
    },
    setup: () => ({
      code: ref(""),
      done: ref<string | null>(null)
    }),
    template: \`
      <div class="flex flex-col gap-3 items-start">
        <Text as="p">Enter the 6-digit code we sent you (try pasting 123456).</Text>
        <PinInput v-model="code" :length="6" @update:model-value="done = null" @complete="done = $event" />
        <Text as="p" font-size="sm" color="muted">{{ done ? "Complete: " + done : "Typed: " + (code || "nothing yet") }}</Text>
      </div>
    \`
  })
}`,...x.parameters?.docs?.source},description:{story:"Six digits; the complete code is reported once.",...x.parameters?.docs?.description}}};T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      PinInput
    },
    template: \`
      <div class="flex flex-col gap-3">
        <PinInput label="PIN" mask default-value="12" />
        <PinInput label="Recovery code" type="alphanumeric" :length="5" size="sm" placeholder="·" />
        <PinInput label="Wrong code" invalid default-value="9999" />
        <PinInput label="Disabled" disabled default-value="42" />
      </div>
    \`
  })
}`,...T.parameters?.docs?.source}}};const ae=["Default","OneTimeCode","States"];export{D as Default,x as OneTimeCode,T as States,ae as __namedExportsOrder,ne as default};
