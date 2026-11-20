import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Button } from './Button.vue'

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-transparent text-[12.5px] font-medium transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-[13px]',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,.14),0_1px_2px_rgba(16,24,40,.12)] hover:bg-blue-hover',
        outline: 'border-line bg-surface text-text shadow-[0_1px_2px_rgba(16,24,40,.04)] hover:bg-[#FAFAFB]',
        destructive: 'bg-danger text-white hover:bg-[#963814]',
        ghost: 'text-text-2 hover:bg-line-soft hover:text-text',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-7 px-2.5',
        lg: 'h-8 px-3 text-[13px]',
        icon: 'size-7',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)
export type ButtonVariants = VariantProps<typeof buttonVariants>
