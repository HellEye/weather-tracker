import { cva, type VariantProps } from 'class-variance-authority'

const boxStyles = cva('', {
  variants: {
    variant: {
      default: 'bg-background p-6 rounded-lg shadow-md',
      outlined: 'p-6 border rounded-lg',
      muted: 'p-6 bg-muted rounded-lg',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

type Variants = VariantProps<typeof boxStyles>
export const Box = ({
  variant,
  children,
  className,
}: {
  variant?: Variants['variant']
  children: React.ReactNode
  className?: string
}) => {
  return <div className={boxStyles({ variant, className })}>{children}</div>
}
