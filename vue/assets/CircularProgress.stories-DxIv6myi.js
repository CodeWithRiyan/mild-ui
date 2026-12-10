import{e as x,I as P,y as d,E as g,m as k,z as _,A as w,c as a,l as m,J as V,H as S}from"./vue.esm-bundler-BK_0-O8C.js";import{c as z}from"./cn-CTdd_bgG.js";import{a as q,g as B}from"./progress-BOFpszjt.js";const D=["viewBox"],T=["r","stroke-width"],N=["r","stroke-width","stroke-dasharray","stroke-dashoffset"],$={key:0,class:"mild-circular-progress__label","aria-hidden":"true"},s=100,n=x({__name:"CircularProgress",props:{value:{default:void 0},min:{default:0},max:{default:100},indeterminate:{type:Boolean,default:void 0},size:{default:"md"},colorScheme:{default:"primary"},thickness:{default:.1},label:{default:void 0},valueText:{default:void 0},showValue:{type:Boolean,default:!1}},setup(i){const e=i,v=P(),r=a(()=>e.indeterminate??e.value===void 0),h=a(()=>r.value||e.value===void 0?0:q(e.value,e.min,e.max)),p=a(()=>B({value:e.value,min:e.min,max:e.max,indeterminate:r.value,label:e.label,valueText:e.valueText})),u=a(()=>Math.min(.5,Math.max(.02,e.thickness))*s),c=a(()=>(s-u.value)/2),f=a(()=>2*Math.PI*c.value),l=s/2,b=a(()=>!!v.default||e.showValue&&!r.value),y=a(()=>z("mild-circular-progress",`mild-circular-progress--${e.size}`,`mild-circular-progress--${e.colorScheme}`,r.value&&"mild-circular-progress--indeterminate"));return(C,E)=>(m(),d("div",w(p.value,{class:y.value}),[(m(),d("svg",{class:"mild-circular-progress__svg",viewBox:`0 0 ${s} ${s}`,"aria-hidden":"true",focusable:"false"},[g("circle",{class:"mild-circular-progress__track",cx:l,cy:l,r:c.value,"stroke-width":u.value},null,8,T),g("circle",{class:"mild-circular-progress__bar",cx:l,cy:l,r:c.value,"stroke-width":u.value,"stroke-dasharray":r.value?void 0:f.value,"stroke-dashoffset":r.value?void 0:f.value*(1-h.value)},null,8,N)],8,D)),b.value?(m(),d("span",$,[k(C.$slots,"default",{},()=>[V(S(p.value["aria-valuetext"]),1)])])):_("",!0)],16))}});n.__docgenInfo={exportName:"default",displayName:"CircularProgress",description:"",tags:{},props:[{name:"value",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"undefined"}},{name:"min",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"0"}},{name:"max",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"100"}},{name:"indeterminate",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"undefined"}},{name:"size",required:!1,type:{name:"CircularProgressSize"},defaultValue:{func:!1,value:'"md"'}},{name:"colorScheme",required:!1,type:{name:"ProgressColorScheme"},defaultValue:{func:!1,value:'"primary"'}},{name:"thickness",description:"Ring thickness as a fraction of the size (0-1). Default `0.1`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"0.1"}},{name:"label",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"valueText",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"showValue",description:"Show the percentage in the middle.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}}],slots:[{name:"default",description:"Content shown in the middle of the ring (instead of the percentage)."}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/CircularProgress/CircularProgress.vue"]};const M={title:"Feedback/CircularProgress",component:n,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Ring-shaped progress indicator with `role="progressbar"`. Shows the percentage (`showValue`) or its default slot in the middle; without a `value`, or with `indeterminate`, the arc spins and the indicator announces itself as busy.'}}},argTypes:{value:{control:{type:"range",min:0,max:100}},indeterminate:{control:"boolean"},size:{control:"select",options:["sm","md","lg","xl"]},colorScheme:{control:"select",options:["primary","success","warning","danger","info"]},thickness:{control:{type:"range",min:.05,max:.4,step:.05}},showValue:{control:"boolean"},label:{control:"text"}},args:{value:40,label:"Upload"}},t={render:i=>({components:{CircularProgress:n},setup:()=>({args:i}),template:'<CircularProgress v-bind="args" />'})},o={render:()=>({components:{CircularProgress:n},template:`
      <div class="flex items-center gap-6">
        <CircularProgress :value="25" label="Storage" />
        <CircularProgress :value="65" label="Done" show-value color-scheme="success" size="lg" />
        <CircularProgress indeterminate label="Working" size="xl" color-scheme="warning" />
        <CircularProgress :value="100" label="Complete" :thickness="0.2">✓</CircularProgress>
      </div>
    `})};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      CircularProgress
    },
    setup: () => ({
      args
    }),
    template: '<CircularProgress v-bind="args" />'
  })
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      CircularProgress
    },
    template: \`
      <div class="flex items-center gap-6">
        <CircularProgress :value="25" label="Storage" />
        <CircularProgress :value="65" label="Done" show-value color-scheme="success" size="lg" />
        <CircularProgress indeterminate label="Working" size="xl" color-scheme="warning" />
        <CircularProgress :value="100" label="Complete" :thickness="0.2">✓</CircularProgress>
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};const A=["Default","Variants"];export{t as Default,o as Variants,A as __namedExportsOrder,M as default};
