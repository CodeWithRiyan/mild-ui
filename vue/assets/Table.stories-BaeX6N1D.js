import{_ as c}from"./Badge-Hlve-GNL.js";import{_ as t,T as s,a as b,b as T,c as u,d,e as n}from"./TableCell-DCLbi0Pi.js";import{y as w,m as p,l as H}from"./vue.esm-bundler-BK_0-O8C.js";import{_ as C}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{_ as v}from"./Text-CZYtXs8k.js";import"./cn-CTdd_bgG.js";const i={},y={class:"mild-table__footer"};function f(e,a){return H(),w("tfoot",y,[p(e.$slots,"default")])}const g=C(i,[["render",f]]);i.__docgenInfo={displayName:"TableFooter",description:"",tags:{},slots:[{name:"default"}],sourceFiles:["/home/runner/work/mild-ui/mild-ui/packages/vue/src/components/Table/TableFooter.vue"]};const m=[{id:"inv-1",customer:"Ada Lovelace",status:"Paid",amount:250,due:"2025-01-12"},{id:"inv-2",customer:"Grace Hopper",status:"Pending",amount:125,due:"2025-02-03"},{id:"inv-3",customer:"Alan Turing",status:"Overdue",amount:400,due:"2024-12-20"},{id:"inv-4",customer:"Katherine Johnson",status:"Paid",amount:980,due:"2025-01-30"},{id:"inv-5",customer:"Margaret Hamilton",status:"Pending",amount:310,due:"2025-02-14"}],F={title:"Data Display/Table",component:n,tags:["autodocs"],parameters:{layout:"padded",docs:{description:{component:"Data table in a horizontally scrolling container. Compose `TableCaption`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead` and `TableCell`. For sorting and row selection from `columns` and `rows`, use `DataTable` (Data Display/DataTable)."}}},argTypes:{variant:{control:"radio",options:["simple","striped","outline"]},size:{control:"radio",options:["sm","md","lg"]},hoverable:{control:"boolean"},stickyHeader:{control:"boolean"}},args:{variant:"simple",size:"md",hoverable:!1,stickyHeader:!1}},l={render:e=>({components:{Table:n,TableBody:d,TableCaption:u,TableCell:T,TableFooter:g,TableHead:b,TableHeader:s,TableRow:t,Badge:c},setup:()=>({args:e,rows:m}),template:`
      <Table v-bind="args" class="w-[44rem]">
        <TableCaption>Invoices</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead numeric>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in rows" :key="row.id" :selected="row.id === 'inv-2'">
            <TableCell>{{ row.customer }}</TableCell>
            <TableCell>
              <Badge :color-scheme="row.status === 'Paid' ? 'success' : row.status === 'Overdue' ? 'danger' : 'warning'">
                {{ row.status }}
              </Badge>
            </TableCell>
            <TableCell numeric>\${{ row.amount.toFixed(2) }}</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colspan="2">Total</TableCell>
            <TableCell numeric>\${{ rows.reduce((sum, row) => sum + row.amount, 0).toFixed(2) }}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    `})},o={render:()=>({components:{Table:n,TableBody:d,TableCell:T,TableHead:b,TableHeader:s,TableRow:t,Text:v},setup:()=>({rows:m.slice(0,3),variants:["simple","striped","outline"]}),template:`
      <div class="flex flex-col gap-6 w-[40rem]">
        <div v-for="variant in variants" :key="variant">
          <Text as="p" font-weight="medium" class="mb-2">{{ variant }}</Text>
          <Table :variant="variant" size="sm" hoverable>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead align="center">Status</TableHead>
                <TableHead numeric>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in rows" :key="row.id">
                <TableCell>{{ row.customer }}</TableCell>
                <TableCell align="center">{{ row.status }}</TableCell>
                <TableCell numeric>{{ row.amount }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    `})},r={name:"Sticky header",render:()=>({components:{Table:n,TableBody:d,TableCell:T,TableHead:b,TableHeader:s,TableRow:t},setup:()=>({rows:Array.from({length:30},(e,a)=>({id:a+1,name:`Row ${a+1}`,value:(a+1)*7}))}),template:`
      <Table sticky-header variant="striped" size="sm" :ui="{ container: 'max-h-64 w-[28rem]' }">
        <TableHeader>
          <TableRow>
            <TableHead>#</TableHead>
            <TableHead>Name</TableHead>
            <TableHead numeric>Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in rows" :key="row.id">
            <TableCell>{{ row.id }}</TableCell>
            <TableCell>{{ row.name }}</TableCell>
            <TableCell numeric>{{ row.value }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    `})};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: args => ({
    components: {
      Table,
      TableBody,
      TableCaption,
      TableCell,
      TableFooter,
      TableHead,
      TableHeader,
      TableRow,
      Badge
    },
    setup: () => ({
      args,
      rows
    }),
    template: \`
      <Table v-bind="args" class="w-[44rem]">
        <TableCaption>Invoices</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead numeric>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in rows" :key="row.id" :selected="row.id === 'inv-2'">
            <TableCell>{{ row.customer }}</TableCell>
            <TableCell>
              <Badge :color-scheme="row.status === 'Paid' ? 'success' : row.status === 'Overdue' ? 'danger' : 'warning'">
                {{ row.status }}
              </Badge>
            </TableCell>
            <TableCell numeric>\\\${{ row.amount.toFixed(2) }}</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colspan="2">Total</TableCell>
            <TableCell numeric>\\\${{ rows.reduce((sum, row) => sum + row.amount, 0).toFixed(2) }}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    \`
  })
}`,...l.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: () => ({
    components: {
      Table,
      TableBody,
      TableCell,
      TableHead,
      TableHeader,
      TableRow,
      Text
    },
    setup: () => ({
      rows: rows.slice(0, 3),
      variants: ["simple", "striped", "outline"]
    }),
    template: \`
      <div class="flex flex-col gap-6 w-[40rem]">
        <div v-for="variant in variants" :key="variant">
          <Text as="p" font-weight="medium" class="mb-2">{{ variant }}</Text>
          <Table :variant="variant" size="sm" hoverable>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead align="center">Status</TableHead>
                <TableHead numeric>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in rows" :key="row.id">
                <TableCell>{{ row.customer }}</TableCell>
                <TableCell align="center">{{ row.status }}</TableCell>
                <TableCell numeric>{{ row.amount }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    \`
  })
}`,...o.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  name: "Sticky header",
  render: () => ({
    components: {
      Table,
      TableBody,
      TableCell,
      TableHead,
      TableHeader,
      TableRow
    },
    setup: () => ({
      rows: Array.from({
        length: 30
      }, (_, index) => ({
        id: index + 1,
        name: \`Row \${index + 1}\`,
        value: (index + 1) * 7
      }))
    }),
    template: \`
      <Table sticky-header variant="striped" size="sm" :ui="{ container: 'max-h-64 w-[28rem]' }">
        <TableHeader>
          <TableRow>
            <TableHead>#</TableHead>
            <TableHead>Name</TableHead>
            <TableHead numeric>Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in rows" :key="row.id">
            <TableCell>{{ row.id }}</TableCell>
            <TableCell>{{ row.name }}</TableCell>
            <TableCell numeric>{{ row.value }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    \`
  })
}`,...r.parameters?.docs?.source}}};const $=["Composed","Variants","StickyHeader"];export{l as Composed,r as StickyHeader,o as Variants,$ as __namedExportsOrder,F as default};
