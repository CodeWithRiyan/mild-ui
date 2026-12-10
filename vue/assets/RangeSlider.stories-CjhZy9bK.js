import{e as f,f as c,B as o,l as b,r as g}from"./vue.esm-bundler-BK_0-O8C.js";import{u as v}from"./useControllable-BqdUCm5m.js";import{_ as x}from"./SliderFrame-DC8Q9l1O.js";import{_ as y}from"./Text-CZYtXs8k.js";import"./useMachine-DPqRpNaS.js";import"./cn-CTdd_bgG.js";const s=f({__name:"RangeSlider",props:{modelValue:{default:void 0},defaultValue:{default:void 0},minStepsBetween:{default:0},thumbLabels:{default:()=>["Minimum","Maximum"]},min:{default:0},max:{default:100},step:{default:1},largeStep:{default:10},orientation:{default:"horizontal"},size:{default:"md"},disabled:{type:Boolean,default:!1},getValueText:{type:Function,default:void 0},name:{default:void 0}},emits:["update:modelValue","commit"],setup(e,{emit:d}){const t=e,i=d,u=v(()=>t.modelValue,t.defaultValue??[t.min,t.max],n=>i("update:modelValue",n)),p=n=>t.getValueText?t.getValueText(n):String(n);return(n,r)=>(b(),c(x,{role:"group",class:"mild-range-slider",values:o(u).value.value,min:e.min,max:e.max,step:e.step,"large-step":e.largeStep,"min-steps-between":e.minStepsBetween,orientation:e.orientation,size:e.size,disabled:e.disabled,"get-value-text":p,"thumb-attrs":e.thumbLabels.map(a=>({"aria-label":a})),name:e.name,onChange:r[0]||(r[0]=a=>o(u).set([a[0],a[1]])),onCommit:r[1]||(r[1]=a=>i("commit",[a[0],a[1]]))},null,8,["values","min","max","step","large-step","min-steps-between","orientation","size","disabled","thumb-attrs","name"]))}});s.__docgenInfo={exportName:"default",displayName:"RangeSlider",description:"",tags:{},props:[{name:"name",description:"Submits the value(s) through hidden inputs.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"getValueText",description:"Text a screen reader reads for a value (`aria-valuetext`). Default: the number.",required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:"undefined"}},{name:"disabled",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"size",description:'Default `"md"`.',required:!1,type:{name:"ValueInputSize"},defaultValue:{func:!1,value:'"md"'}},{name:"orientation",description:'Default `"horizontal"`.',required:!1,type:{name:"SliderOrientation"},defaultValue:{func:!1,value:'"horizontal"'}},{name:"largeStep",description:"Steps moved by PageUp / PageDown. Default `10`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"10"}},{name:"step",description:"Default `1`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"1"}},{name:"max",description:"Default `100`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"100"}},{name:"min",description:"Default `0`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"0"}},{name:"modelValue",description:"`v-model`",required:!1,type:{name:"tuple",elements:[{name:"number"},{name:"number"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultValue",required:!1,type:{name:"tuple",elements:[{name:"number"},{name:"number"}]},defaultValue:{func:!1,value:"undefined"}},{name:"minStepsBetween",description:"Smallest distance between the thumbs, in steps. Default `0`.",required:!1,type:{name:"number"},defaultValue:{func:!1,value:"0"}},{name:"thumbLabels",description:'Names of the two thumbs. Default `["Minimum", "Maximum"]`.',required:!1,type:{name:"tuple",elements:[{name:"string"},{name:"string"}]},defaultValue:{func:!1,value:'() => ["Minimum", "Maximum"]'}}],events:[{name:"update:modelValue",type:{names:["tuple"],elements:[{name:"number"},{name:"number"}]},description:"`v-model`"},{name:"commit",type:{names:["tuple"],elements:[{name:"number"},{name:"number"}]},description:"A change is done (a key, the end of a drag)."}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/RangeSlider/RangeSlider.vue"]};const q={title:"Components/RangeSlider",component:s,tags:["autodocs"],parameters:{layout:"centered",docs:{description:{component:'Two thumbs on one slider (`v-model` of `[low, high]`), per the [WAI-ARIA APG multi-thumb slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/): each thumb is a `role="slider"` named by `thumbLabels` and moves like a slider\'s, but only up to the other one, so they never cross (`minStepsBetween` keeps them apart). Behaviour from `@mild-ui/primitives/slider`; keyboard contract: `packages/test-cases/src/keyboard/range-slider.keys.ts`.'}}},argTypes:{min:{control:"number"},max:{control:"number"},step:{control:"number"},minStepsBetween:{control:"number"},size:{control:"radio",options:["sm","md","lg"]},disabled:{control:"boolean"},"onUpdate:modelValue":{action:"update:modelValue"}},args:{defaultValue:[20,80]}},m={render:e=>({components:{RangeSlider:s},setup:()=>({args:e}),template:'<div class="w-72"><RangeSlider v-bind="args" aria-label="Price" /></div>'})},l={render:()=>({components:{RangeSlider:s,Text:y},setup:()=>({range:g([150,600]),money:e=>`$${e}`}),template:`
      <div class="flex flex-col gap-3 w-80">
        <RangeSlider
          v-model="range"
          aria-label="Price"
          :min="0"
          :max="1000"
          :step="10"
          :min-steps-between="5"
          :thumb-labels="['Minimum price', 'Maximum price']"
          :get-value-text="money"
        />
        <Text as="p" font-size="sm">{{ money(range[0]) }} to {{ money(range[1]) }}</Text>
      </div>
    `})};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      RangeSlider
    },
    setup: () => ({
      args
    }),
    template: '<div class="w-72"><RangeSlider v-bind="args" aria-label="Price" /></div>'
  })
}`,...m.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      RangeSlider,
      Text
    },
    setup: () => ({
      range: ref<[number, number]>([150, 600]),
      money: (v: number) => \`$\${v}\`
    }),
    template: \`
      <div class="flex flex-col gap-3 w-80">
        <RangeSlider
          v-model="range"
          aria-label="Price"
          :min="0"
          :max="1000"
          :step="10"
          :min-steps-between="5"
          :thumb-labels="['Minimum price', 'Maximum price']"
          :get-value-text="money"
        />
        <Text as="p" font-size="sm">{{ money(range[0]) }} to {{ money(range[1]) }}</Text>
      </div>
    \`
  })
}`,...l.parameters?.docs?.source},description:{story:"Prices in steps of 10, at least 50 apart.",...l.parameters?.docs?.description}}};const z=["Default","Price"];export{m as Default,l as Price,z as __namedExportsOrder,q as default};
