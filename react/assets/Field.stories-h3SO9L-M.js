import{j as e}from"./jsx-runtime-DSvmvvsx.js";import{u as l}from"./index.esm-CbvOEqST.js";import{c,d as N,b as o,a as I,o as m}from"./index.esm-BhyIV8Ly.js";import{a as s,F as i,C as T}from"./react-hook-form-CiY25uj4.js";import{R as P}from"./index-B0WjJBI_.js";import{S as C}from"./Select-OmwqzUZG.js";import{R}from"./Radio-DDN_soyt.js";import{S as V}from"./Switch-wTl0710h.js";import{C as E}from"./Checkbox-ByXdQ9bN.js";import{I as t}from"./Input-BtvW83Zi.js";import{B as S}from"./Button-Dd0M_4nK.js";import"./_commonjsHelpers-CqkleIqs.js";import"./Form-BGaJFZ8w.js";import"./cn-BaF2GUMg.js";import"./useMachine-DsNGu_6_.js";import"./useHydrated-DaRSbBeD.js";import"./refs-BWezXKfH.js";import"./Label-mrk_WNRp.js";import"./listbox-CogJfYBr.js";import"./icons-4NOrAozn.js";import"./radio-group-BcpMULhr.js";const re={title:"Components/Form/Field",component:s,parameters:{layout:"centered",docs:{description:{component:"A flexible form field component that wraps form controls with labels, descriptions, and error messages."}}},argTypes:{name:{control:"text",description:"The name of the form field"},label:{control:"text",description:"Label text for the field"},description:{control:"text",description:"Helper text displayed below the field"},required:{control:"boolean",description:"Whether the field is required"},hideError:{control:"boolean",description:"Hide error messages"},isBoolean:{control:"boolean",description:"Mark the field as a boolean field. ex: Checkbox (single not group), Switch."},isRadio:{control:"boolean",description:"Mark the field as a Radio field"},className:{control:"text",description:"Additional CSS classes"}},tags:["autodocs"]},p={render:r=>{const a=c({username:o().required("Username is required").matches(/^[a-zA-Z0-9_]{3,20}$/,"Username must be 3-20 characters long and can only contain letters, numbers, and underscores")}),n=l({resolver:m(a),defaultValues:{username:""}}),u=d=>{alert(`Registration Successful!
Username: ${d.username}`)};return e.jsx(i,{...n,children:e.jsxs("form",{className:"space-y-4 min-w-[300px]",onSubmit:n.handleSubmit(u),children:[e.jsx(s,{...r,children:e.jsx(t,{placeholder:"Enter your name"})}),e.jsx(S,{type:"submit",children:"Submit"})]})})},args:{name:"username",label:"Username",description:"Enter your preferred username",required:!0,hideError:!1,isBoolean:!1,className:""}},h={render:()=>{const r=c({email:o().email("Enter a valid email").required("Email is required")}),a=l({resolver:m(r),defaultValues:{email:""}});return e.jsx(i,{...a,children:e.jsx("form",{className:"space-y-4 min-w-[300px]",children:e.jsx(s,{name:"email",label:"Email Address",description:"We'll never share your email with anyone else",required:!0,children:e.jsx(t,{placeholder:"Enter your email"})})})})}},f={render:()=>{const r=c({country:o().required("Please select a country")}),a=l({resolver:m(r),defaultValues:{country:""}}),n=[{value:"id",label:"Indonesia"},{value:"us",label:"United States"},{value:"ca",label:"Canada"},{value:"mx",label:"Mexico"}];return e.jsx(i,{...a,children:e.jsx("form",{className:"space-y-4 min-w-[300px]",children:e.jsx(s,{name:"country",label:"Country",description:"Select your country of residence",required:!0,children:e.jsx(C,{options:n})})})})}},b={render:()=>{const r=c({gender:o().required("Please select a gender")}),a=l({resolver:m(r),defaultValues:{gender:""}}),n=[{value:"male",label:"Male"},{value:"female",label:"Female"},{value:"other",label:"Other"}];return e.jsx(i,{...a,children:e.jsx("form",{className:"space-y-4 min-w-[300px]",children:e.jsx(s,{name:"gender",label:"Gender",description:"Select your gender",required:!0,isRadio:!0,children:e.jsx(R,{items:n,onValueChange:u=>console.log(`Gender: ${u}`)})})})})}},y={render:()=>{const r=c({acceptTerms:N().required("You must accept the terms and conditions")}),a=l({resolver:m(r),defaultValues:{acceptTerms:!1}});return e.jsx(i,{...a,children:e.jsx("form",{className:"space-y-4 min-w-[300px]",children:e.jsx(s,{name:"acceptTerms",isBoolean:!0,children:e.jsx(E,{label:"I accept the terms and conditions",required:!0,onCheckedChange:n=>console.log(`checked changed: ${n}`)})})})})}},F={render:()=>{const r=c({acceptTerms:N().required("You must accept the terms and conditions")}),a=l({resolver:m(r),defaultValues:{acceptTerms:!1}});return e.jsx(i,{...a,children:e.jsx("form",{className:"space-y-4 min-w-[300px]",children:e.jsx(s,{name:"acceptTerms",isBoolean:!0,children:e.jsx(V,{label:"I accept the terms and conditions",required:!0,onCheckedChange:n=>console.log(`checked changed: ${n}`)})})})})}},x={render:()=>{const r=c({name:o()}),a=l({resolver:m(r),defaultValues:{name:""}});return e.jsx(i,{...a,children:e.jsx("form",{className:"space-y-4 min-w-[300px]",children:e.jsx(s,{name:"search",description:"Type to search for items",children:e.jsx(t,{placeholder:"Search..."})})})})}},g={render:()=>{const r=c({email:o().email("Enter a valid email").required("Email is required")}),a=l({resolver:m(r),defaultValues:{email:""}});return e.jsx(i,{...a,children:e.jsx("form",{className:"space-y-4 min-w-[300px]",children:e.jsx(s,{name:"email",label:"Email Address",description:"We'll never share your email with anyone else",required:!0,hideError:!0,children:e.jsx(t,{placeholder:"Enter your email"})})})})}},v={render:()=>{const r=c({custom:o()}),a=l({resolver:m(r),defaultValues:{custom:""}});return e.jsx(i,{...a,children:e.jsx(s,{name:"custom",label:"Custom Styled Field",description:"This field has custom styling applied",className:"p-4 bg-gray-50 rounded-lg border",children:e.jsx(t,{placeholder:"Custom styled input"})})})}},w={render:()=>{const r=c({firstName:o().required(),lastName:o().required(),email:o().email().required(),newsletter:I(o().required()).required().min(1,"Please select at least one option")}),a=l({resolver:m(r),defaultValues:{firstName:"",lastName:"",email:"",newsletter:[]}}),n=[{value:"tech",label:"Technology"},{value:"health",label:"Health & Wellness"},{value:"finance",label:"Finance & Investing"},{value:"travel",label:"Travel & Adventure"},{value:"food",label:"Food & Recipes"},{value:"sports",label:"Sports & Fitness"},{value:"entertainment",label:"Movies & TV Shows"},{value:"science",label:"Science & Innovation"}],u=d=>{console.log("Form submitted:",d),alert("Form submitted successfully! Check console for data.")};return e.jsx(i,{...a,children:e.jsxs("form",{onSubmit:a.handleSubmit(u),className:"space-y-4 min-w-[400px] p-4 border rounded-md",children:[e.jsx(s,{name:"firstName",label:"First Name",required:!0,children:e.jsx(t,{placeholder:"John"})}),e.jsx(s,{name:"lastName",label:"Last Name",required:!0,children:e.jsx(t,{placeholder:"Doe"})}),e.jsx(s,{name:"email",label:"Email",description:"We'll use this to contact you",required:!0,children:e.jsx(t,{type:"email",placeholder:"john@example.com"})}),e.jsx(T,{name:"newsletter",label:"Select newsletter topics you're interested in:",options:n,optionsClassName:"grid grid-cols-2 gap-4",required:!0}),e.jsx(S,{type:"submit",children:"Submit"})]})})}},q={render:()=>{const r=l({defaultValues:{password:"",confirmPassword:""},mode:"onChange"}),a=r.watch("password"),n=r.watch("confirmPassword");return P.useEffect(()=>{n&&a!==n?r.setError("confirmPassword",{type:"manual",message:"Passwords do not match"}):r.clearErrors("confirmPassword")},[a,n,r]),e.jsx(i,{...r,children:e.jsxs("form",{className:"space-y-4 min-w-[300px]",children:[e.jsx(s,{name:"password",label:"Password",description:"Must be at least 8 characters",required:!0,children:e.jsx(t,{type:"password",placeholder:"Enter password"})}),e.jsx(s,{name:"confirmPassword",label:"Confirm Password",required:!0,children:e.jsx(t,{type:"password",placeholder:"Confirm password"})}),e.jsx(S,{type:"submit",children:"Create Account"})]})})}},j={render:()=>{const r=c({firstName:o().required("First name is required"),lastName:o().required("Last name is required"),email:o().email("Invalid email format").required("Email is required"),age:o().required("Age is required").matches(/^[0-9]+$/,"Age must be a number").test("is-positive","You must be at least 18 years old",d=>!!(d&&parseInt(d)>=18)),country:o().required("Please select a country"),acceptTerms:N().oneOf([!0],"You must accept the terms and conditions")}),a=l({resolver:m(r),mode:"onChange",defaultValues:{firstName:"",lastName:"",email:"",age:"",country:"",acceptTerms:!1}}),n=[{value:"id",label:"Indonesia"},{value:"us",label:"United States"},{value:"uk",label:"United Kingdom"},{value:"ca",label:"Canada"},{value:"au",label:"Australia"}],u=d=>{console.log("Form submitted:",d),alert("Form submitted successfully! Check console for data.")};return e.jsx(i,{...a,children:e.jsxs("form",{onSubmit:a.handleSubmit(u),className:"space-y-4 w-96",children:[e.jsx(s,{name:"firstName",label:"First Name",required:!0,children:e.jsx(t,{placeholder:"John"})}),e.jsx(s,{name:"lastName",label:"Last Name",required:!0,children:e.jsx(t,{placeholder:"Doe"})}),e.jsx(s,{name:"email",label:"Email Address",description:"We'll never share your email",required:!0,children:e.jsx(t,{type:"email",placeholder:"john@example.com"})}),e.jsx(s,{name:"age",label:"Age",description:"Must be 18 or older",required:!0,children:e.jsx(t,{type:"number",placeholder:"25"})}),e.jsx(s,{name:"country",label:"Country",description:"Select your country of residence",required:!0,children:e.jsx(C,{placeholder:"Select a country",options:n})}),e.jsx(s,{name:"acceptTerms",isBoolean:!0,children:e.jsx(E,{label:"I accept the terms and conditions",required:!0})}),e.jsx(S,{type:"submit",className:"w-full",children:"Submit Form"})]})})}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  render: args => {
    const schema = yup.object({
      username: yup.string().required("Username is required").matches(/^[a-zA-Z0-9_]{3,20}$/, "Username must be 3-20 characters long and can only contain letters, numbers, and underscores")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        username: ""
      }
    });
    const handleSubmit: SubmitHandler<{
      username: string;
    }> = data => {
      alert(\`Registration Successful!\\nUsername: \${data.username}\`);
    };
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]" onSubmit={form.handleSubmit(handleSubmit)}>
          <Field {...args}>
            <Input placeholder="Enter your name" />
          </Field>
          <Button type="submit">Submit</Button>
        </form>
      </Form>;
  },
  args: {
    name: "username",
    label: "Username",
    description: "Enter your preferred username",
    required: true,
    hideError: false,
    isBoolean: false,
    className: ""
  }
}`,...p.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      email: yup.string().email("Enter a valid email").required("Email is required")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        email: ""
      }
    });
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]">
          <Field name="email" label="Email Address" description={\`We'll never share your email with anyone else\`} required>
            <Input placeholder="Enter your email" />
          </Field>
        </form>
      </Form>;
  }
}`,...h.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      country: yup.string().required("Please select a country")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        country: ""
      }
    });
    const optionList = [{
      value: "id",
      label: "Indonesia"
    }, {
      value: "us",
      label: "United States"
    }, {
      value: "ca",
      label: "Canada"
    }, {
      value: "mx",
      label: "Mexico"
    }];
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]">
          <Field name="country" label="Country" description="Select your country of residence" required>
            <Select options={optionList} />
          </Field>
        </form>
      </Form>;
  }
}`,...f.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      gender: yup.string().required("Please select a gender")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        gender: ""
      }
    });
    const options = [{
      value: "male",
      label: "Male"
    }, {
      value: "female",
      label: "Female"
    }, {
      value: "other",
      label: "Other"
    }];
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]">
          <Field name="gender" label="Gender" description="Select your gender" required isRadio>
            <Radio items={options} onValueChange={value => console.log(\`Gender: \${value}\`)} />
          </Field>
        </form>
      </Form>;
  }
}`,...b.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      acceptTerms: yup.boolean().required("You must accept the terms and conditions")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        acceptTerms: false
      }
    });
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]">
          <Field name="acceptTerms" isBoolean>
            <Checkbox label="I accept the terms and conditions" required onCheckedChange={val => console.log(\`checked changed: \${val}\`)} />
          </Field>
        </form>
      </Form>;
  }
}`,...y.parameters?.docs?.source}}};F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      acceptTerms: yup.boolean().required("You must accept the terms and conditions")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        acceptTerms: false
      }
    });
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]">
          <Field name="acceptTerms" isBoolean>
            <Switch label="I accept the terms and conditions" required onCheckedChange={val => console.log(\`checked changed: \${val}\`)} />
          </Field>
        </form>
      </Form>;
  }
}`,...F.parameters?.docs?.source}}};x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      name: yup.string()
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        name: ""
      }
    });
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]">
          <Field name="search" description="Type to search for items">
            <Input placeholder="Search..." />
          </Field>
        </form>
      </Form>;
  }
}`,...x.parameters?.docs?.source}}};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      email: yup.string().email("Enter a valid email").required("Email is required")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        email: ""
      }
    });
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]">
          <Field name="email" label="Email Address" description={\`We'll never share your email with anyone else\`} required hideError>
            <Input placeholder="Enter your email" />
          </Field>
        </form>
      </Form>;
  }
}`,...g.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      custom: yup.string()
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        custom: ""
      }
    });
    return <Form {...form}>
        <Field name="custom" label="Custom Styled Field" description="This field has custom styling applied" className="p-4 bg-gray-50 rounded-lg border">
          <Input placeholder="Custom styled input" />
        </Field>
      </Form>;
  }
}`,...v.parameters?.docs?.source}}};w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      firstName: yup.string().required(),
      lastName: yup.string().required(),
      email: yup.string().email().required(),
      newsletter: yup.array(yup.string().required()).required().min(1, "Please select at least one option")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      defaultValues: {
        firstName: "",
        lastName: "",
        email: "",
        newsletter: []
      }
    });
    const newsletterOptions = [{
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
    const onSubmit = (data: yup.InferType<typeof schema>) => {
      console.log("Form submitted:", data);
      alert("Form submitted successfully! Check console for data.");
    };
    return <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 min-w-[400px] p-4 border rounded-md">
          <Field name="firstName" label="First Name" required>
            <Input placeholder="John" />
          </Field>

          <Field name="lastName" label="Last Name" required>
            <Input placeholder="Doe" />
          </Field>

          <Field name="email" label="Email" description="We'll use this to contact you" required>
            <Input type="email" placeholder="john@example.com" />
          </Field>

          <CheckboxGroupField name="newsletter" label="Select newsletter topics you're interested in:" options={newsletterOptions} optionsClassName="grid grid-cols-2 gap-4" required />

          <Button type="submit">Submit</Button>
        </form>
      </Form>;
  }
}`,...w.parameters?.docs?.source}}};q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  render: () => {
    const form = useForm({
      defaultValues: {
        password: "",
        confirmPassword: ""
      },
      mode: "onChange"
    });
    const password = form.watch("password");
    const confirmPassword = form.watch("confirmPassword");
    React.useEffect(() => {
      if (confirmPassword && password !== confirmPassword) {
        form.setError("confirmPassword", {
          type: "manual",
          message: "Passwords do not match"
        });
      } else {
        form.clearErrors("confirmPassword");
      }
    }, [password, confirmPassword, form]);
    return <Form {...form}>
        <form className="space-y-4 min-w-[300px]">
          <Field name="password" label="Password" description="Must be at least 8 characters" required>
            <Input type="password" placeholder="Enter password" />
          </Field>

          <Field name="confirmPassword" label="Confirm Password" required>
            <Input type="password" placeholder="Confirm password" />
          </Field>

          <Button type="submit">Create Account</Button>
        </form>
      </Form>;
  }
}`,...q.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => {
    const schema = yup.object({
      firstName: yup.string().required("First name is required"),
      lastName: yup.string().required("Last name is required"),
      email: yup.string().email("Invalid email format").required("Email is required"),
      age: yup.string().required("Age is required").matches(/^[0-9]+$/, "Age must be a number").test("is-positive", "You must be at least 18 years old", value => !!(value && parseInt(value) >= 18)),
      country: yup.string().required("Please select a country"),
      acceptTerms: yup.boolean().oneOf([true], "You must accept the terms and conditions")
    });
    const form = useForm({
      resolver: yupResolver(schema),
      mode: "onChange",
      defaultValues: {
        firstName: "",
        lastName: "",
        email: "",
        age: "",
        country: "",
        acceptTerms: false
      }
    });
    const countryOptions = [{
      value: "id",
      label: "Indonesia"
    }, {
      value: "us",
      label: "United States"
    }, {
      value: "uk",
      label: "United Kingdom"
    }, {
      value: "ca",
      label: "Canada"
    }, {
      value: "au",
      label: "Australia"
    }];
    const onSubmit = (data: yup.InferType<typeof schema>) => {
      console.log("Form submitted:", data);
      alert("Form submitted successfully! Check console for data.");
    };
    return <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-96">
          <Field name="firstName" label="First Name" required>
            <Input placeholder="John" />
          </Field>

          <Field name="lastName" label="Last Name" required>
            <Input placeholder="Doe" />
          </Field>

          <Field name="email" label="Email Address" description="We'll never share your email" required>
            <Input type="email" placeholder="john@example.com" />
          </Field>

          <Field name="age" label="Age" description="Must be 18 or older" required>
            <Input type="number" placeholder="25" />
          </Field>

          <Field name="country" label="Country" description="Select your country of residence" required>
            <Select placeholder="Select a country" options={countryOptions} />
          </Field>

          <Field name="acceptTerms" isBoolean>
            <Checkbox label="I accept the terms and conditions" required />
          </Field>

          <Button type="submit" className="w-full">
            Submit Form
          </Button>
        </form>
      </Form>;
  }
}`,...j.parameters?.docs?.source}}};const ae=["TextInput","Required","SelectField","RadioGroupField","CheckboxField","SwitchField","NoLabel","HiddenError","CustomStyled","MultipleFields","PasswordFields","CompleteFormWithYup"];export{y as CheckboxField,j as CompleteFormWithYup,v as CustomStyled,g as HiddenError,w as MultipleFields,x as NoLabel,q as PasswordFields,b as RadioGroupField,h as Required,f as SelectField,F as SwitchField,p as TextInput,ae as __namedExportsOrder,re as default};
