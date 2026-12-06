/** 宿の各ページで共通に使う小さな部品 */
import type { ReactNode } from 'react'
import { Heading, Reveal } from '../components/ui'

/**
 * ページの中のひとまとまり。tone は以前の名残（今はどちらも同じ見た目）
 * wide：写真のカードを並べるときに使う。PC では画面の幅いっぱい近くまで広げて、写真を大きく見せる
 */
export function Block({
  kicker,
  title,
  lead,
  narrow = false,
  wide = false,
  children,
}: {
  kicker?: string
  title?: string
  lead?: string
  tone?: 'plain' | 'tint'
  narrow?: boolean
  wide?: boolean
  children: ReactNode
}) {
  return (
    <section className={`relative isolate overflow-hidden px-5 py-16 md:py-24 ${wide ? 'md:px-8' : ''}`}>
      <div className={`mx-auto ${narrow ? 'max-w-3xl' : wide ? 'max-w-[96rem]' : 'max-w-6xl'}`}>
        {kicker && title && (
          <Reveal>
            <Heading kicker={kicker} title={title} lead={lead} />
          </Reveal>
        )}
        <div className={kicker && title ? 'mt-12' : ''}>{children}</div>
      </div>
    </section>
  )
}

/** 「項目：内容」の一覧（チェックイン：15:00〜 など） */
export function InfoList({
  items,
  labelWidth = '9rem',
}: {
  items: { label: string; value: string }[]
  labelWidth?: string
}) {
  return (
    <dl className="divide-y border-y text-sm md:text-base">
      {items.map((item) => (
        <div
          key={item.label}
          className="grid gap-1 py-4 sm:grid-cols-[var(--label)_1fr]"
          style={{ ['--label' as string]: labelWidth }}
        >
          <dt className="font-medium text-primary">{item.label}</dt>
          <dd className="leading-relaxed">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** 写真と文章を横に並べる（スマホでは縦）。reverse で写真を右に */
export function MediaRow({
  image,
  position = 'center',
  reverse = false,
  children,
}: {
  image: string
  position?: string
  reverse?: boolean
  children: ReactNode
}) {
  return (
    <Reveal>
      {/* 写真を大きく：スマホでは画面の端まで、広い画面では横幅の 7/12 から画面の端まで伸ばす */}
      <div className="grid items-center gap-8 md:grid-cols-12 md:gap-12 lg:gap-16">
        <img
          src={image}
          alt=""
          loading="lazy"
          className={`-mx-5 aspect-[4/3] w-[calc(100%+2.5rem)] max-w-none object-cover md:col-span-7 md:aspect-[5/4] ${
            reverse ? 'md:order-2 md:ml-0 md:bleed-right' : 'md:mr-0 md:bleed-left'
          }`}
          style={{ objectPosition: position }}
        />
        <div className="md:col-span-5">{children}</div>
      </div>
    </Reveal>
  )
}

/** 写真が上にあるカード（館内・周辺観光・土地の魅力など）。写真がまだないときは image を省く */
export function PhotoCard({ image, children }: { image?: string; children: ReactNode }) {
  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-sm bg-card shadow-md ${
        image ? '' : 'border-t-2 border-primary'
      }`}
    >
      {image && (
        <img
          src={image}
          alt=""
          loading="lazy"
          width={1200}
          height={800}
          className="aspect-[4/3] w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-6">{children}</div>
    </article>
  )
}
