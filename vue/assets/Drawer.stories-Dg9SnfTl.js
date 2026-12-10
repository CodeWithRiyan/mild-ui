import{M as k,N as O,e as u,f as v,j as D,A as C,l as y,m as g,c,v as $,r as b,h as a}from"./vue.esm-bundler-BK_0-O8C.js";import{a as z,_ as F}from"./DialogContent-BD2ACGSN.js";import{_ as d}from"./Button-BW5VhfxQ.js";import{b as S,_ as x,a as B}from"./DialogCloseButton-BlJ6JAWX.js";import{a as V,_ as N}from"./DialogFooter-BLxZdvtw.js";import{_ as E}from"./Text-CZYtXs8k.js";import"./cn-CTdd_bgG.js";import"./Portal-MYT4I7J-.js";import"./useId-CGJzWRH8.js";import"./overlay-stack-BgpenEjb.js";import"./useMachine-DPqRpNaS.js";import"./CloseButton-DkmpjC8n.js";import"./icons-Bvh_VKfW.js";import"./IconButton-CUW6O0qX.js";const h=Symbol("mild-ui:drawer");function A(e){O(h,e)}function q(){return k(h,null)}const m=u({inheritAttrs:!1,__name:"Drawer",props:{side:{default:"right"},size:{default:"md"},open:{type:Boolean},closeOnOverlayClick:{type:Boolean,default:!0},closeOnEscape:{type:Boolean,default:!0},initialFocus:{type:[null,Function],default:void 0},finalFocus:{type:[null,Function],default:void 0},blurOverlay:{type:Boolean,default:!1}},emits:["update:open"],setup(e,{emit:s}){const t=e,o=s;return A({side:c(()=>t.side),size:c(()=>t.size)}),(r,f)=>(y(),v(z,C({open:e.open,size:e.size,"close-on-overlay-click":e.closeOnOverlayClick,"close-on-escape":e.closeOnEscape,"initial-focus":e.initialFocus,"final-focus":e.finalFocus,"blur-overlay":e.blurOverlay},r.$attrs,{class:["mild-drawer-overlay",`mild-drawer-overlay--${e.side}`],"onUpdate:open":f[0]||(f[0]=_=>o("update:open",_))}),{default:D(()=>[g(r.$slots,"default")]),_:3},16,["open","size","close-on-overlay-click","close-on-escape","initial-focus","final-focus","blur-overlay","class"]))}});m.__docgenInfo={exportName:"default",displayName:"Drawer",description:"",tags:{},props:[{name:"side",description:'The side it slides in from. Default `"right"`.',required:!1,type:{name:"DrawerSide"},defaultValue:{func:!1,value:'"right"'}},{name:"size",description:'Its width (left, right) or height (top, bottom). Default `"md"`.',required:!1,type:{name:"DrawerSize"},defaultValue:{func:!1,value:'"md"'}},{name:"closeOnOverlayClick",defaultValue:{func:!1,value:"true"}},{name:"closeOnEscape",defaultValue:{func:!1,value:"true"}},{name:"initialFocus",defaultValue:{func:!1,value:"undefined"}},{name:"finalFocus",defaultValue:{func:!1,value:"undefined"}},{name:"blurOverlay",defaultValue:{func:!1,value:"false"}}],events:[{name:"update:open",type:{names:["boolean"]},description:"`v-model:open`: the user asked to close it."}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Drawer/Drawer.vue"]};const w=u({__name:"DrawerContent",setup(e){const s=q(),t=c(()=>{const o=s?.side.value??"right",r=s?.size.value??"md";return["mild-drawer",`mild-drawer--${o}`,`mild-drawer--${r}`]});return(o,r)=>(y(),v(F,{class:$(t.value)},{default:D(()=>[g(o.$slots,"default")]),_:3},8,["class"]))}});w.__docgenInfo={exportName:"default",displayName:"DrawerContent",description:"",tags:{},slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Drawer/DrawerContent.vue"]};const X={title:"Components/Drawer",component:m,tags:["autodocs"],parameters:{docs:{description:{component:"A modal dialog that slides in from a side of the screen: a Dialog (focus trap, Escape, the overlay, focus back to the trigger, scroll lock, on the shared overlay stack) whose panel, `DrawerContent`, is fixed to `side`. Compose it with the Dialog parts. Behaviour from `@mild-ui/primitives/dialog`; keyboard contract: `packages/test-cases/src/keyboard/drawer.keys.ts`."}}},args:{open:!1}},p=u({props:{side:{type:String,required:!0},defaultOpen:{type:Boolean,default:!1}},setup(e){const s=b(e.defaultOpen),t=()=>s.value=!1;return()=>[a(d,{variant:"outline",onClick:()=>s.value=!0},()=>`Open ${e.side}`),a(m,{open:s.value,side:e.side,"onUpdate:open":o=>s.value=o},()=>a(w,()=>[a(S,()=>[a(V,()=>"Filters"),a(x)]),a(B,()=>a(E,{as:"p"},()=>"Narrow the results by status, owner and date.")),a(N,()=>[a(d,{variant:"outline",onClick:t},()=>"Cancel"),a(d,{onClick:t},()=>"Apply")])]))]}}),l={render:()=>({components:{Demo:p},template:'<div class="p-6"><Demo side="right" /></div>'})},n={render:()=>({components:{Demo:p},template:`
      <div class="flex gap-3 p-6">
        <Demo side="left" />
        <Demo side="right" />
        <Demo side="top" />
        <Demo side="bottom" />
      </div>
    `})},i={render:()=>({components:{Demo:p},template:'<div class="p-6"><Demo side="right" default-open /></div>'})};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Demo
    },
    template: '<div class="p-6"><Demo side="right" /></div>'
  })
}`,...l.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Demo
    },
    template: \`
      <div class="flex gap-3 p-6">
        <Demo side="left" />
        <Demo side="right" />
        <Demo side="top" />
        <Demo side="bottom" />
      </div>
    \`
  })
}`,...n.parameters?.docs?.source},description:{story:"One drawer per side.",...n.parameters?.docs?.description}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Demo
    },
    template: '<div class="p-6"><Demo side="right" default-open /></div>'
  })
}`,...i.parameters?.docs?.source},description:{story:"Open on the right.",...i.parameters?.docs?.description}}};const Y=["Default","Sides","Open"];export{l as Default,i as Open,n as Sides,Y as __namedExportsOrder,X as default};
