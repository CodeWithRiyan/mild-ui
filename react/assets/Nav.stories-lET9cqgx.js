import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{r as m}from"./index-B0WjJBI_.js";import{g as S,a as L}from"./refs-BWezXKfH.js";import{c as h}from"./cn-BaF2GUMg.js";import"./_commonjsHelpers-CqkleIqs.js";const V="Main",o=m.forwardRef(({variant:a="plain",orientation:r="horizontal",className:s,listClassName:v,children:t,"aria-label":c=V,...l},p)=>e.jsx("nav",{ref:p,"aria-label":c,className:h("mild-nav",`mild-nav--${a}`,`mild-nav--${r}`,s),...l,children:e.jsx("ul",{className:h("mild-nav__list",v),children:t})}));o.displayName="Nav";const n=m.forwardRef(({className:a,...r},s)=>e.jsx("li",{ref:s,className:h("mild-nav-item",a),...r}));n.displayName="NavItem";function R(a,r,s){const v=S(a),t=d=>{L(s,d),L(v,d)},{className:c,onClick:l,...p}=r,f=a.props.onClick,j=d=>{f?.(d),d.defaultPrevented||l?.(d)};return m.cloneElement(a,{...p,...a.props,ref:t,className:h(c,a.props.className),onClick:j})}const i=m.forwardRef(({active:a=!1,disabled:r=!1,asChild:s=!1,className:v,children:t,...c},l)=>{const p=h("mild-nav-link",a&&!r&&"mild-nav-link--active",r&&"mild-nav-link--disabled",v);if(r){const{href:j,target:d,rel:D,onClick:E,...I}=c,C=s&&m.isValidElement(t)?t.props.children:t;return e.jsx("span",{ref:l,className:p,"aria-disabled":"true",...I,children:C})}const f={...c,className:p,"aria-current":a?"page":void 0};return s&&m.isValidElement(t)?R(t,f,l):e.jsx("a",{ref:l,...f,children:t})});i.displayName="NavLink";try{o.displayName="Nav",o.__docgenInfo={description:"Site or section navigation (`nav > ul > li > a`). Links are plain links in the normal Tab\norder: this is not a tablist, so there is no roving tabindex and no arrow-key handling.\nHorizontal navs scroll sideways on narrow screens instead of wrapping.",displayName:"Nav",props:{variant:{defaultValue:{value:"plain"},description:'Look of the links. Default `"plain"`.',name:"variant",required:!1,type:{name:"enum",value:[{value:"undefined"},{value:'"pills"'},{value:'"underline"'},{value:'"plain"'}]}},orientation:{defaultValue:{value:"horizontal"},description:'Direction of the list. Default `"horizontal"`.',name:"orientation",required:!1,type:{name:"enum",value:[{value:"undefined"},{value:'"horizontal"'},{value:'"vertical"'}]}},listClassName:{defaultValue:null,description:"Class name of the inner `ul`.",name:"listClassName",required:!1,type:{name:"string | undefined"}}}}}catch{}try{n.displayName="NavItem",n.__docgenInfo={description:"One entry of the list (an `li`); holds a `NavLink`.",displayName:"NavItem",props:{}}}catch{}try{i.displayName="NavLink",i.__docgenInfo={description:'A link of the nav. `active` marks the current page (`aria-current="page"` on this link\nonly); `disabled` renders a `span` so nothing focusable or clickable is left; `asChild`\nlets a router link (e.g. Next.js `Link`) take over the element while keeping the props.',displayName:"NavLink",props:{active:{defaultValue:{value:"false"},description:'The link to the current page: gets `aria-current="page"` and the active style.',name:"active",required:!1,type:{name:"boolean | undefined"}},disabled:{defaultValue:{value:"false"},description:"Renders inert text (`aria-disabled`) instead of a link.",name:"disabled",required:!1,type:{name:"boolean | undefined"}},asChild:{defaultValue:{value:"false"},description:"Merge the props into the single child (a router link) instead of rendering an `a`.",name:"asChild",required:!1,type:{name:"boolean | undefined"}}}}}catch{}const w="375px",H={title:"Navigation/Nav",component:o,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Site or section navigation (`nav > ul > li > a`). Only the `active` link gets `aria-current="page"`. A `disabled` item renders as text (`aria-disabled="true"`), `asChild` lets a router link take over the element. Links stay in the normal Tab order: this is not a tablist, so there is no roving tabindex or arrow-key handling.'}}},argTypes:{variant:{control:"inline-radio",options:["pills","underline","plain"]},orientation:{control:"inline-radio",options:["horizontal","vertical"]}},args:{"aria-label":"Primary",variant:"plain",orientation:"horizontal"},render:a=>e.jsxs(o,{...a,children:[e.jsx(n,{children:e.jsx(i,{href:"#home",active:!0,children:"Home"})}),e.jsx(n,{children:e.jsx(i,{href:"#docs",children:"Docs"})}),e.jsx(n,{children:e.jsx(i,{href:"#blog",children:"Blog"})})]})},g={},N={args:{variant:"pills"}},k={args:{variant:"underline"}},x={args:{variant:"pills",orientation:"vertical"}},y={args:{variant:"underline",orientation:"vertical"}},b={args:{variant:"pills"},render:a=>e.jsxs(o,{...a,children:[e.jsx(n,{children:e.jsx(i,{href:"#home",active:!0,children:"Home"})}),e.jsx(n,{children:e.jsx(i,{href:"#pricing",disabled:!0,children:"Pricing"})}),e.jsx(n,{children:e.jsx(i,{href:"#docs",children:"Docs"})})]})},_={args:{variant:"underline"},render:a=>e.jsxs(o,{...a,children:[e.jsx(n,{children:e.jsx(i,{asChild:!0,active:!0,children:e.jsx("a",{href:"#router-home",children:"Router home"})})}),e.jsx(n,{children:e.jsx(i,{asChild:!0,children:e.jsx("a",{href:"#router-docs",children:"Router docs"})})})]})},A=["Overview","Components","Tokens","Theming","Accessibility","Changelog","Migration"],u={args:{variant:"underline"},parameters:{layout:"fullscreen",viewport:{viewports:{mobile375:{name:"Mobile 375px",styles:{width:w,height:"667px"}}},defaultViewport:"mobile375"}},render:a=>e.jsx("div",{style:{width:w,maxWidth:"100%"},children:e.jsx(o,{...a,children:A.map((r,s)=>e.jsx(n,{children:e.jsx(i,{href:`#${r.toLowerCase()}`,active:s===0,children:r})},r))})})};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:"{} satisfies Story",...g.parameters?.docs?.source}}};N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "pills"
  }
} satisfies Story`,...N.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "underline"
  }
} satisfies Story`,...k.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "pills",
    orientation: "vertical"
  }
} satisfies Story`,...x.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "underline",
    orientation: "vertical"
  }
} satisfies Story`,...y.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "pills"
  },
  render: args => <Nav {...args}>
      <NavItem>
        <NavLink href="#home" active>
          Home
        </NavLink>
      </NavItem>
      <NavItem>
        <NavLink href="#pricing" disabled>
          Pricing
        </NavLink>
      </NavItem>
      <NavItem>
        <NavLink href="#docs">Docs</NavLink>
      </NavItem>
    </Nav>
} satisfies Story`,...b.parameters?.docs?.source}}};_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "underline"
  },
  render: args => <Nav {...args}>
      <NavItem>
        <NavLink asChild active>
          <a href="#router-home">Router home</a>
        </NavLink>
      </NavItem>
      <NavItem>
        <NavLink asChild>
          <a href="#router-docs">Router docs</a>
        </NavLink>
      </NavItem>
    </Nav>
} satisfies Story`,..._.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "underline"
  },
  parameters: {
    layout: "fullscreen",
    viewport: {
      viewports: {
        mobile375: {
          name: "Mobile 375px",
          styles: {
            width: MOBILE_WIDTH,
            height: "667px"
          }
        }
      },
      defaultViewport: "mobile375"
    }
  },
  render: args => <div style={{
    width: MOBILE_WIDTH,
    maxWidth: "100%"
  }}>
      <Nav {...args}>
        {overflowLabels.map((label, index) => <NavItem key={label}>
            <NavLink href={\`#\${label.toLowerCase()}\`} active={index === 0}>
              {label}
            </NavLink>
          </NavItem>)}
      </Nav>
    </div>
} satisfies Story`,...u.parameters?.docs?.source},description:{story:"At a 375px viewport the horizontal nav scrolls sideways instead of wrapping.",...u.parameters?.docs?.description}}};const W=["Plain","Pills","Underline","Vertical","VerticalUnderline","WithDisabledItem","AsChild","OverflowAt375"];export{_ as AsChild,u as OverflowAt375,N as Pills,g as Plain,k as Underline,x as Vertical,y as VerticalUnderline,b as WithDisabledItem,W as __namedExportsOrder,H as default};
