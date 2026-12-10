import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{c as F,a as D,b as T,d as v,o as j}from"./index.esm-BhyIV8Ly.js";import{F as I,C as $,a as y}from"./react-hook-form-CiY25uj4.js";import{r as S}from"./index-B0WjJBI_.js";import{u as N}from"./index.esm-CbvOEqST.js";import{C as a}from"./Checkbox-ByXdQ9bN.js";import{B as P}from"./Button-Dd0M_4nK.js";import"./_commonjsHelpers-CqkleIqs.js";import"./Form-BGaJFZ8w.js";import"./cn-BaF2GUMg.js";import"./useMachine-DsNGu_6_.js";import"./useHydrated-DaRSbBeD.js";import"./refs-BWezXKfH.js";import"./Label-mrk_WNRp.js";import"./icons-4NOrAozn.js";const K={title:"Components/Checkbox",tags:["autodocs"],component:a,parameters:{layout:"centered",docs:{description:{component:"A versatile checkbox component with multiple sizes and states. Space toggles it and a mixed (indeterminate) checkbox resolves to checked, per the [WAI-ARIA APG checkbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/). Keyboard tests: `packages/react/src/components/Checkbox/Checkbox.test.tsx`."}}},argTypes:{size:{control:{type:"radio"},options:["sm","md","lg"]},checked:{control:"boolean"},defaultChecked:{control:"boolean"},disabled:{control:"boolean"},required:{control:"boolean"},indeterminate:{control:"boolean"},label:{control:"text"},name:{control:"text"},value:{control:"text"},className:{control:!1},id:{control:"text"},onCheckedChange:{control:!1,action:"checked changed"}}},d={args:{label:"Accept terms and conditions"}},m={args:{label:"Receive newsletter",checked:!0}},h={args:{label:"Disabled option",disabled:!0,checked:!1}},u={args:{label:"Partial selection",indeterminate:!0}},p={render:()=>e.jsxs("div",{className:"flex flex-col gap-4",children:[e.jsx(a,{label:"Small checkbox",size:"sm"}),e.jsx(a,{label:"Medium checkbox",size:"md"}),e.jsx(a,{label:"Large checkbox",size:"lg"})]})},b={render:()=>{const[t,n]=S.useState(!1);return e.jsx(a,{label:`Controlled checkbox (${t?"checked":"unchecked"})`,checked:t,onCheckedChange:r=>n(r===!0)})}},k={render:()=>e.jsx(a,{label:"Uncontrolled checkbox",defaultChecked:!0,onCheckedChange:t=>console.log("checked changed:",t)})},f={render:()=>{const[t,n]=S.useState("indeterminate"),r=()=>{n(t==="indeterminate"?!0:t===!0?!1:"indeterminate")};return e.jsx(a,{label:`State: ${String(t)}`,checked:t==="indeterminate"?!1:t,indeterminate:t==="indeterminate",onCheckedChange:r})}},C={render:()=>{const t=F({terms:v().required().oneOf([!0],"You must accept the terms and conditions"),newsletter:v().required(),marketing:v().required()}),n=N({resolver:j(t),defaultValues:{terms:!1,newsletter:!1,marketing:!1}}),{handleSubmit:r}=n,s=o=>{alert(`Submitted:
Terms: ${o.terms}
Newsletter: ${o.newsletter}
Marketing: ${o.marketing}`)};return e.jsx(I,{...n,children:e.jsxs("form",{onSubmit:r(s),className:"space-y-4 w-80",children:[e.jsx(y,{name:"terms",isBoolean:!0,children:e.jsx(a,{label:"I accept the terms and conditions",required:!0})}),e.jsx(y,{name:"newsletter",isBoolean:!0,children:e.jsx(a,{label:"Subscribe to newsletter"})}),e.jsx(y,{name:"marketing",isBoolean:!0,children:e.jsx(a,{label:"Receive marketing emails"})}),e.jsx(P,{type:"submit",children:"Submit"})]})})}},g={render:()=>{const t=F({newsletter:D(T().required()).required().min(1,"Please select at least one option")}),n=N({resolver:j(t),defaultValues:{newsletter:[]}}),r=o=>{alert(`Selected: ${o.newsletter.join(", ")}`)},s=[{value:"tech",label:"Technology"},{value:"health",label:"Health & Wellness"},{value:"finance",label:"Finance & Investing"},{value:"travel",label:"Travel & Adventure"},{value:"food",label:"Food & Recipes"},{value:"sports",label:"Sports & Fitness"},{value:"entertainment",label:"Movies & TV Shows"},{value:"science",label:"Science & Innovation"}];return e.jsx(I,{...n,children:e.jsxs("form",{onSubmit:n.handleSubmit(r),className:"space-y-4 w-80",children:[e.jsx($,{name:"newsletter",label:"Select newsletter topics you're interested in:",options:s,optionsClassName:"flex flex-col gap-2",required:!0}),e.jsx(P,{type:"submit",children:"Submit Selection"})]})})}},x={render:()=>{const[t,n]=S.useState("indeterminate"),[r,s]=S.useState([!1,!0,!1]),o=()=>{t===!0?(s([!1,!1,!1]),n(!1)):(s([!0,!0,!0]),n(!0))},A=(c,i)=>{const l=[...r];l[c]=i,s(l);const w=l.filter(Boolean).length;w===0?n(!1):w===l.length?n(!0):n("indeterminate")};return e.jsxs("div",{className:"space-y-3 w-80",children:[e.jsx("div",{children:e.jsx(a,{label:"Select All Features",checked:t==="indeterminate"?!1:t,indeterminate:t==="indeterminate",onCheckedChange:o,size:"lg"})}),e.jsx("div",{className:"ml-6 space-y-2",children:["Dark Mode","Notifications","Auto-save"].map((c,i)=>e.jsx(a,{label:c,checked:r[i],onCheckedChange:l=>A(i,l===!0)},c))})]})}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Accept terms and conditions"
  }
} satisfies Story`,...d.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Receive newsletter",
    checked: true
  }
} satisfies Story`,...m.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Disabled option",
    disabled: true,
    checked: false
  }
} satisfies Story`,...h.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Partial selection",
    indeterminate: true
  }
} satisfies Story`,...u.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: () => <div className="flex flex-col gap-4">
      <Checkbox label="Small checkbox" size="sm" />
      <Checkbox label="Medium checkbox" size="md" />
      <Checkbox label="Large checkbox" size="lg" />
    </div>
} satisfies Story`,...p.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [checked, setChecked] = useState(false);
    return <Checkbox label={\`Controlled checkbox (\${checked ? "checked" : "unchecked"})\`} checked={checked} onCheckedChange={val => setChecked(val === true)} />;
  }
} satisfies Story`,...b.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  render: () => <Checkbox label="Uncontrolled checkbox" defaultChecked={true} onCheckedChange={val => console.log("checked changed:", val)} />
} satisfies Story`,...k.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [state, setState] = useState<boolean | "indeterminate">("indeterminate");
    const handleToggle = () => {
      if (state === "indeterminate") setState(true);else if (state === true) setState(false);else setState("indeterminate");
    };
    return <Checkbox label={\`State: \${String(state)}\`} checked={state === "indeterminate" ? false : state} indeterminate={state === "indeterminate"} onCheckedChange={handleToggle} />;
  }
} satisfies Story`,...f.parameters?.docs?.source}}};C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      terms: yup.boolean().required().oneOf([true], "You must accept the terms and conditions"),
      newsletter: yup.boolean().required(),
      marketing: yup.boolean().required()
    });
    type FormData = yup.InferType<typeof schema>;
    const form = useForm<FormData>({
      resolver: yupResolver(schema),
      defaultValues: {
        terms: false,
        newsletter: false,
        marketing: false
      }
    });
    const {
      handleSubmit
    } = form;
    const onSubmit = (data: FormData) => {
      alert(\`Submitted:\\nTerms: \${data.terms}\\nNewsletter: \${data.newsletter}\\nMarketing: \${data.marketing}\`);
    };
    return <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-80">
          <Field name="terms" isBoolean>
            <Checkbox label="I accept the terms and conditions" required />
          </Field>

          <Field name="newsletter" isBoolean>
            <Checkbox label="Subscribe to newsletter" />
          </Field>

          <Field name="marketing" isBoolean>
            <Checkbox label="Receive marketing emails" />
          </Field>

          <Button type="submit">Submit</Button>
        </form>
      </Form>;
  }
} satisfies Story`,...C.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      newsletter: yup.array(yup.string().required()).required().min(1, "Please select at least one option")
    });
    type FormData = yup.InferType<typeof schema>;
    const form = useForm<FormData>({
      resolver: yupResolver(schema),
      defaultValues: {
        newsletter: []
      }
    });
    const onSubmit = (data: FormData) => {
      alert(\`Selected: \${data.newsletter.join(", ")}\`);
    };
    const options = [{
      value: "tech",
      label: "Technology"
    }, {
      value: "health",
      label: "Health & Wellness"
    }, {
      value: "finance",
      label: "Finance & Investing"
    }, {
      value: "travel",
      label: "Travel & Adventure"
    }, {
      value: "food",
      label: "Food & Recipes"
    }, {
      value: "sports",
      label: "Sports & Fitness"
    }, {
      value: "entertainment",
      label: "Movies & TV Shows"
    }, {
      value: "science",
      label: "Science & Innovation"
    }];

    // One field, several checkboxes: a fieldset named by its legend (see CheckboxGroupField in
    // ../examples/react-hook-form.tsx), with the error message describing the group.
    return <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-80">
          <CheckboxGroupField name="newsletter" label="Select newsletter topics you're interested in:" options={options} optionsClassName="flex flex-col gap-2" required />
          <Button type="submit">Submit Selection</Button>
        </form>
      </Form>;
  }
} satisfies Story`,...g.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => {
    const [parentChecked, setParentChecked] = useState<boolean | "indeterminate">("indeterminate");
    const [childrenChecked, setChildrenChecked] = useState([false, true, false]);
    const handleParentChange = () => {
      if (parentChecked === true) {
        // Uncheck all
        setChildrenChecked([false, false, false]);
        setParentChecked(false);
      } else {
        // Check all
        setChildrenChecked([true, true, true]);
        setParentChecked(true);
      }
    };
    const handleChildChange = (index: number, checked: boolean) => {
      const newChildren = [...childrenChecked];
      newChildren[index] = checked;
      setChildrenChecked(newChildren);

      // Update parent state
      const checkedCount = newChildren.filter(Boolean).length;
      if (checkedCount === 0) {
        setParentChecked(false);
      } else if (checkedCount === newChildren.length) {
        setParentChecked(true);
      } else {
        setParentChecked("indeterminate");
      }
    };
    return <div className="space-y-3 w-80">
        <div>
          <Checkbox label="Select All Features" checked={parentChecked === "indeterminate" ? false : parentChecked} indeterminate={parentChecked === "indeterminate"} onCheckedChange={handleParentChange} size="lg" />
        </div>

        <div className="ml-6 space-y-2">
          {["Dark Mode", "Notifications", "Auto-save"].map((feature, index) => <Checkbox key={feature} label={feature} checked={childrenChecked[index]} onCheckedChange={checked => handleChildChange(index, checked === true)} />)}
        </div>
      </div>;
  }
} satisfies Story`,...x.parameters?.docs?.source}}};const J=["Default","Checked","Disabled","Indeterminate","WithDifferentSizes","ControlledCheckbox","UncontrolledCheckbox","ToggleableIndeterminate","ReactHookFormWithYup","CheckboxGroup","IndeterminateParentChild"];export{g as CheckboxGroup,m as Checked,b as ControlledCheckbox,d as Default,h as Disabled,u as Indeterminate,x as IndeterminateParentChild,C as ReactHookFormWithYup,f as ToggleableIndeterminate,k as UncontrolledCheckbox,p as WithDifferentSizes,J as __namedExportsOrder,K as default};
