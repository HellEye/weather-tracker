import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'

const boxStyles = cva('', {
  variants: {
    variant: {
      default: 'bg-background p-6 rounded-lg shadow-md',
      outlined: 'p-6 border rounded-lg',
      muted: 'p-6 bg-muted rounded-lg',
    },
    size: {
      sm: 'w-full max-w-md',
      md: 'w-full max-w-xl',
      lg: 'w-full max-w-4xl',
      xl: 'w-full max-w-6xl',
      full: 'w-full',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'full',
  },
})

type Variants = VariantProps<typeof boxStyles>
export const Box = ({
  variant,
  size,
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
} & Variants) => {
  return (
    <div className={boxStyles({ variant, size, className })}>{children}</div>
  )
}
