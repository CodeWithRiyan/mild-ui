import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{C as t,a as s,b as o,c as d,d as n,e as c,f as l}from"./Card-WxLNmPNF.js";import{T as p}from"./Text-Dop0KOme.js";import{B as m}from"./Badge-ZIyqZsEW.js";import{B as C}from"./Button-Dd0M_4nK.js";import"./index-B0WjJBI_.js";import"./_commonjsHelpers-CqkleIqs.js";import"./cn-BaF2GUMg.js";import"./refs-BWezXKfH.js";const D={title:"Data Display/Card",component:t,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:"Surface grouping related content. Compose with `CardHeader` (+ `CardTitle`, `CardDescription`), `CardBody`, `CardFooter` and `CardMedia`. Renders a `div`, or the element given with `as`."}}},argTypes:{variant:{control:"select",options:["default","outlined","elevated","filled"]},padding:{control:"select",options:["none","sm","md","lg"]},interactive:{control:"boolean"},disabled:{control:"boolean"},as:{control:"text"}}},r={render:i=>e.jsxs(t,{...i,className:"w-80",children:[e.jsxs(s,{children:[e.jsx(o,{children:"Project Apollo"}),e.jsx(d,{children:"Design system rollout, Q3."})]}),e.jsx(n,{children:e.jsx(p,{as:"p",children:"12 components shipped, 7 in review."})}),e.jsxs(c,{align:"between",children:[e.jsx(m,{colorScheme:"success",dot:!0,children:"On track"}),e.jsx(C,{size:"sm",children:"Open"})]})]})},a={render:()=>e.jsxs(t,{variant:"elevated",interactive:!0,as:"article",className:"w-80",children:[e.jsx(l,{src:"https://picsum.photos/seed/mild/640/360",alt:""}),e.jsxs(s,{children:[e.jsx(o,{as:"h2",size:"lg",children:"Elevated card"}),e.jsx(d,{children:"With a media image on top."})]}),e.jsx(n,{children:"Hover to see the interactive affordance."})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: args => <Card {...args} className="w-80">
      <CardHeader>
        <CardTitle>Project Apollo</CardTitle>
        <CardDescription>Design system rollout, Q3.</CardDescription>
      </CardHeader>
      <CardBody>
        <Text as="p">12 components shipped, 7 in review.</Text>
      </CardBody>
      <CardFooter align="between">
        <Badge colorScheme="success" dot>
          On track
        </Badge>
        <Button size="sm">Open</Button>
      </CardFooter>
    </Card>
} satisfies Story`,...r.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => <Card variant="elevated" interactive as="article" className="w-80">
      <CardMedia src="https://picsum.photos/seed/mild/640/360" alt="" />
      <CardHeader>
        <CardTitle as="h2" size="lg">
          Elevated card
        </CardTitle>
        <CardDescription>With a media image on top.</CardDescription>
      </CardHeader>
      <CardBody>Hover to see the interactive affordance.</CardBody>
    </Card>
} satisfies Story`,...a.parameters?.docs?.source}}};const T=["Default","WithMedia"];export{r as Default,a as WithMedia,T as __namedExportsOrder,D as default};
