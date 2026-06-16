import { cn } from '@/lib/utils'

interface AiselLogoProps {
  className?: string
  variant?: 'light' | 'dark'
}

export function AiselLogo({ className, variant = 'dark' }: AiselLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-primary'
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Simple geometric mark inspired by Aisel's clean aesthetic */}
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="28" height="28" rx="6" fill="currentColor" className={variant === 'light' ? 'text-white/20' : 'text-brand'} />
        <path
          d="M8 20L14 8L20 20"
          stroke={variant === 'light' ? 'white' : 'white'}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 16H17.5"
          stroke={variant === 'light' ? 'white' : 'white'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className={cn('text-lg font-semibold tracking-tight', textColor)}>
        aisel
      </span>
    </div>
  )
}
