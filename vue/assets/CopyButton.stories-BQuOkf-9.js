import{e as x,y as _,E as y,f as g,B as h,m as S,A as z,H as B,v as k,r as v,c as A,l as C,J as L}from"./vue.esm-bundler-BK_0-O8C.js";import{u as E}from"./useMachine-DPqRpNaS.js";import{c as D,h as V}from"./icons-Bvh_VKfW.js";import{_ as q}from"./Code-DZY7eODw.js";import"./cn-CTdd_bgG.js";class T extends Error{constructor(a,t){super(a==="unavailable"?"Copying is not available on this page (the clipboard needs https). Select the text and copy it yourself.":"The browser blocked the clipboard. Select the text and copy it yourself (Ctrl+C, or ⌘C on a Mac)."),this.name="ClipboardError",this.reason=a,t&&"cause"in t&&(this.cause=t.cause)}}async function N(e){const a=typeof navigator>"u"?void 0:navigator.clipboard;if(!a?.writeText)throw new T("unavailable");try{await a.writeText(e)}catch(t){throw new T("blocked",{cause:t})}}function $(e){const{button:a,getText:t,onStatusChange:c}=e,d=e.resetAfter??2e3;let s="idle",r=null,i=!1;function o(l,w){s=l,c?.(l,w),r!==null&&clearTimeout(r),r=null,l==="copied"&&(r=setTimeout(()=>o("idle",null),d))}async function n(){try{await N(t()),i||o("copied",null)}catch(l){i||o("error",l)}}const b=()=>{n()};return a.addEventListener("click",b),{button:a,copy:n,getStatus:()=>s,destroy:()=>{i=!0,r!==null&&clearTimeout(r),a.removeEventListener("click",b)}}}const I=["data-state"],H={class:"mild-copy-button__label"},M=["data-state"],u=x({inheritAttrs:!1,__name:"CopyButton",props:{value:{},label:{default:"Copy"},copiedLabel:{default:"Copied"},resetAfter:{default:2e3},size:{default:"md"},ui:{default:void 0}},emits:["copy","error"],setup(e,{emit:a}){const t=e,c=a,d=v(null),s=v("idle"),r=v(null);E(d,(o,n)=>$({button:o,...n}),()=>({getText:()=>t.value,resetAfter:t.resetAfter,onStatusChange:(o,n)=>{s.value=o,r.value=n,o==="copied"&&c("copy",t.value),o==="error"&&n&&c("error",n)}}),void 0,()=>t.resetAfter);const i=A(()=>s.value==="copied"?t.copiedLabel:s.value==="error"?r.value?.message??"":"");return(o,n)=>(C(),_("span",{class:k(["mild-copy-button",`mild-copy-button--${e.size}`,e.ui?.root])},[y("button",z({ref_key:"button",ref:d,type:"button","data-state":s.value},o.$attrs,{class:"mild-copy-button__button"}),[s.value==="copied"?(C(),g(h(D),{key:0})):(C(),g(h(V),{key:1})),y("span",H,[S(o.$slots,"default",{},()=>[L(B(e.label),1)])])],16,I),y("span",{role:"status","aria-live":"polite","data-state":s.value,class:k(["mild-copy-button__status",e.ui?.status])},B(i.value),11,M)],2))}});u.__docgenInfo={exportName:"default",displayName:"CopyButton",description:"",tags:{},props:[{name:"value",description:"The text to copy.",required:!0,type:{name:"string"}},{name:"label",description:'The button\'s text (or the default slot). Default `"Copy"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Copy"'}},{name:"copiedLabel",description:'Announced (and shown) after copying. Default `"Copied"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Copied"'}},{name:"resetAfter",description:'How long "Copied" stays, in ms. Default `2000`.',required:!1,type:{name:"number"},defaultValue:{func:!1,value:"2000"}},{name:"size",description:'Default `"md"`.',required:!1,type:{name:"CompositeSize"},defaultValue:{func:!1,value:'"md"'}},{name:"ui",required:!1,type:{name:`{
    root?: string;
    status?: string;
}`},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"copy",type:{names:["string"]},description:"The text is on the clipboard."},{name:"error",type:{names:["ClipboardError"]},description:"The clipboard is missing or blocked (the message is shown too)."}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/CopyButton/CopyButton.vue"]};const G={title:"Components/CopyButton",component:u,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Copies `value` with `navigator.clipboard.writeText`. A polite live region (`role="status"`) says "Copied"; if the clipboard is missing (an http page) or blocked (a permission, an iframe), it says so and how to copy by hand. Behaviour from `@mild-ui/primitives/clipboard`; keyboard contract: `packages/test-cases/src/keyboard/copy-button.keys.ts`.'}}},argTypes:{size:{control:"radio",options:["sm","md","lg"]},onCopy:{action:"copy"},onError:{action:"error"}},args:{value:"pnpm add @mild-ui/vue"}},p={render:e=>({components:{Code:q,CopyButton:u},setup:()=>({args:e}),template:'<div class="flex items-center gap-3"><Code>{{ args.value }}</Code><CopyButton v-bind="args" /></div>'})},m={args:{value:"https://mild-ui.dev/docs",label:"Copy link",copiedLabel:"Link copied"},render:e=>({components:{CopyButton:u},setup:()=>({args:e}),template:'<CopyButton v-bind="args" />'})},f={render:()=>({components:{CopyButton:u},template:`
      <div class="flex items-center gap-3">
        <CopyButton value="sm" size="sm" />
        <CopyButton value="md" />
        <CopyButton value="lg" size="lg" />
        <CopyButton value="disabled" disabled />
      </div>
    `})};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Code,
      CopyButton
    },
    setup: () => ({
      args
    }),
    template: '<div class="flex items-center gap-3"><Code>{{ args.value }}</Code><CopyButton v-bind="args" /></div>'
  })
}`,...p.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    value: "https://mild-ui.dev/docs",
    label: "Copy link",
    copiedLabel: "Link copied"
  },
  render: args => ({
    components: {
      CopyButton
    },
    setup: () => ({
      args
    }),
    template: '<CopyButton v-bind="args" />'
  })
}`,...m.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      CopyButton
    },
    template: \`
      <div class="flex items-center gap-3">
        <CopyButton value="sm" size="sm" />
        <CopyButton value="md" />
        <CopyButton value="lg" size="lg" />
        <CopyButton value="disabled" disabled />
      </div>
    \`
  })
}`,...f.parameters?.docs?.source}}};const K=["Default","CustomLabels","Sizes"];export{m as CustomLabels,p as Default,f as Sizes,K as __namedExportsOrder,G as default};
