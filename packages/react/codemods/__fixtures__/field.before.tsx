import { Field, Input } from "@mild-ui/react";

export const Email = () => (
  <Field name="email" label="Email">
    <Input />
  </Field>
);

export const Plain = () => <Field name="x" />;
