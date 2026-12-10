import{M as D,N,e as T,r as _,y as b,m,c as v,l as C,z as w,B as a,D as S}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as x}from"./Text-CZYtXs8k.js";import{a as $}from"./icons-Bvh_VKfW.js";import{u as A}from"./useId-CGJzWRH8.js";import"./cn-CTdd_bgG.js";const y=Symbol("mild-ui:collapsible");function B(e){N(y,e)}function k(e){const o=D(y,null);if(!o)throw new Error(`<${e}> must be rendered inside <Collapsible>.`);return o}const O=["data-state","data-disabled"],r=T({__name:"Collapsible",props:{open:{type:Boolean,default:void 0},defaultOpen:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1}},emits:["update:open","change"],setup(e,{emit:o}){const n=e,t=o,s=v(()=>n.open!==void 0),p=_(n.defaultOpen),i=v(()=>s.value?!!n.open:p.value);function h(){if(n.disabled)return;const l=!i.value;s.value||(p.value=l),t("update:open",l),t("change",l)}return B({open:i,disabled:v(()=>n.disabled),contentId:`${A()}-content`,toggle:h}),(l,I)=>(C(),b("div",{class:"mild-collapsible","data-state":i.value?"open":"closed","data-disabled":e.disabled?"":void 0},[m(l.$slots,"default")],8,O))}});r.__docgenInfo={exportName:"default",displayName:"Collapsible",description:"",tags:{},props:[{name:"open",description:"`v-model:open`",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"undefined"}},{name:"defaultOpen",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],events:[{name:"update:open",type:{names:["boolean"]},description:"`v-model:open`"},{name:"change",type:{names:["boolean"]}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Collapsible/Collapsible.vue"]};const V=["aria-expanded","aria-controls","data-state","disabled"],M={key:0,class:"mild-collapsible-trigger__icon","aria-hidden":"true"},g=T({__name:"CollapsibleTrigger",props:{noIcon:{type:Boolean,default:!1}},emits:["click"],setup(e,{emit:o}){const n=o,{open:t,disabled:s,contentId:p,toggle:i}=k("CollapsibleTrigger");function h(l){n("click",l),l.defaultPrevented||i()}return(l,I)=>(C(),b("button",{type:"button","aria-expanded":a(t),"aria-controls":a(p),"data-state":a(t)?"open":"closed",disabled:a(s),class:"mild-collapsible-trigger",onClick:h},[m(l.$slots,"default"),e.noIcon?w("",!0):(C(),b("span",M,[m(l.$slots,"icon",{},()=>[S(a($))])]))],8,V))}});g.__docgenInfo={exportName:"default",displayName:"CollapsibleTrigger",description:"",tags:{},props:[{name:"noIcon",description:"Drop the chevron.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],events:[{name:"click",type:{names:["MouseEvent"]},description:"Fired before the toggle; `preventDefault()` cancels it."}],slots:[{name:"default"},{name:"icon",description:"Replaces the chevron."}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Collapsible/CollapsibleTrigger.vue"]};const q=["id","hidden","data-state"],f=T({__name:"CollapsibleContent",props:{forceMount:{type:Boolean,default:!0}},setup(e){const{open:o,contentId:n}=k("CollapsibleContent");return(t,s)=>a(o)||e.forceMount?(C(),b("div",{key:0,id:a(n),hidden:!a(o),"data-state":a(o)?"open":"closed",class:"mild-collapsible-content"},[m(t.$slots,"default")],8,q)):w("",!0)}});f.__docgenInfo={exportName:"default",displayName:"CollapsibleContent",description:"",tags:{},props:[{name:"forceMount",description:"Keep the content in the DOM (hidden) while closed. Default `true`.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"true"}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Collapsible/CollapsibleContent.vue"]};const L={title:"Disclosure/Collapsible",component:r,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A single disclosure: `CollapsibleTrigger` is a button with `aria-expanded` / `aria-controls` that shows or hides `CollapsibleContent`. Controlled through `v-model:open`, or uncontrolled with `defaultOpen`. Pattern: [WAI-ARIA APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/); keyboard tests: `packages/vue/src/components/Collapsible/Collapsible.test.ts`."}}},argTypes:{defaultOpen:{control:"boolean"},disabled:{control:"boolean"},"onUpdate:open":{action:"update:open"}}},d={render:e=>({components:{Collapsible:r,CollapsibleTrigger:g,CollapsibleContent:f,Text:x},setup:()=>({args:e}),template:`
      <Collapsible v-bind="args" class="w-96">
        <CollapsibleTrigger>Show details</CollapsibleTrigger>
        <CollapsibleContent><Text as="p">A single disclosure: a button with aria-expanded that shows or hides its content.</Text></CollapsibleContent>
      </Collapsible>
    `})},c={render:()=>({components:{Collapsible:r,CollapsibleTrigger:g,CollapsibleContent:f,Text:x},setup(){return{open:_(!0)}},template:`
      <div class="flex flex-col gap-3 w-96">
        <Collapsible v-model:open="open">
          <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
          <CollapsibleContent><Text as="p">Ships within 2 business days.</Text></CollapsibleContent>
        </Collapsible>
        <output class="text-sm">{{ open ? "open" : "closed" }}</output>
      </div>
    `})},u={render:()=>({components:{Collapsible:r,CollapsibleTrigger:g,CollapsibleContent:f,Text:x},template:`
      <Collapsible disabled class="w-96">
        <CollapsibleTrigger>Locked section</CollapsibleTrigger>
        <CollapsibleContent><Text as="p">Not reachable while disabled.</Text></CollapsibleContent>
      </Collapsible>
    `})};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Collapsible,
      CollapsibleTrigger,
      CollapsibleContent,
      Text
    },
    setup: () => ({
      args
    }),
    template: \`
      <Collapsible v-bind="args" class="w-96">
        <CollapsibleTrigger>Show details</CollapsibleTrigger>
        <CollapsibleContent><Text as="p">A single disclosure: a button with aria-expanded that shows or hides its content.</Text></CollapsibleContent>
      </Collapsible>
    \`
  })
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Collapsible,
      CollapsibleTrigger,
      CollapsibleContent,
      Text
    },
    setup() {
      const open = ref(true);
      return {
        open
      };
    },
    template: \`
      <div class="flex flex-col gap-3 w-96">
        <Collapsible v-model:open="open">
          <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
          <CollapsibleContent><Text as="p">Ships within 2 business days.</Text></CollapsibleContent>
        </Collapsible>
        <output class="text-sm">{{ open ? "open" : "closed" }}</output>
      </div>
    \`
  })
}`,...c.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Collapsible,
      CollapsibleTrigger,
      CollapsibleContent,
      Text
    },
    template: \`
      <Collapsible disabled class="w-96">
        <CollapsibleTrigger>Locked section</CollapsibleTrigger>
        <CollapsibleContent><Text as="p">Not reachable while disabled.</Text></CollapsibleContent>
      </Collapsible>
    \`
  })
}`,...u.parameters?.docs?.source}}};const W=["Default","Controlled","Disabled"];export{c as Controlled,d as Default,u as Disabled,W as __namedExportsOrder,L as default};
