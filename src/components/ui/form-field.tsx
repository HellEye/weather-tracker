import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from './field'
import { Input } from './input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'

// Using a more flexible type approach to handle TanStack Form's complex generics
interface BaseFormFieldProps {
  field: {
    name: string
    state: {
      meta: {
        isTouched: boolean
        errors: Array<any>
      }
      value: any
    }
    handleChange: (value: any) => void
    handleBlur: () => void
  }
  label?: string
  description?: string
}

interface InputFormFieldProps extends BaseFormFieldProps {
  type?: 'input' | 'password' | 'email' | 'number'
  placeholder?: string
  items?: never
}

interface SelectFormFieldProps extends BaseFormFieldProps {
  type: 'select'
  placeholder?: string
  items: Array<{ value: string; label: string }>
}

export type FormFieldProps = InputFormFieldProps | SelectFormFieldProps

export function FormField({
  field,
  label,
  description,
  placeholder,
  type = 'input',
  ...props
}: FormFieldProps) {
  const fieldId = `field-${field.name}`

  // Convert errors to strings and filter out undefined values
  const errorMessages = field.state.meta.errors
    .filter((error) => error != null)
    .map((error) => {
      if (typeof error === 'object' && 'message' in error) {
        return {
          message: String(error.message),
        }
      }
      return {
        message: typeof error === 'string' ? error : String(error),
      }
    })
  const isInvalid = field.state.meta.isTouched && errorMessages.length > 0
  const getResult = (value: string) => {
    if (type === 'number') return parseFloat(value)
    return value
  }
  return (
    <Field orientation="vertical" data-invalid={isInvalid}>
      <FieldContent>
        {label && <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>}
        {description && <FieldDescription>{description}</FieldDescription>}
        {isInvalid && <FieldError errors={errorMessages} />}
      </FieldContent>

      {type === 'select' ? (
        <Select
          name={field.name}
          value={field.state.value}
          onValueChange={field.handleChange}
        >
          <SelectTrigger
            id={fieldId}
            aria-invalid={isInvalid}
            className="min-w-[120px]"
          >
            <SelectValue placeholder={placeholder || 'Select'} />
          </SelectTrigger>
          <SelectContent position="item-aligned">
            {(props as SelectFormFieldProps).items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          id={fieldId}
          name={field.name}
          type={type === 'input' ? 'text' : type}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => {
            field.handleChange(getResult(e.target.value))
          }}
          aria-invalid={isInvalid}
          placeholder={placeholder}
          autoComplete="off"
        />
      )}
    </Field>
  )
}
