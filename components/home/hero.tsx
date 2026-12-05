'use client'

import { motion } from 'motion/react'
import { EASE, MaskedLines, RevealImage } from '@/components/motion/primitives'
import { PillLink } from '@/components/editorial'

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="mx-auto max-w-[1440px] px-5 pt-10 md:px-10 lg:pt-14">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-plum/70"
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-rose" />
          A community for women
        </motion.p>

        <MaskedLines
          as="h1"
          id="hero-title"
          onMount
          delay={0.25}
          className="mt-8 font-serif text-[15vw] leading-[0.9] tracking-[-0.025em] text-plum sm:text-[12vw] lg:text-[9.5vw] xl:text-[9rem]"
          lines={[
            <span key="a">
              Your safety. <span className="italic text-plum/85">Your voice.</span>
            </span>,
            <span key="b" className="flex items-baseline gap-[0.12em] lg:pl-[18%]">
              Your space.
              <span aria-hidden="true" className="mb-[0.2em] inline-block size-[0.16em] rounded-full bg-rose" />
            </span>,
          ]}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.9 }}
          className="mt-10 flex flex-col gap-8 md:mt-14 md:flex-row md:items-end md:justify-between"
        >
          <p className="max-w-lg text-lg leading-relaxed text-plum/80 text-pretty">
            SAHARA is a place to talk openly, feel safer and be understood — by women who have been there
            too. Join a room, share as yourself or anonymously, and take only what you need.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <PillLink href="/community" className="px-7 py-4 text-base">
              Join the Community
            </PillLink>
            <PillLink href="#explore" variant="outline">
              Explore SAHARA
            </PillLink>
          </div>
        </motion.div>
      </div>

      <div className="mx-auto mt-14 max-w-[1600px] px-3 md:mt-20 md:px-6">
        <RevealImage
          src="/images/gathering.png"
          alt="A small group of women talking together in a warmly lit living room"
          onMount
          priority
          delay={0.5}
          parallax={8}
          sizes="100vw"
          className="aspect-[4/3] w-full rounded-[2rem] sm:aspect-[16/9] lg:aspect-[21/9]"
        />
      </div>
    </section>
  )
}
