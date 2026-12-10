import{_ as t,p as d}from"./Avatar-Doge_xxd.js";import{e as v,h as m,i as A,F as f,C as g,T as h,c as b}from"./vue.esm-bundler-BK_0-O8C.js";import{c as y}from"./cn-CTdd_bgG.js";import{g as x}from"./styling-DD7d-941.js";import"./icons-Bvh_VKfW.js";function p(a){const r=[];for(const e of a)A(e)&&(e.type===f&&Array.isArray(e.children)?r.push(...p(e.children)):e.type!==g&&!(e.type===h&&!String(e.children).trim())&&r.push(e));return r}const c=v({name:"AvatarGroup",props:{max:{type:Number,default:void 0},size:{type:String,default:void 0},overlap:{type:String,default:"3"},overflowLabel:{type:Function,default:a=>`${a} more`}},setup(a,{slots:r}){return d({size:b(()=>a.size)}),()=>{const e=p(r.default?.()??[]),u=a.max!==void 0&&a.max>=0?a.max:e.length,l=e.slice(0,u),i=e.length-l.length;return m("div",{role:"group",class:"mild-avatar-group",style:{"--mild-avatar-group-overlap":x(a.overlap)}},[...l,i>0?m(t,{class:y("mild-avatar-group__overflow"),name:a.overflowLabel(i),fallback:`+${i}`,size:a.size,"data-overflow":""}):null])}}});c.__docgenInfo={displayName:"AvatarGroup",description:'Overlapping avatars. Beyond `max`, the remaining ones are replaced by a "+N" avatar. The\ngroup hands its `size` to the avatars inside.\n\nA render function rather than a template: the avatars beyond `max` are counted and dropped\nfrom the slot\'s vnodes.',tags:{},exportName:"default",props:[{name:"max",type:{name:"number"},defaultValue:{func:!1,value:"undefined"}},{name:"size",type:{name:"AvatarSize"},defaultValue:{func:!1,value:"undefined"}},{name:"overlap",type:{name:"SpaceToken"},defaultValue:{func:!1,value:'"3"'}},{name:"overflowLabel",type:{name:"(count: number) => string"},defaultValue:{func:!0,value:"(count: number) => `${count} more`"}}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Avatar/AvatarGroup.vue"]};const L={title:"Data Display/Avatar",component:t,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A person\'s picture, or their initials while it loads / when it fails. `AvatarGroup` overlaps avatars and replaces those beyond `max` with a "+N" avatar.'}}},argTypes:{src:{control:"text"},name:{control:"text"},size:{control:"select",options:["xs","sm","md","lg","xl","2xl"]},shape:{control:"radio",options:["circle","square"]},status:{control:"select",options:[void 0,"online","offline","busy","away"]},bordered:{control:"boolean"}},args:{name:"Ada Lovelace"}},n={render:a=>({components:{Avatar:t},setup:()=>({args:a}),template:'<Avatar v-bind="args" />'})},s={render:()=>({components:{Avatar:t},template:`
      <div class="flex items-center gap-4">
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Grace Hopper" status="online" />
        <Avatar src="https://i.pravatar.cc/96?img=5" name="Alan Turing" size="lg" status="busy" />
        <Avatar src="broken.png" name="Edsger Dijkstra" size="xl" shape="square" bordered />
        <Avatar size="2xl" />
      </div>
    `})},o={name:"AvatarGroup",render:()=>({components:{Avatar:t,AvatarGroup:c},template:`
      <AvatarGroup :max="3" size="md" aria-label="Assignees">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
        <Avatar name="Edsger Dijkstra" />
        <Avatar name="Barbara Liskov" />
      </AvatarGroup>
    `})};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Avatar
    },
    setup: () => ({
      args
    }),
    template: '<Avatar v-bind="args" />'
  })
}`,...n.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Avatar
    },
    template: \`
      <div class="flex items-center gap-4">
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Grace Hopper" status="online" />
        <Avatar src="https://i.pravatar.cc/96?img=5" name="Alan Turing" size="lg" status="busy" />
        <Avatar src="broken.png" name="Edsger Dijkstra" size="xl" shape="square" bordered />
        <Avatar size="2xl" />
      </div>
    \`
  })
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: "AvatarGroup",
  render: () => ({
    components: {
      Avatar,
      AvatarGroup
    },
    template: \`
      <AvatarGroup :max="3" size="md" aria-label="Assignees">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
        <Avatar name="Edsger Dijkstra" />
        <Avatar name="Barbara Liskov" />
      </AvatarGroup>
    \`
  })
}`,...o.parameters?.docs?.source}}};const S=["Default","Variants","Group"];export{n as Default,o as Group,s as Variants,S as __namedExportsOrder,L as default};
