import { FormField, Input } from "@mild-ui/react";

export const Email = () => (
  <FormField name="email" label="Email">
    <Input />
  </FormField>
);

export const Plain = () => <FormField name="x" />;
