'use client'

import { useRef } from 'react'
import Image from 'next/image'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'
import { cn } from '@/lib/utils'

export const EASE = [0.22, 1, 0.36, 1] as const

export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

type HeadingTag = 'h1' | 'h2' | 'h3' | 'p'

export function MaskedLines({
  lines,
  as = 'h2',
  className,
  lineClassName,
  delay = 0,
  onMount = false,
  id,
}: {
  id?: string
  lines: React.ReactNode[]
  as?: HeadingTag
  className?: string
  lineClassName?: string
  delay?: number
  onMount?: boolean
}) {
  const Tag = motion[as]
  const trigger = onMount
    ? { animate: 'visible' as const }
    : {
        whileInView: 'visible' as const,
        viewport: { once: true, margin: '0px 0px -10% 0px' },
      }

  return (
    <Tag id={id} className={className} initial="hidden" {...trigger}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className={cn('block', lineClassName)}
            variants={{
              hidden: { y: '110%' },
              visible: {
                y: '0%',
                transition: { duration: 1.1, ease: EASE, delay: delay + i * 0.12 },
              },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

export function RevealImage({
  src,
  alt,
  className,
  sizes = '(min-width: 1024px) 50vw, 100vw',
  priority = false,
  parallax = 10,
  delay = 0,
  onMount = false,
}: {
  src: string
  alt: string
  className?: string
  sizes?: string
  priority?: boolean
  parallax?: number
  delay?: number
  onMount?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? ['0%', '0%'] : [`-${parallax}%`, `${parallax}%`],
  )

  const hidden = { clipPath: 'inset(100% 0% 0% 0%)' }
  const shown = { clipPath: 'inset(0% 0% 0% 0%)' }
  const trigger = onMount
    ? { animate: shown }
    : { whileInView: shown, viewport: { once: true, margin: '0px 0px -10% 0px' } }

  return (
    <motion.div
      ref={ref}
      className={cn('relative overflow-hidden bg-lavender', className)}
      initial={hidden}
      {...trigger}
      transition={{ duration: 1.4, ease: EASE, delay }}
    >
      <motion.div
        className="absolute inset-[-12%_0]"
        style={{ y }}
        initial={{ scale: 1.18 }}
        {...(onMount
          ? { animate: { scale: 1 } }
          : { whileInView: { scale: 1 }, viewport: { once: true } })}
        transition={{ duration: 1.8, ease: EASE, delay }}
      >
        <Image
          src={src || '/placeholder.svg'}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </motion.div>
    </motion.div>
  )
}

export function FloatingShape({
  className,
  duration = 9,
  distance = 18,
}: {
  className?: string
  duration?: number
  distance?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute rounded-[62%_38%_54%_46%/48%_58%_42%_52%]',
        className,
      )}
      animate={
        reduce
          ? undefined
          : { y: [0, -distance, 0], rotate: [0, 6, 0] }
      }
      transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

export function ParallaxLayer({
  children,
  className,
  speed = 60,
}: {
  children: React.ReactNode
  className?: string
  speed?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [speed, -speed])
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  )
}
