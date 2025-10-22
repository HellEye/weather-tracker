import { cva, cx } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'

const typographyStyles = cva('', {
  variants: {
    type: {
      h1: 'text-4xl mb-2 font-bold text-foreground',
      h2: 'text-3xl font-semibold text-foreground',
      h3: 'text-2xl font-semibold text-foreground',
      h4: 'text-xl font-medium text-foreground',
      base: 'text-base text-muted-foreground',
      lg: 'text-lg text-muted-foreground',
      sm: 'text-sm text-muted-foreground',
    },
  },
  defaultVariants: {
    type: 'base',
  },
})
type Variants = VariantProps<typeof typographyStyles>
const isHeading = (type: string | null): type is 'h1' | 'h2' | 'h3' | 'h4' => {
  return !!type && ['h1', 'h2', 'h3', 'h4'].includes(type)
}

export const Typography = ({
  type = 'base',
  tag,
  className,
  children,
}: {
  type?: Variants['type']
  tag?: React.ElementType
  className?: string
  children: React.ReactNode
}) => {
  const Tag = tag ? tag : isHeading(type) ? type : 'p'
  return (
    <Tag className={cx(typographyStyles({ type }), className)}>{children}</Tag>
  )
}
