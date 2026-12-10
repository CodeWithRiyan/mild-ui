// storybook/react/src/examples/react-hook-form.tsx
//
// Example integration of @mild-ui/react form parts with react-hook-form.
//
// @mild-ui/react has no form-library dependency: <FormField> takes its validation state
// through props (`error`). This adapter shows how to feed that from react-hook-form, and is
// what the stories use. Copy it into your app if you use react-hook-form.
import * as React from "react";
import {
  Controller,
  FormProvider,
  useFormContext,
  type Control,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  Checkbox,
  FormControl,
  FormDescription,
  FormItem as MildFormItem,
  FormLabel,
  FormMessage,
  useFormField,
  type FieldChildProps,
  type FormItemProps as MildFormItemProps,
} from "@mild-ui/react";

/** Provides the react-hook-form methods to the fields below (`<Form {...useForm()}>`). */
export const Form = FormProvider;

// ---------------------------------------------------------------------------------------------
// FormField / FormItem: the composable shape, with the error read from react-hook-form
// ---------------------------------------------------------------------------------------------

const FieldNameContext = React.createContext<string | null>(null);

/** A react-hook-form <Controller> whose field name is known to the <FormItem> it renders. */
export function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(props: ControllerProps<TFieldValues, TName>) {
  return (
    <FieldNameContext.Provider value={props.name}>
      <Controller {...props} />
    </FieldNameContext.Provider>
  );
}

export type FormItemProps = MildFormItemProps;

/** <FormItem> that takes its name and error message from the surrounding react-hook-form field. */
export const FormItem = React.forwardRef<HTMLDivElement, FormItemProps>((props, ref) => {
  const name = React.useContext(FieldNameContext);
  const { getFieldState, formState } = useFormContext();
  const error = name ? getFieldState(name, formState).error?.message : undefined;
  return <MildFormItem ref={ref} name={name ?? undefined} error={error} {...props} />;
});
FormItem.displayName = "FormItem";

// ---------------------------------------------------------------------------------------------
// Field: label + control + description + message in one go, bound to a react-hook-form field
// ---------------------------------------------------------------------------------------------

export interface FieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  name: TName;
  control?: Control<TFieldValues>;
  label?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactElement<FieldChildProps>;
  required?: boolean;
  className?: string;
  hideError?: boolean;
  /** The control reports `onCheckedChange(boolean)` (Checkbox, Switch). */
  isBoolean?: boolean;
  /** The control reports `onValueChange(string)` (Radio, Select). */
  isRadio?: boolean;
}

export function Field<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  name,
  control,
  label,
  description,
  required,
  children,
  className,
  isBoolean,
  isRadio,
  hideError = false,
}: FieldProps<TFieldValues, TName>) {
  const formContext = useFormContext<TFieldValues>();
  const finalControl = control ?? formContext?.control;
  if (!finalControl) {
    throw new Error(`Field "${name}" requires a control prop or a surrounding <Form>`);
  }

  return (
    <FormField
      control={finalControl}
      name={name}
      render={({ field, fieldState }) => {
        const childProps = children.props;
        const bound: FieldChildProps = isBoolean
          ? {
              checked: field.value,
              onCheckedChange: (value: boolean | "indeterminate") => {
                field.onChange(value === true);
                (childProps.onCheckedChange as ((v: unknown) => void) | undefined)?.(value);
              },
            }
          : isRadio
            ? {
                value: field.value,
                onValueChange: (value: string) => {
                  field.onChange(value);
                  (childProps.onValueChange as ((v: unknown) => void) | undefined)?.(value);
                },
              }
            : { value: field.value ?? "", onChange: field.onChange };

        return (
          <MildFormItem
            name={name}
            error={fieldState.error?.message}
            required={required}
            className={className}
          >
            {label !== undefined && <FormLabel>{label}</FormLabel>}
            <FormControl>
              {React.cloneElement(children, {
                ...childProps,
                ...bound,
                onBlur: field.onBlur,
                ref: field.ref,
              })}
            </FormControl>
            {description !== undefined && <FormDescription>{description}</FormDescription>}
            {!hideError && <FormMessage />}
          </MildFormItem>
        );
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// CheckboxGroupField: several checkboxes bound to one string[] field
// ---------------------------------------------------------------------------------------------

export interface CheckboxGroupFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  name: TName;
  control?: Control<TFieldValues>;
  /** Names the group (a `<legend>`: a group has no single control for a `<label>` to point at). */
  label: React.ReactNode;
  options: { value: string; label: React.ReactNode }[];
  required?: boolean;
  /** Classes of the element that holds the checkboxes (e.g. a grid). */
  optionsClassName?: string;
  className?: string;
}

/** The group itself: a fieldset named by its legend and described by the field's error. */
function CheckboxGroupFieldset({
  label,
  optionsClassName,
  children,
}: {
  label: React.ReactNode;
  optionsClassName?: string;
  children: React.ReactNode;
}) {
  const { invalid, required, formMessageId } = useFormField("CheckboxGroupField");
  return (
    <fieldset
      className="m-0 min-w-0 border-0 p-0"
      aria-describedby={invalid ? formMessageId : undefined}
    >
      <legend className="mild-label mb-2 p-0">
        {label}
        {required && (
          <span className="mild-label__marker" aria-hidden="true">
            *
          </span>
        )}
      </legend>
      <div className={optionsClassName}>{children}</div>
    </fieldset>
  );
}

/**
 * A checkbox per option, all bound to one react-hook-form array field. The group is a
 * `<fieldset>` named by a `<legend>`; the field's error message (a <FormMessage>) describes it.
 */
export function CheckboxGroupField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  name,
  control,
  label,
  options,
  required,
  optionsClassName,
  className,
}: CheckboxGroupFieldProps<TFieldValues, TName>) {
  const formContext = useFormContext<TFieldValues>();
  const finalControl = control ?? formContext?.control;
  if (!finalControl) {
    throw new Error(`CheckboxGroupField "${name}" requires a control prop or a surrounding <Form>`);
  }

  return (
    <FormField
      control={finalControl}
      name={name}
      render={({ field, fieldState }) => {
        const selected: string[] = Array.isArray(field.value) ? field.value : [];
        return (
          <MildFormItem
            name={name}
            error={fieldState.error?.message}
            required={required}
            className={className}
          >
            <CheckboxGroupFieldset label={label} optionsClassName={optionsClassName}>
              {options.map((option) => (
                <Checkbox
                  key={option.value}
                  name={name}
                  value={option.value}
                  label={option.label}
                  checked={selected.includes(option.value)}
                  onCheckedChange={(checked) =>
                    field.onChange(
                      checked === true
                        ? [...selected, option.value]
                        : selected.filter((value) => value !== option.value),
                    )
                  }
                />
              ))}
            </CheckboxGroupFieldset>
            <FormMessage />
          </MildFormItem>
        );
      }}
    />
  );
}
