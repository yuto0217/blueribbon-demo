/**
 * 泊まる前に知りたいことのページ：宿泊プラン・アクセス・周辺観光・ご利用案内（よくある質問）
 * 宿泊プランと料金は宿の方が管理画面で変える（API から読む）。それ以外の文章は src/i18n/ の各言語のファイル
 */
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { photos as P } from '../assets/photos'
import { formatYen } from '../booking/client'
import { pick } from '../booking/content'
import { roomTypes } from '../booking/rules'
import { usePlans } from '../booking/useContent'
import { PageHeader, SiteFrame } from '../components/SiteFrame'
import { Icon, Reveal, KeepWords } from '../components/ui'
import { contents, languages, pagePath, type LangCode, type SitePage } from '../i18n'
import { Block, InfoList, PhotoCard } from './parts'

function GuidePage({
  lang,
  page,
  kicker,
  image,
  position,
  children,
}: {
  lang: LangCode
  page: SitePage
  kicker: string
  image: string
  position?: string
  children: ReactNode
}) {
  const t = contents[lang]
  return (
    <SiteFrame lang={lang} page={page} title={`${t.pages[page].title}｜${t.innName}`} description={t.pages[page].lead}>
      <PageHeader
        image={image}
        kicker={kicker}
        title={t.pages[page].title}
        lead={t.pages[page].lead}
        position={position}
      />
      {children}
    </SiteFrame>
  )
}

/* ---------- 宿泊プラン ---------- */

export function PlansPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const locale = languages.find((l) => l.code === lang)!.htmlLang
  const plans = usePlans()
  const roomName = (type: string) => t.rooms.items.find((r) => r.type === type)?.name ?? type

  return (
    <GuidePage lang={lang} page="plans" kicker="PLANS" image={P.hero}>
      <Block>
        {(plans.error || plans.data?.length === 0) && (
          <p className="text-center text-sm text-muted-foreground">{t.plans.empty}</p>
        )}
        <ul className="space-y-5">
          {plans.data?.map((plan) => {
            const rule = roomTypes[plan.room]
            return (
              <li key={plan.id}>
                <Reveal>
                  <article className="grid gap-5 rounded-sm border-l-4 border-primary bg-card p-6 shadow-md md:grid-cols-[1fr_auto] md:items-center md:p-8">
                    <div>
                      <h2 className="font-serif text-xl md:text-2xl">{pick(plan.name, lang)}</h2>
                      {pick(plan.desc, lang) && (
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
                          {pick(plan.desc, lang)}
                        </p>
                      )}
                      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                        <span>{roomName(plan.room)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Icon name="users" className="size-3.5" />
                          {rule.minGuests}〜{rule.maxGuests}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 md:items-end">
                      <p className="font-serif text-3xl text-primary">
                        <span className="mr-2 align-middle font-sans text-xs text-muted-foreground">
                          {t.plans.perPerson}
                        </span>
                        {formatYen(plan.price, locale)}
                      </p>
                      <Link
                        to={`${pagePath(lang, 'reserve')}?plan=${encodeURIComponent(plan.id)}`}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-bold text-accent-foreground transition hover:brightness-110"
                      >
                        <Icon name="calendar" className="size-4" />
                        {t.plans.book}
                      </Link>
                    </div>
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ul>
        <p className="mt-6 text-center text-xs text-muted-foreground">※ {t.plans.note}</p>
      </Block>
    </GuidePage>
  )
}

/* ---------- アクセス ---------- */

export function AccessPage({ lang }: { lang: LangCode }) {
  const a = contents[lang].access
  return (
    <GuidePage lang={lang} page="access" kicker="ACCESS" image={P.exterior}>
      <Block>
        <div className="grid gap-10 md:grid-cols-2 md:gap-14">
          <Reveal>
            <p className="flex items-start gap-2 text-sm leading-relaxed md:text-base">
              <Icon name="mapPin" className="mt-0.5 size-5 shrink-0 text-primary" />
              {a.address}
            </p>
            <MapEmbed label={a.map} query={a.mapQuery} />
          </Reveal>
          <Reveal>
            <InfoList items={a.routes} labelWidth="6rem" />
          </Reveal>
        </div>
      </Block>
      <Block tone="tint">
        <div className="grid gap-5 md:grid-cols-2">
          {[a.parking, a.shuttle].map((item) => (
            <Reveal key={item.heading} className="h-full">
              <article className="h-full rounded-sm border-t-2 border-primary bg-card p-6 shadow-md">
                <h2 className="font-serif text-xl">{item.heading}</h2>
                <p className="mt-3 text-sm leading-relaxed md:text-base">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Block>
    </GuidePage>
  )
}

/** Google マップの埋め込み（API キーの要らない形。住所で検索する） */
function MapEmbed({ label, query }: { label: string; query: string }) {
  return (
    <iframe
      title={label}
      src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="mt-6 aspect-[16/9] w-full rounded-sm border"
    />
  )
}

/* ---------- 周辺観光 ---------- */

export function SightseeingPage({ lang }: { lang: LangCode }) {
  const s = contents[lang].sightseeing
  return (
    <GuidePage lang={lang} page="sightseeing" kicker="SIGHTSEEING" image={P.spot2}>
      <Block wide>
        <ul className="grid gap-5 sm:grid-cols-2 md:gap-6">
          {s.spots.map((spot, i) => (
            <li key={spot.name}>
              <Reveal className="h-full">
                {/* 写真は前から2つ（spot1・spot2）。3つ目からは文章だけ */}
                <PhotoCard image={[P.spot1, P.spot2][i]}>
                  {/* 距離が分からないとき（空欄）は出さない */}
                  {spot.distance && (
                    <p className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-primary">
                      <Icon name="mapPin" className="size-3.5" />
                      {spot.distance}
                    </p>
                  )}
                  <h2 className="font-serif text-xl">{spot.name}</h2>
                  {spot.text && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{spot.text}</p>}
                </PhotoCard>
              </Reveal>
            </li>
          ))}
        </ul>
      </Block>
      <Block kicker="MODEL COURSE" title={s.course.heading} lead={s.course.lead} tone="tint" narrow>
        <ol className="relative space-y-8 border-l border-primary/40 pl-6">
          {s.course.steps.map((step) => (
            <li key={step.time} className="relative">
              <span aria-hidden="true" className="absolute top-1.5 -left-[29px] size-2.5 rounded-full bg-primary" />
              <p className="text-xs font-bold text-primary">{step.time}</p>
              <p className="mt-1 font-serif text-lg"><KeepWords text={step.title} /></p>
              {step.text && <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>}
            </li>
          ))}
        </ol>
      </Block>
    </GuidePage>
  )
}

/* ---------- ご利用案内・よくある質問 ---------- */

export function GuidePageView({ lang }: { lang: LangCode }) {
  const g = contents[lang].guide
  return (
    <GuidePage lang={lang} page="guide" kicker="INFORMATION" image={P.exterior}>
      <Block kicker="INFORMATION" title={g.info.heading} narrow>
        <InfoList items={g.info.items} />
      </Block>
      <Block kicker="CANCELLATION" title={g.cancel.heading} tone="tint" narrow>
        {/* キャンセル規定が分からない宿は items を空にし、note に「お問い合わせください」と書く */}
        {g.cancel.items.length > 0 && <InfoList items={g.cancel.items} labelWidth="13rem" />}
        <p className={`${g.cancel.items.length > 0 ? 'mt-4 text-xs' : 'text-sm'} leading-relaxed text-muted-foreground`}>※ {g.cancel.note}</p>
      </Block>
      <Block kicker="FAQ" title={g.faq.heading} narrow>
        <div className="space-y-3">
          {g.faq.items.map((item) => (
            <details key={item.q} className="group rounded-sm border bg-card">
              <summary className="flex cursor-pointer list-none items-start gap-3 p-5 font-medium [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="font-serif text-primary">
                  Q.
                </span>
                <span className="flex-1 leading-relaxed">{item.q}</span>
                <Icon
                  name="chevronDown"
                  className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                />
              </summary>
              <div className="flex gap-3 border-t px-5 py-4">
                <span aria-hidden="true" className="font-serif text-primary">
                  A.
                </span>
                <p className="text-sm leading-loose md:text-base">{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </Block>
    </GuidePage>
  )
}
