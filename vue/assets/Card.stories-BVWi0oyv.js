import{_ as $}from"./Text-CZYtXs8k.js";import{_ as w}from"./Badge-Hlve-GNL.js";import{_ as x}from"./Button-BW5VhfxQ.js";import{e as i,y as l,m as c,v as u,c as m,l as t,f as k,j as F,k as b}from"./vue.esm-bundler-BK_0-O8C.js";import{c as p}from"./cn-CTdd_bgG.js";import{u as v,p as _,_ as h,a as f}from"./CardBody-B3J3rmdE.js";import{_ as q}from"./_plugin-vue_export-helper-DlAUqK2U.js";const C=i({__name:"CardHeader",props:{noBorder:{type:Boolean,default:!1},padding:{default:void 0}},setup(e){const a=e,r=v(()=>a.padding),d=m(()=>p("mild-card-header",_("mild-card-header",r.value),a.noBorder&&"mild-card-header--no-border"));return(n,H)=>(t(),l("div",{class:u(d.value)},[c(n.$slots,"default")],2))}});C.__docgenInfo={exportName:"default",displayName:"CardHeader",description:"",tags:{},props:[{name:"padding",description:"Overrides the card's padding for this part.",required:!1,type:{name:"CardPadding"},defaultValue:{func:!1,value:"undefined"}},{name:"noBorder",description:"Drop the divider under the header.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Card/CardHeader.vue"]};const g=i({__name:"CardTitle",props:{as:{default:"h3"},size:{default:"md"}},setup(e){const a=e,r=m(()=>p("mild-card-title",a.size!=="md"&&`mild-card-title--${a.size}`));return(d,n)=>(t(),k(b(e.as),{class:u(r.value)},{default:F(()=>[c(d.$slots,"default")]),_:3},8,["class"]))}});g.__docgenInfo={exportName:"default",displayName:"CardTitle",description:"",tags:{},props:[{name:"as",description:"Element to render. Defaults to `h3`.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"h3"'}},{name:"size",required:!1,type:{name:"union",elements:[{name:'"sm"'},{name:'"md"'},{name:'"lg"'},{name:'"2xl"'}]},defaultValue:{func:!1,value:'"md"'}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Card/CardTitle.vue"]};const y={},V={class:"mild-card-description"};function z(e,a){return t(),l("p",V,[c(e.$slots,"default")])}const B=q(y,[["render",z]]);y.__docgenInfo={displayName:"CardDescription",description:"",tags:{},slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Card/CardDescription.vue"]};const D=i({__name:"CardFooter",props:{align:{default:void 0},noBorder:{type:Boolean,default:!1},padding:{default:void 0}},setup(e){const a=e,r=v(()=>a.padding),d=m(()=>p("mild-card-footer",_("mild-card-footer",r.value),a.align&&`mild-card-footer--${a.align}`,a.noBorder&&"mild-card-footer--no-border"));return(n,H)=>(t(),l("div",{class:u(d.value)},[c(n.$slots,"default")],2))}});D.__docgenInfo={exportName:"default",displayName:"CardFooter",description:"",tags:{},props:[{name:"padding",description:"Overrides the card's padding for this part.",required:!1,type:{name:"CardPadding"},defaultValue:{func:!1,value:"undefined"}},{name:"align",description:"Horizontal alignment of the actions.",required:!1,type:{name:"union",elements:[{name:'"start"'},{name:'"center"'},{name:'"end"'},{name:'"between"'}]},defaultValue:{func:!1,value:"undefined"}},{name:"noBorder",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Card/CardFooter.vue"]};const M=["src","alt"],T=i({__name:"CardMedia",props:{src:{default:void 0},alt:{default:""},position:{default:"top"},fit:{default:"cover"}},setup(e){const a=e,r=m(()=>p("mild-card-media",`mild-card-media--rounded-${a.position}`,`mild-card-media--${a.fit}`));return(d,n)=>(t(),l("img",{src:e.src,alt:e.alt,class:u(r.value)},null,10,M))}});T.__docgenInfo={exportName:"default",displayName:"CardMedia",description:"",tags:{},props:[{name:"src",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"alt",required:!1,type:{name:"string"},defaultValue:{func:!1,value:'""'}},{name:"position",description:"Round the corners that touch the card's edge.",required:!1,type:{name:"union",elements:[{name:'"top"'},{name:'"bottom"'}]},defaultValue:{func:!1,value:'"top"'}},{name:"fit",required:!1,type:{name:"union",elements:[{name:'"cover"'},{name:'"contain"'}]},defaultValue:{func:!1,value:'"cover"'}}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Card/CardMedia.vue"]};const j={title:"Data Display/Card",component:f,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"Surface grouping related content. Compose with `CardHeader` (+ `CardTitle`, `CardDescription`), `CardBody`, `CardFooter` and `CardMedia`. Renders a `div`, or the element given with `as`."}}},argTypes:{variant:{control:"select",options:["default","outlined","elevated","filled"]},padding:{control:"select",options:["none","sm","md","lg"]},interactive:{control:"boolean"},disabled:{control:"boolean"},as:{control:"text"}}},o={render:e=>({components:{Card:f,CardHeader:C,CardTitle:g,CardDescription:B,CardBody:h,CardFooter:D,Button:x,Badge:w,Text:$},setup:()=>({args:e}),template:`
      <Card v-bind="args" class="w-80">
        <CardHeader>
          <CardTitle>Project Apollo</CardTitle>
          <CardDescription>Design system rollout, Q3.</CardDescription>
        </CardHeader>
        <CardBody>
          <Text as="p">12 components shipped, 7 in review.</Text>
        </CardBody>
        <CardFooter align="between">
          <Badge color-scheme="success" dot>On track</Badge>
          <Button size="sm">Open</Button>
        </CardFooter>
      </Card>
    `})},s={render:()=>({components:{Card:f,CardMedia:T,CardHeader:C,CardTitle:g,CardDescription:B,CardBody:h},template:`
      <Card variant="elevated" interactive as="article" class="w-80">
        <CardMedia src="https://picsum.photos/seed/mild/640/360" alt="" />
        <CardHeader>
          <CardTitle as="h2" size="lg">Elevated card</CardTitle>
          <CardDescription>With a media image on top.</CardDescription>
        </CardHeader>
        <CardBody>Hover to see the interactive affordance.</CardBody>
      </Card>
    `})};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Card,
      CardHeader,
      CardTitle,
      CardDescription,
      CardBody,
      CardFooter,
      Button,
      Badge,
      Text
    },
    setup: () => ({
      args
    }),
    template: \`
      <Card v-bind="args" class="w-80">
        <CardHeader>
          <CardTitle>Project Apollo</CardTitle>
          <CardDescription>Design system rollout, Q3.</CardDescription>
        </CardHeader>
        <CardBody>
          <Text as="p">12 components shipped, 7 in review.</Text>
        </CardBody>
        <CardFooter align="between">
          <Badge color-scheme="success" dot>On track</Badge>
          <Button size="sm">Open</Button>
        </CardFooter>
      </Card>
    \`
  })
}`,...o.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Card,
      CardMedia,
      CardHeader,
      CardTitle,
      CardDescription,
      CardBody
    },
    template: \`
      <Card variant="elevated" interactive as="article" class="w-80">
        <CardMedia src="https://picsum.photos/seed/mild/640/360" alt="" />
        <CardHeader>
          <CardTitle as="h2" size="lg">Elevated card</CardTitle>
          <CardDescription>With a media image on top.</CardDescription>
        </CardHeader>
        <CardBody>Hover to see the interactive affordance.</CardBody>
      </Card>
    \`
  })
}`,...s.parameters?.docs?.source}}};const A=["Default","WithMedia"];export{o as Default,s as WithMedia,A as __namedExportsOrder,j as default};
