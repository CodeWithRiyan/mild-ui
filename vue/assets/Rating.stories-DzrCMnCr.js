import{e as q,b as A,y as n,F as x,K as V,v as k,B as o,z as O,r as g,c as v,L as C,l as r,D as S}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as N}from"./Text-CZYtXs8k.js";import{c as $}from"./radio-group-BcpMULhr.js";import{u as D}from"./useMachine-DPqRpNaS.js";import{u as I}from"./useControllable-BqdUCm5m.js";import{d as z}from"./icons-Bvh_VKfW.js";import"./cn-CTdd_bgG.js";const B=["aria-label"],F=["data-filled"],L=["aria-label","aria-disabled"],M=["aria-checked","tabindex","aria-label","data-value","data-filled","data-highlighted","disabled","onMouseenter"],Y=["name","value"],m=q({__name:"Rating",props:{modelValue:{default:void 0},defaultValue:{default:0},max:{default:5},label:{default:"Rating"},readOnly:{type:Boolean,default:!1},disabled:{type:Boolean,default:!1},size:{default:"md"},name:{default:void 0},getStarLabel:{type:Function,default:e=>e===1?"1 star":`${e} stars`}},emits:["update:modelValue"],setup(e,{emit:T}){const u=e,_=T,l=I(()=>u.modelValue,u.defaultValue,t=>_("update:modelValue",t)),d=g(null),w=v(()=>d.value??l.value.value),y=v(()=>Array.from({length:u.max},(t,s)=>s+1)),b=g(null),{instance:p}=D(b,(t,s)=>$({element:t,...s}),()=>({value:l.value.value>0?String(l.value.value):null,onChange:t=>{l.set(Number(t)),C(h)}}));function h(){p.value&&(p.value.refresh(),p.value.setValue(l.value.value>0?String(l.value.value):null))}A(h,{flush:"post"});const R=v(()=>["mild-rating",`mild-rating--${u.size}`,u.readOnly&&"mild-rating--readonly"]);return(t,s)=>e.readOnly?(r(),n("div",{key:0,role:"img","aria-label":`Rated ${o(l).value.value} out of ${e.max}`,class:k(R.value)},[(r(!0),n(x,null,V(y.value,a=>(r(),n("span",{key:a,class:"mild-rating__star","data-filled":a<=o(l).value.value?"":void 0},[S(o(z))],8,F))),128))],10,B)):(r(),n("div",{key:1,ref_key:"group",ref:b,role:"radiogroup","aria-label":e.label,"aria-disabled":e.disabled?"true":void 0,class:k(R.value),onMouseleave:s[0]||(s[0]=a=>d.value=null)},[(r(!0),n(x,null,V(y.value,a=>(r(),n("button",{key:a,type:"button",role:"radio","aria-checked":a===o(l).value.value?"true":"false",tabindex:a===(o(l).value.value||1)?0:-1,"aria-label":e.getStarLabel(a),"data-value":String(a),"data-filled":a<=w.value?"":void 0,"data-highlighted":d.value!==null&&a<=d.value?"":void 0,disabled:e.disabled,class:"mild-rating__star",onMouseenter:E=>d.value=a},[S(o(z))],40,M))),128)),e.name!==void 0?(r(),n("input",{key:0,type:"hidden",name:e.name,value:o(l).value.value},null,8,Y)):O("",!0)],42,L))}});m.__docgenInfo={exportName:"default",displayName:"Rating",description:"",tags:{},props:[{name:"modelValue",description:"`v-model`: the number of stars checked; `0` for none.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"0"}},{name:"max",description:"Number of stars. Default `5`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"5"}},{name:"label",description:'The group\'s name. Default `"Rating"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Rating"'}},{name:"readOnly",description:'Show the value as an image of stars (`role="img"`), not a control.',required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"size",description:'Default `"md"`.',required:!1,type:{name:"ValueInputSize"},defaultValue:{func:!1,value:'"md"'}},{name:"name",description:"Submits the value through a hidden input.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"getStarLabel",description:'The name of a star. Default: "1 star", "2 stars", ...',required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:'(value: number) => (value === 1 ? "1 star" : `${value} stars`)'}}],events:[{name:"update:modelValue",type:{names:["number"]},description:"`v-model`"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Rating/Rating.vue"]};const J={title:"Components/Rating",component:m,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'A rating out of `max` stars (`v-model`): a radio group (one tab stop, arrow keys that move and check, Space), per the [WAI-ARIA APG radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/); behaviour from `@mild-ui/primitives/radio-group`. `readOnly` shows a value as an image of stars (`role="img"`, "Rated 4 out of 5"), not a control.'}}},argTypes:{max:{control:"number"},size:{control:"radio",options:["sm","md","lg"]},readOnly:{control:"boolean"},disabled:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{defaultValue:3}},c={render:e=>({components:{Rating:m},setup:()=>({args:e}),template:'<Rating v-bind="args" />'})},f={render:()=>({components:{Rating:m,Text:N},setup:()=>({value:g(0)}),template:`
      <div class="flex flex-col gap-2 items-start">
        <Rating v-model="value" label="Your rating" size="lg" />
        <Text as="p" font-size="sm" color="muted">{{ value === 0 ? "Not rated yet" : "You gave " + value + " out of 5" }}</Text>
      </div>
    `})},i={name:"Read-only",render:()=>({components:{Rating:m},template:`
      <div class="flex flex-col gap-2">
        <Rating :model-value="4" read-only size="sm" />
        <Rating :model-value="2" :max="10" read-only />
      </div>
    `})};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Rating
    },
    setup: () => ({
      args
    }),
    template: '<Rating v-bind="args" />'
  })
}`,...c.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Rating,
      Text
    },
    setup: () => ({
      value: ref(0)
    }),
    template: \`
      <div class="flex flex-col gap-2 items-start">
        <Rating v-model="value" label="Your rating" size="lg" />
        <Text as="p" font-size="sm" color="muted">{{ value === 0 ? "Not rated yet" : "You gave " + value + " out of 5" }}</Text>
      </div>
    \`
  })
}`,...f.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  name: "Read-only",
  render: () => ({
    components: {
      Rating
    },
    template: \`
      <div class="flex flex-col gap-2">
        <Rating :model-value="4" read-only size="sm" />
        <Rating :model-value="2" :max="10" read-only />
      </div>
    \`
  })
}`,...i.parameters?.docs?.source},description:{story:"Read-only: an image of the value, for a product page.",...i.parameters?.docs?.description}}};const Q=["Default","Controlled","ReadOnly"];export{f as Controlled,c as Default,i as ReadOnly,Q as __namedExportsOrder,J as default};
