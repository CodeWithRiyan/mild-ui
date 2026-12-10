import{e as s,m as l,b as d,y as M,v as f,l as c,r,f as C,j as g}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as x}from"./Text-CZYtXs8k.js";import{p as h,u as _,_ as b,a as I,b as k,c as S,M as T,d as y,e as v}from"./MenuSubContent-DNn5KyAa.js";import"./cn-CTdd_bgG.js";import"./overlay-stack-BgpenEjb.js";import"./positioner-DvqcNMp1.js";import"./useMachine-DPqRpNaS.js";import"./Portal-MYT4I7J-.js";import"./useControllable-BqdUCm5m.js";import"./icons-Bvh_VKfW.js";import"./_plugin-vue_export-helper-DlAUqK2U.js";import"./useId-CGJzWRH8.js";const i=s({__name:"ContextMenu",props:{open:{type:Boolean,default:void 0},defaultOpen:{type:Boolean,default:!1}},emits:["update:open"],setup(n,{emit:e}){const t=n,a=e;return h("context",t,o=>a("update:open",o)),(o,w)=>l(o.$slots,"default")}});i.__docgenInfo={exportName:"default",displayName:"ContextMenu",description:"",tags:{},props:[{name:"open",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"undefined"}},{name:"defaultOpen",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],events:[{name:"update:open",type:{names:["boolean"]},description:"`v-model:open`"}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/ContextMenu/ContextMenu.vue"]};const m=s({__name:"ContextMenuTrigger",props:{outlined:{type:Boolean,default:!1}},setup(n){const e=_("ContextMenuTrigger");if(e.kind!=="context")throw new Error("<ContextMenuTrigger> must be rendered inside <ContextMenu>.");const t=r(null);return d(()=>{e.area.value=t.value}),(a,o)=>(c(),M("div",{ref_key:"element",ref:t,class:f(["mild-context-menu-trigger",n.outlined&&"mild-context-menu-trigger--outlined"])},[l(a.$slots,"default")],2))}});m.__docgenInfo={exportName:"default",displayName:"ContextMenuTrigger",description:"",tags:{},props:[{name:"outlined",description:"A dashed outline around the area.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/ContextMenu/ContextMenuTrigger.vue"]};const p=s({__name:"ContextMenuContent",setup(n){return(e,t)=>(c(),C(b,null,{default:g(()=>[l(e.$slots,"default")]),_:3}))}});p.__docgenInfo={exportName:"default",displayName:"ContextMenuContent",description:"",tags:{},slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/ContextMenu/ContextMenuContent.vue"]};const D={title:"Overlay/ContextMenu",component:i,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"A menu that opens at the pointer on a right click in its trigger area, or at the focused element with the menu key or Shift+F10. It is a Menu: the same items, submenus and keyboard (see Overlay/Menu), from `@mild-ui/primitives/menu`. Escape gives focus back to where it was."}}},argTypes:{"onUpdate:open":{action:"update:open"}}},u={render:()=>({components:{ContextMenu:i,ContextMenuContent:p,ContextMenuTrigger:m,MenuCheckboxItem:v,MenuItem:y,MenuSeparator:T,MenuSub:S,MenuSubContent:k,MenuSubTrigger:I,Text:x},setup:()=>({ruler:r(!1),last:r("nothing yet")}),template:`
      <ContextMenu>
        <ContextMenuTrigger outlined class="w-80 h-40 flex flex-col items-center justify-center gap-2">
          <Text as="p">Right-click in this area</Text>
          <Text as="p" font-size="sm" color="muted">Last action: {{ last }}. Ruler {{ ruler ? "on" : "off" }}.</Text>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Canvas actions">
          <MenuItem shortcut="⌘X" @select="last = 'cut'">Cut</MenuItem>
          <MenuItem shortcut="⌘C" @select="last = 'copy'">Copy</MenuItem>
          <MenuItem shortcut="⌘V" @select="last = 'paste'">Paste</MenuItem>
          <MenuSub>
            <MenuSubTrigger>Arrange</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem @select="last = 'bring to front'">Bring to front</MenuItem>
              <MenuItem @select="last = 'send to back'">Send to back</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuCheckboxItem v-model:checked="ruler">Show ruler</MenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
    `})};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      ContextMenu,
      ContextMenuContent,
      ContextMenuTrigger,
      MenuCheckboxItem,
      MenuItem,
      MenuSeparator,
      MenuSub,
      MenuSubContent,
      MenuSubTrigger,
      Text
    },
    setup: () => ({
      ruler: ref(false),
      last: ref("nothing yet")
    }),
    template: \`
      <ContextMenu>
        <ContextMenuTrigger outlined class="w-80 h-40 flex flex-col items-center justify-center gap-2">
          <Text as="p">Right-click in this area</Text>
          <Text as="p" font-size="sm" color="muted">Last action: {{ last }}. Ruler {{ ruler ? "on" : "off" }}.</Text>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Canvas actions">
          <MenuItem shortcut="⌘X" @select="last = 'cut'">Cut</MenuItem>
          <MenuItem shortcut="⌘C" @select="last = 'copy'">Copy</MenuItem>
          <MenuItem shortcut="⌘V" @select="last = 'paste'">Paste</MenuItem>
          <MenuSub>
            <MenuSubTrigger>Arrange</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem @select="last = 'bring to front'">Bring to front</MenuItem>
              <MenuItem @select="last = 'send to back'">Send to back</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuCheckboxItem v-model:checked="ruler">Show ruler</MenuCheckboxItem>
        </ContextMenuContent>
      </ContextMenu>
    \`
  })
}`,...u.parameters?.docs?.source}}};const L=["Default"];export{u as Default,L as __namedExportsOrder,D as default};
