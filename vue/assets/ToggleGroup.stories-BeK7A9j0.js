import{M as N,N as F,e as _,r as A,y as O,m as q,v as j,c as d,l as E,f as M,j as $,B as x}from"./vue.esm-bundler-BK_0-O8C.js";import{c as V}from"./createLucideIcon-CCII1jqt.js";import{_ as P}from"./Toggle-AgXcEXnP.js";import{c as W}from"./cn-CTdd_bgG.js";import{u as H}from"./useMachine-DPqRpNaS.js";import{U as K}from"./underline-CBHQ9bt-.js";import{I as J,B as Q}from"./italic-BYfU7sTe.js";function z(l){return l.hasAttribute("disabled")||l.getAttribute("aria-disabled")==="true"}function k(l){return l.getAttribute("data-value")??(l.textContent??"").trim()}function X(l){const{element:a,multiple:o=!1,loop:f=!0,onChange:v}=l;let r=[...l.value??[]],g=[],u=null;a.hasAttribute("role")||a.setAttribute("role","group");function I(){g=Array.from(a.querySelectorAll("[aria-pressed]")),u&&!g.includes(u)&&(u=null)}function p(){return g.filter(e=>!z(e))}function c(){const e=p(),t=(u&&!z(u)?u:null)??e.find(i=>r.includes(k(i)))??e[0];for(const i of g)i.setAttribute("aria-pressed",String(r.includes(k(i)))),i.setAttribute("tabindex",i===t?"0":"-1")}function n(e){if(z(e))return;const t=k(e),i=r.includes(t);o?r=i?r.filter(m=>m!==t):[...r,t]:r=i?[]:[t],u=e,c(),v?.([...r])}function s(e){e&&(u=e,c(),e.focus())}function w(e){const t=p();if(t.length===0)return;const i=t.indexOf(document.activeElement);if(i===-1){s(t[0]);return}let m=i+e;if(m<0||m>=t.length){if(!f)return;m=(m+t.length)%t.length}s(t[m])}function C(e){switch(e.key){case"ArrowRight":case"ArrowDown":e.preventDefault(),w(1);break;case"ArrowLeft":case"ArrowUp":e.preventDefault(),w(-1);break;case"Home":e.preventDefault(),s(p()[0]);break;case"End":{e.preventDefault();const t=p();s(t[t.length-1]);break}case" ":case"Enter":{const t=g.find(i=>i===e.target);if(!t||t.tagName==="BUTTON")return;e.preventDefault(),n(t);break}}}function L(e){const t=e.target.closest("[aria-pressed]");!t||!g.includes(t)||n(t)}function B(e){const t=g.find(i=>i===e.target);t&&(u=t,c())}return a.addEventListener("keydown",C),a.addEventListener("click",L),a.addEventListener("focusin",B),I(),c(),{element:a,getValue:()=>[...r],setValue:e=>{r=[...e],c()},refresh:()=>{I(),c()},destroy:()=>{a.removeEventListener("keydown",C),a.removeEventListener("click",L),a.removeEventListener("focusin",B)}}}const R=Symbol("mild-ui:toggle-group");function Y(l){F(R,l)}function Z(){const l=N(R,null);if(!l)throw new Error("<ToggleGroupItem> must be rendered inside <ToggleGroup>.");return l}const ee=["data-orientation","aria-disabled"],T=_({__name:"ToggleGroup",props:{type:{default:"single"},modelValue:{default:void 0},defaultValue:{default:void 0},variant:{default:"ghost"},size:{default:"md"},orientation:{default:"horizontal"},attached:{type:Boolean,default:!1},loop:{type:Boolean,default:!0},disabled:{type:Boolean,default:!1}},emits:["update:modelValue","change"],setup(l,{emit:a}){const o=l,f=a;function v(n){return n==null?[]:Array.isArray(n)?n:[n]}const r=d(()=>o.type==="multiple"),g=A(null),u=A(v(o.defaultValue)),I=d(()=>o.modelValue!==void 0),p=d(()=>I.value?v(o.modelValue):u.value);H(g,(n,s)=>X({element:n,...s}),()=>({multiple:r.value,loop:o.loop,value:p.value,onChange:n=>{I.value||(u.value=n);const s=r.value?n:n[0]??null;f("update:modelValue",s),f("change",s)}}),(n,s)=>{n.refresh(),n.setValue(s.value)},()=>[r.value,o.loop]),Y({value:p,variant:d(()=>o.variant),size:d(()=>o.size),disabled:d(()=>o.disabled)});const c=d(()=>W("mild-toggle-group",o.attached&&"mild-toggle-group--attached",o.orientation==="vertical"&&"mild-toggle-group--vertical"));return(n,s)=>(E(),O("div",{ref_key:"element",ref:g,role:"group",class:j(c.value),"data-orientation":l.orientation,"aria-disabled":l.disabled||void 0},[q(n.$slots,"default")],10,ee))}});T.__docgenInfo={exportName:"default",displayName:"ToggleGroup",description:"",tags:{},props:[{name:"type",description:'`"single"` (default): at most one pressed, pressing it again clears. `"multiple"`: any number.',required:!1,type:{name:"ToggleGroupType"},defaultValue:{func:!1,value:'"single"'}},{name:"modelValue",description:"`v-model`: `string | null` for single, `string[]` for multiple.",required:!1,type:{name:"union",elements:[{name:"string"},{name:"Array",elements:[{name:"string"}]},{name:"null"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",description:"Initial value when uncontrolled.",required:!1,type:{name:"union",elements:[{name:"string"},{name:"Array",elements:[{name:"string"}]},{name:"null"}]},defaultValue:{func:!1,value:"undefined"}},{name:"variant",required:!1,type:{name:"ToggleVariant"},defaultValue:{func:!1,value:'"ghost"'}},{name:"size",required:!1,type:{name:"ToggleSize"},defaultValue:{func:!1,value:'"md"'}},{name:"orientation",required:!1,type:{name:"ToggleGroupOrientation"},defaultValue:{func:!1,value:'"horizontal"'}},{name:"attached",description:"Join the toggles into one bar.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"loop",description:"Wrap from the last toggle to the first with the Arrow keys. Default `true`.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"true"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],events:[{name:"update:modelValue",type:{names:["union"],elements:[{name:"string"},{name:"Array",elements:[{name:"string"}]},{name:"null"}]},description:"`v-model`: `string | null` for single, `string[]` for multiple."},{name:"change",type:{names:["union"],elements:[{name:"string"},{name:"Array",elements:[{name:"string"}]},{name:"null"}]}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/ToggleGroup/ToggleGroup.vue"]};const h=_({__name:"ToggleGroupItem",props:{value:{},variant:{default:void 0},size:{default:void 0},disabled:{type:Boolean,default:!1}},setup(l){const a=l,o=Z(),f=d(()=>o.value.value.includes(a.value)),v=d(()=>o.disabled.value||a.disabled);return(r,g)=>(E(),M(x(P),{pressed:f.value,variant:l.variant??x(o).variant.value,size:l.size??x(o).size.value,disabled:v.value,"data-value":l.value,class:"mild-toggle-group__item"},{default:$(()=>[q(r.$slots,"default")]),_:3},8,["pressed","variant","size","disabled","data-value"]))}});h.__docgenInfo={exportName:"default",displayName:"ToggleGroupItem",description:"",tags:{},props:[{name:"value",description:"The value this item adds to the group's value while pressed.",required:!0,type:{name:"string"}},{name:"variant",required:!1,type:{name:"ToggleVariant"},defaultValue:{func:!1,value:"undefined"}},{name:"size",required:!1,type:{name:"ToggleSize"},defaultValue:{func:!1,value:"undefined"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/ToggleGroup/ToggleGroupItem.vue"]};const S=V("AlignCenterIcon",[["line",{x1:"21",x2:"3",y1:"6",y2:"6",key:"1fp77t"}],["line",{x1:"17",x2:"7",y1:"12",y2:"12",key:"rsh8ii"}],["line",{x1:"19",x2:"5",y1:"18",y2:"18",key:"1t0tuv"}]]),D=V("AlignLeftIcon",[["line",{x1:"21",x2:"3",y1:"6",y2:"6",key:"1fp77t"}],["line",{x1:"15",x2:"3",y1:"12",y2:"12",key:"v6grx8"}],["line",{x1:"17",x2:"3",y1:"18",y2:"18",key:"1awlsn"}]]),U=V("AlignRightIcon",[["line",{x1:"21",x2:"3",y1:"6",y2:"6",key:"1fp77t"}],["line",{x1:"21",x2:"9",y1:"12",y2:"12",key:"1uyos4"}],["line",{x1:"21",x2:"7",y1:"18",y2:"18",key:"1g9eri"}]]),ue={title:"Components/ToggleGroup",component:T,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Presses one (`type="single"`) or many (`type="multiple"`) `ToggleGroupItem`s with one tab stop and Arrow/Home/End keys, driven by `@mild-ui/primitives/toggle-group`; `v-model` holds the pressed value(s). Pattern: [WAI-ARIA APG toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) for the roving focus; keyboard tests: `packages/vue/src/components/ToggleGroup/ToggleGroup.test.ts`.'}}},argTypes:{variant:{control:"radio",options:["ghost","outline"]},size:{control:"radio",options:["sm","md","lg"]},orientation:{control:"radio",options:["horizontal","vertical"]},attached:{control:"boolean"},loop:{control:"boolean"},disabled:{control:"boolean"}},args:{defaultValue:"left"}},b={render:l=>({components:{ToggleGroup:T,ToggleGroupItem:h,AlignLeftIcon:D,AlignCenterIcon:S,AlignRightIcon:U},setup:()=>({args:l}),template:`
      <ToggleGroup aria-label="Alignment" v-bind="args">
        <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon :size="16" /></ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon :size="16" /></ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right"><AlignRightIcon :size="16" /></ToggleGroupItem>
      </ToggleGroup>
    `})},y={render:()=>({components:{ToggleGroup:T,ToggleGroupItem:h,AlignLeftIcon:D,AlignCenterIcon:S,AlignRightIcon:U},setup(){return{align:A("left")}},template:`
      <div class="flex flex-col gap-3">
        <ToggleGroup aria-label="Alignment" v-model="align" attached variant="outline">
          <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Align right"><AlignRightIcon :size="16" /></ToggleGroupItem>
        </ToggleGroup>
        <output class="text-sm">{{ align ?? "none" }}</output>
      </div>
    `})},G={render:()=>({components:{ToggleGroup:T,ToggleGroupItem:h,BoldIcon:Q,ItalicIcon:J,UnderlineIcon:K},setup(){return{format:A(["bold"])}},template:`
      <div class="flex flex-col gap-3">
        <ToggleGroup aria-label="Format" type="multiple" v-model="format">
          <ToggleGroupItem value="bold" aria-label="Bold"><BoldIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic"><ItalicIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline" disabled><UnderlineIcon :size="16" /></ToggleGroupItem>
        </ToggleGroup>
        <output class="text-sm">{{ format.join(", ") || "none" }}</output>
      </div>
    `})};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      ToggleGroup,
      ToggleGroupItem,
      AlignLeftIcon,
      AlignCenterIcon,
      AlignRightIcon
    },
    setup: () => ({
      args
    }),
    template: \`
      <ToggleGroup aria-label="Alignment" v-bind="args">
        <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon :size="16" /></ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon :size="16" /></ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right"><AlignRightIcon :size="16" /></ToggleGroupItem>
      </ToggleGroup>
    \`
  })
}`,...b.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      ToggleGroup,
      ToggleGroupItem,
      AlignLeftIcon,
      AlignCenterIcon,
      AlignRightIcon
    },
    setup() {
      const align = ref<string | null>("left");
      return {
        align
      };
    },
    template: \`
      <div class="flex flex-col gap-3">
        <ToggleGroup aria-label="Alignment" v-model="align" attached variant="outline">
          <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Align right"><AlignRightIcon :size="16" /></ToggleGroupItem>
        </ToggleGroup>
        <output class="text-sm">{{ align ?? "none" }}</output>
      </div>
    \`
  })
}`,...y.parameters?.docs?.source}}};G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      ToggleGroup,
      ToggleGroupItem,
      BoldIcon,
      ItalicIcon,
      UnderlineIcon
    },
    setup() {
      const format = ref<string[]>(["bold"]);
      return {
        format
      };
    },
    template: \`
      <div class="flex flex-col gap-3">
        <ToggleGroup aria-label="Format" type="multiple" v-model="format">
          <ToggleGroupItem value="bold" aria-label="Bold"><BoldIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic"><ItalicIcon :size="16" /></ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline" disabled><UnderlineIcon :size="16" /></ToggleGroupItem>
        </ToggleGroup>
        <output class="text-sm">{{ format.join(", ") || "none" }}</output>
      </div>
    \`
  })
}`,...G.parameters?.docs?.source}}};const se=["Default","Single","Multiple"];export{b as Default,G as Multiple,y as Single,se as __namedExportsOrder,ue as default};
