import{j as a}from"./jsx-runtime-DSvmvvsx.js";import{A as e,a as o}from"./Avatar-COh-CTSe.js";import"./index-B0WjJBI_.js";import"./_commonjsHelpers-CqkleIqs.js";import"./icons-4NOrAozn.js";import"./cn-BaF2GUMg.js";import"./styling-uCqKwP1C.js";const u={title:"Data Display/Avatar",component:e,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A person\'s picture, or their initials while it loads / when it fails. `AvatarGroup` overlaps avatars and replaces those beyond `max` with a "+N" avatar.'}}},argTypes:{src:{control:"text"},name:{control:"text"},size:{control:"select",options:["xs","sm","md","lg","xl","2xl"]},shape:{control:"radio",options:["circle","square"]},status:{control:"select",options:[void 0,"online","offline","busy","away"]},bordered:{control:"boolean"}},args:{name:"Ada Lovelace"}},r={},s={render:()=>a.jsxs("div",{className:"flex items-center gap-4",children:[a.jsx(e,{name:"Ada Lovelace",size:"sm"}),a.jsx(e,{name:"Grace Hopper",status:"online"}),a.jsx(e,{src:"https://i.pravatar.cc/96?img=5",name:"Alan Turing",size:"lg",status:"busy"}),a.jsx(e,{src:"broken.png",name:"Edsger Dijkstra",size:"xl",shape:"square",bordered:!0}),a.jsx(e,{size:"2xl"})]})},t={name:"AvatarGroup",render:()=>a.jsxs(o,{max:3,size:"md","aria-label":"Assignees",children:[a.jsx(e,{name:"Ada Lovelace"}),a.jsx(e,{name:"Grace Hopper"}),a.jsx(e,{name:"Alan Turing"}),a.jsx(e,{name:"Edsger Dijkstra"}),a.jsx(e,{name:"Barbara Liskov"})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{} satisfies Story",...r.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex items-center gap-4">
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Grace Hopper" status="online" />
      <Avatar src="https://i.pravatar.cc/96?img=5" name="Alan Turing" size="lg" status="busy" />
      <Avatar src="broken.png" name="Edsger Dijkstra" size="xl" shape="square" bordered />
      <Avatar size="2xl" />
    </div>
} satisfies Story`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  name: "AvatarGroup",
  render: () => <AvatarGroup max={3} size="md" aria-label="Assignees">
      <Avatar name="Ada Lovelace" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Alan Turing" />
      <Avatar name="Edsger Dijkstra" />
      <Avatar name="Barbara Liskov" />
    </AvatarGroup>
} satisfies Story`,...t.parameters?.docs?.source}}};const v=["Default","Variants","Group"];export{r as Default,t as Group,s as Variants,v as __namedExportsOrder,u as default};
