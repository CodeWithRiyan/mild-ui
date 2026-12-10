import{e as ee,r as z,y,D as d,j as r,A as ae,l as s,f as m,J as S,H as x,z as $,v as w,B as h,F as D,K as I,n as te,E as le,m as ne,k as se,c as f}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as oe}from"./Badge-Hlve-GNL.js";import{c as R}from"./cn-CTdd_bgG.js";import{A as re}from"./icons-Bvh_VKfW.js";import{e as ie,c as ue,T as de,_ as C,a as E,d as ce,b as K}from"./TableCell-DCLbi0Pi.js";import{_ as j}from"./Checkbox-C8h7wmw_.js";import{_ as me}from"./Spinner-BualwFDq.js";import{_ as J}from"./Text-CZYtXs8k.js";import"./_plugin-vue_export-helper-DlAUqK2U.js";import"./useMachine-DPqRpNaS.js";import"./useId-CGJzWRH8.js";import"./Label-CVINcnZ7.js";function G(e,n){return e.sortValue?e.sortValue(n):n[e.key]}function fe(e,n){return e==null&&n==null?0:e==null?1:n==null?-1:typeof e=="number"&&typeof n=="number"?e-n:String(e).localeCompare(String(n),void 0,{numeric:!0,sensitivity:"base"})}function ve(e,n,l){if(!l)return e;const b=n.find(i=>i.key===l.key);if(!b)return e;const v=l.direction==="descending"?-1:1;return e.map((i,p)=>({row:i,index:p})).sort((i,p)=>{const c=fe(G(b,i.row),G(b,p.row));return c===0?i.index-p.index:c*v}).map(i=>i.row)}function pe(e,n){return e?.key!==n?{key:n,direction:"ascending"}:{key:n,direction:e.direction==="ascending"?"descending":"ascending"}}const ye=["aria-busy"],be=["onClick"],ge=["data-direction"],T=ee({inheritAttrs:!1,__name:"DataTable",props:{columns:{},rows:{},rowKey:{type:[String,Function],default:void 0},caption:{default:void 0},sort:{default:void 0},defaultSort:{default:null},selectable:{type:Boolean,default:!1},selectedKeys:{default:void 0},defaultSelectedKeys:{default:()=>[]},selectionLabel:{type:Function,default:void 0},selectAllLabel:{default:"Select all rows"},emptyMessage:{default:"No data"},loading:{type:Boolean,default:!1},loadingMessage:{default:"Loading..."},renderCell:{type:Function,default:void 0},ui:{default:void 0},variant:{default:"simple"},size:{default:"md"},hoverable:{type:Boolean,default:!1},stickyHeader:{type:Boolean,default:!1}},emits:["update:sort","update:selectedKeys"],setup(e,{emit:n}){const l=e,b=n;function v(t,o){if(typeof l.rowKey=="function")return l.rowKey(t,o);const a=t[l.rowKey??"id"];return a==null?String(o):String(a)}const i=f(()=>l.sort!==void 0),p=z(l.defaultSort),c=f(()=>i.value?l.sort??null:p.value),O=f(()=>l.selectedKeys!==void 0),F=z([...l.defaultSelectedKeys]),g=f(()=>O.value?l.selectedKeys:F.value),H=f(()=>ve(l.rows,l.columns,c.value)),k=f(()=>l.rows.map((t,o)=>v(t,o))),U=f(()=>k.value.length>0&&k.value.every(t=>g.value.includes(t))),W=f(()=>k.value.some(t=>g.value.includes(t))),P=f(()=>l.columns.length+(l.selectable?1:0));function Q(t){const o=pe(c.value,t);i.value||(p.value=o),b("update:sort",o)}function M(t){O.value||(F.value=t),b("update:selectedKeys",t)}function X(t,o){M(o===!0?[...g.value,t]:g.value.filter(a=>a!==t))}function Y(t){M(t===!0?k.value:[])}function Z(t,o){return l.selectionLabel?l.selectionLabel(t,o):`Select row ${o+1}`}function _(t,o){const a=t[o.key];return a==null?"":String(a)}return(t,o)=>(s(),y("div",{class:"mild-data-table","aria-busy":e.loading||void 0},[d(ie,ae({variant:e.variant,size:e.size,hoverable:e.hoverable,"sticky-header":e.stickyHeader,ui:{container:e.ui?.container}},t.$attrs),{default:r(()=>[e.caption?(s(),m(ue,{key:0},{default:r(()=>[S(x(e.caption),1)]),_:1})):$("",!0),d(de,null,{default:r(()=>[d(C,{class:w(e.ui?.row)},{default:r(()=>[e.selectable?(s(),m(E,{key:0,class:w(h(R)("mild-table__selection",e.ui?.head))},{default:r(()=>[d(h(j),{"aria-label":e.selectAllLabel,"model-value":U.value?!0:W.value?"indeterminate":!1,disabled:k.value.length===0,onChange:Y},null,8,["aria-label","model-value","disabled"])]),_:1},8,["class"])):$("",!0),(s(!0),y(D,null,I(e.columns,a=>(s(),m(E,{key:a.key,align:a.align,numeric:a.numeric,sort:a.sortable?c.value?.key===a.key?c.value.direction:"none":void 0,style:te(a.width?{width:a.width}:void 0),class:w(e.ui?.head)},{default:r(()=>[a.sortable?(s(),y("button",{key:0,type:"button",class:"mild-table__sort",onClick:u=>Q(a.key)},[S(x(a.header)+" ",1),le("span",{class:"mild-table__sort-icon","data-direction":c.value?.key===a.key?c.value.direction:"none","aria-hidden":"true"},[d(h(re))],8,ge)],8,be)):(s(),y(D,{key:1},[S(x(a.header),1)],64))]),_:2},1032,["align","numeric","sort","style","class"]))),128))]),_:1},8,["class"])]),_:1}),d(ce,null,{default:r(()=>[e.loading?(s(),m(C,{key:0},{default:r(()=>[d(K,{colspan:P.value,class:"mild-data-table__empty"},{default:r(()=>[d(h(me),{size:"sm",label:e.loadingMessage},null,8,["label"])]),_:1},8,["colspan"])]),_:1})):H.value.length===0?(s(),m(C,{key:1},{default:r(()=>[d(K,{colspan:P.value,class:"mild-data-table__empty"},{default:r(()=>[S(x(e.emptyMessage),1)]),_:1},8,["colspan"])]),_:1})):(s(!0),y(D,{key:2},I(H.value,a=>(s(),m(C,{key:v(a,e.rows.indexOf(a)),selected:e.selectable?g.value.includes(v(a,e.rows.indexOf(a))):void 0,class:w(e.ui?.row)},{default:r(()=>[e.selectable?(s(),m(K,{key:0,class:w(h(R)("mild-table__selection",e.ui?.cell))},{default:r(()=>[d(h(j),{"aria-label":Z(a,e.rows.indexOf(a)),"model-value":g.value.includes(v(a,e.rows.indexOf(a))),onChange:u=>X(v(a,e.rows.indexOf(a)),u)},null,8,["aria-label","model-value","onChange"])]),_:2},1032,["class"])):$("",!0),(s(!0),y(D,null,I(e.columns,u=>(s(),m(K,{key:u.key,align:u.align,numeric:u.numeric,class:w(e.ui?.cell)},{default:r(()=>[ne(t.$slots,"cell",{row:a,column:u,index:e.rows.indexOf(a),value:a[u.key]},()=>[e.renderCell?(s(),m(se(()=>e.renderCell(a,u,e.rows.indexOf(a))),{key:0})):(s(),y(D,{key:1},[S(x(_(a,u)),1)],64))])]),_:2},1032,["align","numeric","class"]))),128))]),_:2},1032,["selected","class"]))),128))]),_:3})]),_:3},16,["variant","size","hoverable","sticky-header","ui"])],8,ye))}});T.__docgenInfo={exportName:"default",displayName:"DataTable",description:"",tags:{},props:[{name:"stickyHeader",description:"Keep the header row visible while the container scrolls.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"hoverable",description:"Highlight body rows on hover.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"size",description:'Cell padding. Default `"md"`.',required:!1,type:{name:"TableSize"},defaultValue:{func:!1,value:'"md"'}},{name:"variant",description:'Visual style. Default `"simple"`.',required:!1,type:{name:"TableVariant"},defaultValue:{func:!1,value:'"simple"'}},{name:"columns",required:!0,type:{name:"Array",elements:[{name:"DataTableColumn",elements:[{name:"Row"}]}]}},{name:"rows",required:!0,type:{name:"Array",elements:[{name:"Row"}]}},{name:"rowKey",description:'Row property used as the stable key (default `"id"`, else the index), or a function.',required:!1,type:{name:"union",elements:[{name:"string"},{name:"TSParenthesizedType"}]},defaultValue:{func:!1,value:"undefined"}},{name:"caption",description:"Table caption: the table's accessible name.",required:!1,type:{name:"string"},defaultValue:{func:!1,value:"undefined"}},{name:"sort",description:"`v-model:sort`: controlled sort.",required:!1,type:{name:"union",elements:[{name:"DataTableSort"},{name:"null"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultSort",description:"Initial sort when uncontrolled.",required:!1,type:{name:"union",elements:[{name:"DataTableSort"},{name:"null"}]},defaultValue:{func:!1,value:"null"}},{name:"selectable",description:"Render a checkbox per row and a select-all header.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"selectedKeys",description:"`v-model:selectedKeys`: controlled selection (row keys).",required:!1,type:{name:"Array",elements:[{name:"string"}]},defaultValue:{func:!1,value:"undefined"}},{name:"defaultSelectedKeys",description:"Initial selection when uncontrolled.",required:!1,type:{name:"Array",elements:[{name:"string"}]},defaultValue:{func:!1,value:"() => []"}},{name:"selectionLabel",description:'Accessible name of a row\'s checkbox. Default `"Select row N"`.',required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:"undefined"}},{name:"selectAllLabel",description:'Accessible name of the select-all checkbox. Default `"Select all rows"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Select all rows"'}},{name:"emptyMessage",description:'Shown across every column when there are no rows. Default `"No data"`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"No data"'}},{name:"loading",description:"Announces the table as busy and shows `loadingMessage` instead of the rows.",required:!1,type:{name:"boolean"},defaultValue:{func:!1,value:"false"}},{name:"loadingMessage",description:'Default `"Loading..."`.',required:!1,type:{name:"string"},defaultValue:{func:!1,value:'"Loading..."'}},{name:"renderCell",description:"Custom cell renderer; the default prints `row[key]`. The `cell` slot is an alternative.",required:!1,type:{name:"TSFunctionType"},defaultValue:{func:!1,value:"undefined"}},{name:"ui",required:!1,type:{name:"DataTableUiClasses"},defaultValue:{func:!1,value:"undefined"}}],events:[{name:"update:sort",type:{names:["DataTableSort"]},description:"`v-model:sort`"},{name:"update:selectedKeys",type:{names:["Array"],elements:[{name:"string"}]},description:"`v-model:selectedKeys`"}],slots:[{name:"cell",scoped:!0,bindings:[{name:"row",title:"binding"},{name:"column",title:"binding"},{name:"index",title:"binding"},{name:"value",title:"binding"}],description:"Custom cell content; receives `{ row, column, index, value }`."}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/DataTable/DataTable.vue"]};const B=[{key:"customer",header:"Customer",sortable:!0},{key:"status",header:"Status",sortable:!0},{key:"due",header:"Due",sortable:!0},{key:"amount",header:"Amount",numeric:!0,sortable:!0,width:"8rem"}],N=[{id:"inv-1",customer:"Ada Lovelace",status:"Paid",amount:250,due:"2025-01-12"},{id:"inv-2",customer:"Grace Hopper",status:"Pending",amount:125,due:"2025-02-03"},{id:"inv-3",customer:"Alan Turing",status:"Overdue",amount:400,due:"2024-12-20"},{id:"inv-4",customer:"Katherine Johnson",status:"Paid",amount:980,due:"2025-01-30"},{id:"inv-5",customer:"Margaret Hamilton",status:"Pending",amount:310,due:"2025-02-14"}],Le={title:"Data Display/DataTable",component:T,tags:["autodocs"],parameters:{layout:"padded",docs:{description:{component:"Hand `DataTable` your `columns` and `rows` and get sorting (`v-model:sort`, `aria-sort` per the [WAI-ARIA APG sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)) and row selection (`v-model:selectedKeys`, `aria-selected` + a tri-state select-all checkbox), rendered with the `Table` parts. Keyboard behaviour is covered in `packages/vue/src/components/DataTable/DataTable.test.ts`."}}},argTypes:{variant:{control:"radio",options:["simple","striped","outline"]},size:{control:"radio",options:["sm","md","lg"]},hoverable:{control:"boolean"},selectable:{control:"boolean"},loading:{control:"boolean"}},args:{hoverable:!0}},V={render:e=>({components:{DataTable:T,Text:J},setup(){const n=z({key:"due",direction:"ascending"});return{args:e,columns:B,rows:N,sort:n}},template:`
      <div class="flex flex-col gap-3 w-[44rem]">
        <DataTable v-bind="args" :columns="columns" :rows="rows" caption="Invoices" v-model:sort="sort" />
        <Text as="p" font-size="sm" color="muted">Sort: {{ sort ? sort.key + ' ' + sort.direction : 'none' }}</Text>
      </div>
    `})},A={render:()=>({components:{DataTable:T,Text:J},setup(){const e=z(["inv-2"]);return{columns:B,rows:N,selectedKeys:e}},template:`
      <div class="flex flex-col gap-3 w-[46rem]">
        <DataTable
          :columns="columns"
          :rows="rows"
          caption="Invoices"
          selectable
          v-model:selected-keys="selectedKeys"
          :selection-label="(row) => 'Select ' + row.customer"
          variant="striped"
        />
        <Text as="p" font-size="sm" color="muted">Selected: {{ selectedKeys.join(', ') || 'none' }}</Text>
      </div>
    `})},q={name:"Custom cells",render:()=>({components:{DataTable:T,Badge:oe},setup:()=>({columns:B,rows:N}),template:`
      <DataTable :columns="columns" :rows="rows" caption="Invoices" class="w-[44rem]">
        <template #cell="{ column, value, row }">
          <Badge v-if="column.key === 'status'" :color-scheme="row.status === 'Paid' ? 'success' : row.status === 'Overdue' ? 'danger' : 'warning'">
            {{ value }}
          </Badge>
          <template v-else-if="column.key === 'amount'">\${{ Number(value).toFixed(2) }}</template>
          <template v-else>{{ value }}</template>
        </template>
      </DataTable>
    `})},L={name:"Empty and loading",render:()=>({components:{DataTable:T},setup:()=>({columns:B,rows:N}),template:`
      <div class="flex flex-col gap-6 w-[44rem]">
        <DataTable :columns="columns" :rows="[]" caption="No invoices" empty-message="No invoices yet" />
        <DataTable :columns="columns" :rows="rows" caption="Loading invoices" loading loading-message="Loading invoices" />
      </div>
    `})};V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      DataTable,
      Text
    },
    setup() {
      const sort = ref<DataTableSort | null>({
        key: "due",
        direction: "ascending"
      });
      return {
        args,
        columns,
        rows,
        sort
      };
    },
    template: \`
      <div class="flex flex-col gap-3 w-[44rem]">
        <DataTable v-bind="args" :columns="columns" :rows="rows" caption="Invoices" v-model:sort="sort" />
        <Text as="p" font-size="sm" color="muted">Sort: {{ sort ? sort.key + ' ' + sort.direction : 'none' }}</Text>
      </div>
    \`
  })
}`,...V.parameters?.docs?.source}}};A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      DataTable,
      Text
    },
    setup() {
      const selectedKeys = ref<string[]>(["inv-2"]);
      return {
        columns,
        rows,
        selectedKeys
      };
    },
    template: \`
      <div class="flex flex-col gap-3 w-[46rem]">
        <DataTable
          :columns="columns"
          :rows="rows"
          caption="Invoices"
          selectable
          v-model:selected-keys="selectedKeys"
          :selection-label="(row) => 'Select ' + row.customer"
          variant="striped"
        />
        <Text as="p" font-size="sm" color="muted">Selected: {{ selectedKeys.join(', ') || 'none' }}</Text>
      </div>
    \`
  })
}`,...A.parameters?.docs?.source}}};q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: "Custom cells",
  render: () => ({
    components: {
      DataTable,
      Badge
    },
    setup: () => ({
      columns,
      rows
    }),
    template: \`
      <DataTable :columns="columns" :rows="rows" caption="Invoices" class="w-[44rem]">
        <template #cell="{ column, value, row }">
          <Badge v-if="column.key === 'status'" :color-scheme="row.status === 'Paid' ? 'success' : row.status === 'Overdue' ? 'danger' : 'warning'">
            {{ value }}
          </Badge>
          <template v-else-if="column.key === 'amount'">\\\${{ Number(value).toFixed(2) }}</template>
          <template v-else>{{ value }}</template>
        </template>
      </DataTable>
    \`
  })
}`,...q.parameters?.docs?.source}}};L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: "Empty and loading",
  render: () => ({
    components: {
      DataTable
    },
    setup: () => ({
      columns,
      rows
    }),
    template: \`
      <div class="flex flex-col gap-6 w-[44rem]">
        <DataTable :columns="columns" :rows="[]" caption="No invoices" empty-message="No invoices yet" />
        <DataTable :columns="columns" :rows="rows" caption="Loading invoices" loading loading-message="Loading invoices" />
      </div>
    \`
  })
}`,...L.parameters?.docs?.source}}};const ze=["Sortable","Selectable","CustomCells","States"];export{q as CustomCells,A as Selectable,V as Sortable,L as States,ze as __namedExportsOrder,Le as default};
