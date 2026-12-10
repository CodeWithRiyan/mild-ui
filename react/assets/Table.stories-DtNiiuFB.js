import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{T as d,a as T,b as m,c as s,d as r,e as b,f as l,g as p}from"./Table-CIqdwYl_.js";import{B as h}from"./Badge-ZIyqZsEW.js";import{T as x}from"./Text-Dop0KOme.js";import"./index-B0WjJBI_.js";import"./_commonjsHelpers-CqkleIqs.js";import"./cn-BaF2GUMg.js";const c=[{id:"inv-1",customer:"Ada Lovelace",status:"Paid",amount:250,due:"2025-01-12"},{id:"inv-2",customer:"Grace Hopper",status:"Pending",amount:125,due:"2025-02-03"},{id:"inv-3",customer:"Alan Turing",status:"Overdue",amount:400,due:"2024-12-20"},{id:"inv-4",customer:"Katherine Johnson",status:"Paid",amount:980,due:"2025-01-30"},{id:"inv-5",customer:"Margaret Hamilton",status:"Pending",amount:310,due:"2025-02-14"}],j=n=>n==="Paid"?"success":n==="Overdue"?"danger":"warning",S={title:"Data Display/Table",tags:["autodocs"],component:d,parameters:{layout:"padded",docs:{description:{component:"Data table in a horizontally scrolling container. Compose `TableCaption`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead` and `TableCell`. For sorting and row selection from `columns` and `rows`, use `DataTable` (Data Display/DataTable)."}}},argTypes:{variant:{control:"radio",options:["simple","striped","outline"]},size:{control:"radio",options:["sm","md","lg"]},hoverable:{control:"boolean"},stickyHeader:{control:"boolean"},className:{control:!1}},args:{variant:"simple",size:"md",hoverable:!1,stickyHeader:!1}},o={render:n=>e.jsxs(d,{...n,className:"w-[44rem]",children:[e.jsx(T,{children:"Invoices"}),e.jsx(m,{children:e.jsxs(s,{children:[e.jsx(r,{children:"Customer"}),e.jsx(r,{children:"Status"}),e.jsx(r,{numeric:!0,children:"Amount"})]})}),e.jsx(b,{children:c.map(a=>e.jsxs(s,{selected:a.id==="inv-2",children:[e.jsx(l,{children:a.customer}),e.jsx(l,{children:e.jsx(h,{colorScheme:j(a.status),children:a.status})}),e.jsxs(l,{numeric:!0,children:["$",a.amount.toFixed(2)]})]},a.id))}),e.jsx(p,{children:e.jsxs(s,{children:[e.jsx(l,{colSpan:2,children:"Total"}),e.jsxs(l,{numeric:!0,children:["$",c.reduce((a,u)=>a+u.amount,0).toFixed(2)]})]})})]})},t={render:()=>e.jsx("div",{className:"flex flex-col gap-6 w-[40rem]",children:["simple","striped","outline"].map(n=>e.jsxs("div",{children:[e.jsx(x,{as:"p",fontWeight:"medium",className:"mb-2",children:n}),e.jsxs(d,{variant:n,size:"sm",hoverable:!0,children:[e.jsx(m,{children:e.jsxs(s,{children:[e.jsx(r,{children:"Customer"}),e.jsx(r,{align:"center",children:"Status"}),e.jsx(r,{numeric:!0,children:"Amount"})]})}),e.jsx(b,{children:c.slice(0,3).map(a=>e.jsxs(s,{children:[e.jsx(l,{children:a.customer}),e.jsx(l,{align:"center",children:a.status}),e.jsx(l,{numeric:!0,children:a.amount})]},a.id))})]})]},n))})},i={name:"Sticky header",render:()=>e.jsxs(d,{stickyHeader:!0,variant:"striped",size:"sm",ui:{container:"max-h-64 w-[28rem]"},children:[e.jsx(m,{children:e.jsxs(s,{children:[e.jsx(r,{children:"#"}),e.jsx(r,{children:"Name"}),e.jsx(r,{numeric:!0,children:"Value"})]})}),e.jsx(b,{children:Array.from({length:30},(n,a)=>e.jsxs(s,{children:[e.jsx(l,{children:a+1}),e.jsxs(l,{children:["Row ",a+1]}),e.jsx(l,{numeric:!0,children:(a+1)*7})]},a))})]})};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: args => <Table {...args} className="w-[44rem]">
      <TableCaption>Invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead numeric>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(row => <TableRow key={row.id} selected={row.id === "inv-2"}>
            <TableCell>{row.customer}</TableCell>
            <TableCell>
              <Badge colorScheme={statusScheme(row.status)}>{row.status}</Badge>
            </TableCell>
            <TableCell numeric>\${row.amount.toFixed(2)}</TableCell>
          </TableRow>)}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell numeric>
            \${rows.reduce((sum, row) => sum + row.amount, 0).toFixed(2)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
} satisfies Story`,...o.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-6 w-[40rem]">
      {(["simple", "striped", "outline"] as const).map(variant => <div key={variant}>
          <Text as="p" fontWeight="medium" className="mb-2">
            {variant}
          </Text>
          <Table variant={variant} size="sm" hoverable>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead align="center">Status</TableHead>
                <TableHead numeric>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, 3).map(row => <TableRow key={row.id}>
                  <TableCell>{row.customer}</TableCell>
                  <TableCell align="center">{row.status}</TableCell>
                  <TableCell numeric>{row.amount}</TableCell>
                </TableRow>)}
            </TableBody>
          </Table>
        </div>)}
    </div>
} satisfies Story`,...t.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  name: "Sticky header",
  render: () => <Table stickyHeader variant="striped" size="sm" ui={{
    container: "max-h-64 w-[28rem]"
  }}>
      <TableHeader>
        <TableRow>
          <TableHead>#</TableHead>
          <TableHead>Name</TableHead>
          <TableHead numeric>Value</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({
        length: 30
      }, (_, index) => <TableRow key={index}>
            <TableCell>{index + 1}</TableCell>
            <TableCell>Row {index + 1}</TableCell>
            <TableCell numeric>{(index + 1) * 7}</TableCell>
          </TableRow>)}
      </TableBody>
    </Table>
} satisfies Story`,...i.parameters?.docs?.source}}};const R=["Composed","Variants","StickyHeader"];export{o as Composed,i as StickyHeader,t as Variants,R as __namedExportsOrder,S as default};
