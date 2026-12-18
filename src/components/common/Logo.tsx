import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

type LogoProps = {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  withLink?: boolean
}

const sizeClasses: Record<NonNullable<LogoProps['size']>, { img: string; wrapper: string }> = {
  sm: { img: 'h-[52px] sm:h-[65px] w-auto', wrapper: 'h-[52px] sm:h-[65px] px-1 sm:px-3' },
  md: { img: 'h-[60px] sm:h-[78px] w-auto', wrapper: 'h-[60px] sm:h-[78px] px-1 sm:px-4' },
  lg: { img: 'h-[64px] sm:h-[84px] md:h-[96px] w-auto', wrapper: 'h-[64px] sm:h-[84px] md:h-[96px] px-1 sm:px-4' },
}

export default function Logo({ className, size = 'md', withLink = true }: LogoProps) {
  const content = (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-2xl bg-transparent drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)]',
        sizeClasses[size].wrapper,
        className
      )}
    >
      <Image
        src="/logo-rgomes.webp"
        alt="RGOMES Engenharia"
        width={414}
        height={166}
        className={cn('select-none', sizeClasses[size].img)}
        priority
      />
    </span>
  )

  if (!withLink) return content

  return (
    <Link href="/" className="inline-flex items-center">
      {content}
    </Link>
  )
}
