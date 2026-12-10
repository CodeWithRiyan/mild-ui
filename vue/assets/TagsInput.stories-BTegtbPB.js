import{e as O,G as q,y as v,E as k,B as w,v as h,F as B,K as S,z as C,A as $,H as E,r as D,c as z,l as g,D as L,j,J as N}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as R}from"./Text-CZYtXs8k.js";import{u as F}from"./useMachine-DPqRpNaS.js";import{u as _}from"./useControllable-BqdUCm5m.js";import{_ as J}from"./Tag-DK6fWMqC.js";import"./cn-CTdd_bgG.js";import"./icons-Bvh_VKfW.js";function A(e,a=","){return e.split(a).flatMap(t=>t.split(/\r?\n/)).map(t=>t.trim()).filter(Boolean)}function K(e,a,{allowDuplicates:t=!1,max:c,validate:m}={}){const l=[...e],r=[],o=new Set(l.map(n=>n.toLowerCase()));for(const n of a){const p=m?.(n)??null;p!==null?r.push({tag:n,reason:"invalid",message:p}):!t&&o.has(n.toLowerCase())?r.push({tag:n,reason:"duplicate",message:`"${n}" is already added.`}):c!==void 0&&l.length>=c?r.push({tag:n,reason:"max",message:`"${n}" was not added: at most ${c}.`}):(l.push(n),o.add(n.toLowerCase()))}return{tags:l,rejected:r}}function M(e){const{input:a,onAdd:t,onRemoveLast:c}=e,m=e.delimiter??",";let l=e.disabled??!1;function r(){const s=A(a.value,m);return a.value="",s.length===0?!1:(t?.(s),!0)}function o(s){if(!(l||s.isComposing))if(s.key==="Enter"||s.key===m){if(s.key==="Enter"&&a.value.trim()==="")return;s.preventDefault(),r()}else s.key==="Backspace"&&a.value===""&&(s.preventDefault(),c?.())}function n(s){if(l)return;const d=s.clipboardData?.getData("text")??"";if(!d.includes(m)&&!/\r?\n/.test(d))return;s.preventDefault();const f=a.selectionStart??a.value.length,i=a.selectionEnd??a.value.length,u=a.value.slice(0,f)+d+a.value.slice(i);a.value="";const b=A(u,m);b.length>0&&t?.(b)}function p(){!l&&e.addOnBlur&&r()}return a.addEventListener("keydown",o),a.addEventListener("paste",n),a.addEventListener("blur",p),{input:a,setDisabled:s=>{l=s},destroy:()=>{a.removeEventListener("keydown",o),a.removeEventListener("paste",n),a.removeEventListener("blur",p)}}}const P=["data-invalid","data-disabled"],G=["aria-label"],H=["disabled","readonly","aria-invalid"],U=["name","value"],y=O({inheritAttrs:!1,__name:"TagsInput",props:{modelValue:{default:void 0},defaultValue:{default:()=>[]},delimiter:{default:","},allowDuplicates:{type:Boolean,default:!1},max:{default:void 0},validate:{type:Function,default:void 0},addOnBlur:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},readOnly:{type:Boolean,default:!1},invalid:{type:Boolean,default:!1},size:{default:"md"},name:{default:void 0},ui:{default:void 0}},emits:["update:modelValue","reject"],setup(e,{emit:a}){const t=e,c=a,m=q(),l=_(()=>t.modelValue,t.defaultValue,d=>c("update:modelValue",d)),r=D(""),o=D(null);function n(d){const f=l.value.value,{tags:i,rejected:u}=K(f,d,{allowDuplicates:t.allowDuplicates,max:t.max,validate:t.validate});r.value=u.map(b=>b.message).join(" "),u.length>0&&c("reject",u),i.length!==f.length&&l.set(i)}function p(d){r.value="",l.set(l.value.value.filter((f,i)=>i!==d))}F(o,(d,f)=>M({input:d,...f}),()=>({delimiter:t.delimiter,addOnBlur:t.addOnBlur,disabled:t.disabled||t.readOnly,onAdd:n,onRemoveLast:()=>{l.value.value.length>0&&p(l.value.value.length-1)}}),d=>d.setDisabled(t.disabled||t.readOnly),()=>[t.delimiter,t.addOnBlur]);const s=z(()=>m["aria-label"]??"Tags");return(d,f)=>(g(),v("div",{class:h(["mild-tags-input",`mild-tags-input--${e.size}`,e.ui?.root]),"data-invalid":e.invalid?"":void 0,"data-disabled":e.disabled?"":void 0},[k("div",{class:h(["mild-tags-input__field",e.ui?.field])},[w(l).value.value.length>0?(g(),v("ul",{key:0,"aria-label":s.value,class:h(["mild-tags-input__tags",e.ui?.tags])},[(g(!0),v(B,null,S(w(l).value.value,(i,u)=>(g(),v("li",{key:`${i}-${u}`},[L(J,{size:"sm",closable:"",disabled:e.disabled||e.readOnly,class:h(e.ui?.tag),onClose:b=>{p(u),o.value?.focus()}},{default:j(()=>[N(E(i),1)]),_:2},1032,["disabled","class","onClose"])]))),128))],10,G)):C("",!0),k("input",$({ref_key:"input",ref:o,type:"text",autocomplete:"off",disabled:e.disabled,readonly:e.readOnly,"aria-invalid":e.invalid?"true":void 0},d.$attrs,{class:"mild-tags-input__input"}),null,16,H)],2),k("p",{role:"status","aria-live":"polite",class:h(["mild-tags-input__message",e.ui?.message])},E(r.value),3),e.name!==void 0?(g(!0),v(B,{key:0},S(w(l).value.value,(i,u)=>(g(),v("input",{key:`${i}-${u}`,type:"hidden",name:e.name,value:i},null,8,U))),128)):C("",!0)],10,P))}});y.__docgenInfo={exportName:"default",displayName:"TagsInput",description:"",tags:{},props:[{name:"modelValue",description:"`v-model`: the tags.",required:!1,type:{name:"Array",elements:[{name:"string"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"Array",elements:[{name:"string"}]},defaultValue:{func:!1,value:"() => []"}},{name:"delimiter",description:'The character that ends a tag as it is typed. Default `","`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'","'}},{name:"allowDuplicates",description:"Keep a tag equal to one already there. Default `false`.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"max",description:"The most tags.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"undefined"}},{name:"validate",description:"Returns a message for a tag that may not be added, else `null`.",required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:"undefined"}},{name:"addOnBlur",description:"Add the typed text when the field is left. Default `false`.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"readOnly",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"invalid",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"size",description:'Default `"md"`.',required:!1,type:{name:"CompositeSize"},defaultValue:{func:!1,value:'"md"'}},{name:"name",description:"Submits the tags through hidden inputs (`name`, once per tag).",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"ui",required:!1,type:{name:`{
    root?: string;
    field?: string;
    tags?: string;
    tag?: string;
    message?: string;
}`},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:modelValue",type:{names:["Array"],elements:[{name:"string"}]},description:"`v-model`"},{name:"reject",type:{names:["Array"],elements:[{name:"TagRejection"}]},description:"The tags that were not added, and why."}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/TagsInput/TagsInput.vue"]};const le={title:"Components/TagsInput",component:y,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Tags typed into a field: Enter or a comma adds one, Backspace in the empty input removes the last, a paste of "a, b, c" adds three. A duplicate, a tag past `max` or one `validate` refuses is not added, and a polite status says why. Behaviour from `@mild-ui/primitives/tags-input`; keyboard contract: `packages/test-cases/src/keyboard/tags-input.keys.ts`.'}}},argTypes:{size:{control:"radio",options:["sm","md","lg"]},max:{control:"number"},allowDuplicates:{control:"boolean"},disabled:{control:"boolean"},invalid:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{defaultValue:["design","tokens"]}},V={render:e=>({components:{TagsInput:y},setup:()=>({args:e}),template:'<div class="w-80"><TagsInput v-bind="args" aria-label="Topics" placeholder="Add a topic" /></div>'})},Q=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)?null:`"${e}" is not an email address.`,T={args:{defaultValue:["ada@example.com"],max:3,validate:Q},render:e=>({components:{TagsInput:y},setup:()=>({args:e}),template:'<div class="w-96"><TagsInput v-bind="args" aria-label="Invite" placeholder="Email, then Enter" /></div>'})},x={render:()=>({components:{TagsInput:y},template:`
      <div class="flex flex-col gap-3 w-80">
        <TagsInput aria-label="Small" size="sm" :default-value="['one']" />
        <TagsInput aria-label="Invalid" invalid placeholder="At least one" />
        <TagsInput aria-label="Disabled" disabled :default-value="['locked']" />
      </div>
    `})},I={render:()=>({components:{TagsInput:y,Text:R},setup:()=>({value:D(["react"])}),template:`
      <div class="flex flex-col gap-2 w-80">
        <TagsInput v-model="value" aria-label="Skills" />
        <Text as="p" font-size="sm" color="muted">Value: {{ JSON.stringify(value) }}</Text>
      </div>
    `})};V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      TagsInput
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-80"><TagsInput v-bind="args" aria-label="Topics" placeholder="Add a topic" /></div>'
  })
}`,...V.parameters?.docs?.source}}};T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  args: {
    defaultValue: ["ada@example.com"],
    max: 3,
    validate: emailCheck
  },
  render: args => ({
    components: {
      TagsInput
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-96"><TagsInput v-bind="args" aria-label="Invite" placeholder="Email, then Enter" /></div>'
  })
}`,...T.parameters?.docs?.source},description:{story:'At most three, each an email address: paste "a@x.io, b@y.io, nope".',...T.parameters?.docs?.description}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      TagsInput
    },
    template: \`
      <div class="flex flex-col gap-3 w-80">
        <TagsInput aria-label="Small" size="sm" :default-value="['one']" />
        <TagsInput aria-label="Invalid" invalid placeholder="At least one" />
        <TagsInput aria-label="Disabled" disabled :default-value="['locked']" />
      </div>
    \`
  })
}`,...x.parameters?.docs?.source}}};I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      TagsInput,
      Text
    },
    setup: () => ({
      value: ref<string[]>(["react"])
    }),
    template: \`
      <div class="flex flex-col gap-2 w-80">
        <TagsInput v-model="value" aria-label="Skills" />
        <Text as="p" font-size="sm" color="muted">Value: {{ JSON.stringify(value) }}</Text>
      </div>
    \`
  })
}`,...I.parameters?.docs?.source}}};const se=["Default","Rules","States","Controlled"];export{I as Controlled,V as Default,T as Rules,x as States,se as __namedExportsOrder,le as default};
