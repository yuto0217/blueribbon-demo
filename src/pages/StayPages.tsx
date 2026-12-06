/**
 * 宿の中身を紹介するページ：客室・温泉・お料理・館内と過ごし方（宿のコンセプトなどはトップの WELCOME）
 * 温泉のない宿は、温泉のページを sitePages に入れず、お風呂は館内のページで案内する
 * 文章は src/i18n/ の各言語のファイル。写真は AI で生成したイメージ（本物が届いたら差し替える）
 */
import type { ReactNode } from 'react'
import { photos as P } from '../assets/photos'
import { fill, formatYen } from '../booking/client'
import { usePlans } from '../booking/useContent'
import { PageHeader, SiteFrame } from '../components/SiteFrame'
import { Icon, Reveal } from '../components/ui'
import { contents, languages, type LangCode, type SitePage } from '../i18n'
import { Block, InfoList, MediaRow, PhotoCard } from './parts'

/** ページの枠（タイトル・説明・上の写真） */
function StayPage({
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

/* ---------- 客室 ---------- */

export function RoomsPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const r = t.rooms
  const locale = languages.find((l) => l.code === lang)!.htmlLang
  const plans = usePlans()
  // 写真は文章の並び順に合わせる（room1・room2）
  const photos = [P.room1, P.room2]

  /** その部屋のプランの一番安い料金（宿の方が管理画面で決めたもの） */
  const lowestPrice = (room: (typeof r.items)[number]['type']) => {
    const prices = (plans.data ?? []).filter((p) => p.room === room).map((p) => p.price)
    return prices.length ? Math.min(...prices) : null
  }

  return (
    <StayPage lang={lang} page="rooms" kicker="ROOMS" image={P.room2} position="center 60%">
      <Block>
        <div className="space-y-16 md:space-y-24">
          {r.items.map((room, i) => (
            <MediaRow key={room.name} image={photos[i % photos.length]} reverse={i % 2 === 1}>
              <h2 className="font-serif text-2xl leading-snug">{room.name}</h2>
              <p className="mt-4 text-sm leading-loose text-muted-foreground md:text-base">{room.text}</p>
              <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {/* 分からない項目（空欄）は出さない */}
                {(
                  [
                    [r.labels.size, room.size],
                    [r.labels.beds, room.beds],
                    [r.labels.capacity, room.capacity],
                    [r.labels.view, room.view],
                  ] as const
                )
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
              </dl>
              <p className="mt-5 text-xs font-bold text-muted-foreground">{r.labels.facilities}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {room.facilities.map((f) => (
                  <li key={f} className="rounded-full border bg-card px-3 py-1 text-xs">
                    {f}
                  </li>
                ))}
              </ul>
              {lowestPrice(room.type) !== null && (
                <p className="mt-6 border-t pt-5 font-serif text-xl text-primary">
                  {fill(r.priceFrom, { price: formatYen(lowestPrice(room.type)!, locale) })}
                </p>
              )}
            </MediaRow>
          ))}
        </div>
      </Block>

      <Block kicker="AMENITIES" title={r.amenities.heading} tone="tint">
        <ul className="mx-auto grid max-w-4xl gap-3 sm:grid-cols-2 md:grid-cols-3">
          {r.amenities.items.map((item) => (
            <li key={item} className="flex items-center gap-2 rounded-full border bg-card px-5 py-3 text-sm">
              <Icon name="check" className="size-4 shrink-0 text-primary" />
              {item}
            </li>
          ))}
        </ul>
      </Block>
    </StayPage>
  )
}

/* ---------- 温泉・お風呂（sitePages に 'onsen' がある宿だけ） ---------- */

export function OnsenPage({ lang }: { lang: LangCode }) {
  const o = contents[lang].onsen
  if (!o) return null
  return (
    <StayPage lang={lang} page="onsen" kicker={o.kicker ?? 'ONSEN'} image={P.bath1 ?? P.hero}>
      <Block>
        <div className="space-y-16 md:space-y-24">
          {o.baths.map((bath, i) => (
            // 写真は前から bath1・bath2。3つ目からは2枚を繰り返す
            <MediaRow key={bath.name} image={[P.bath1, P.bath2].filter(Boolean)[i % 2] ?? P.hero} reverse={i % 2 === 1}>
              <h2 className="font-serif text-2xl leading-snug">{bath.name}</h2>
              {bath.hours && (
                <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <Icon name="clock" className="size-4 text-primary" />
                  {bath.hours}
                </p>
              )}
              <p className="mt-4 text-sm leading-loose md:text-base">{bath.text}</p>
            </MediaRow>
          ))}
        </div>
      </Block>
      <Block kicker="SPRING" title={o.spring.heading} narrow>
        <InfoList items={o.spring.items} />
        {o.spring.note && <p className="mt-3 text-xs text-muted-foreground">※ {o.spring.note}</p>}
      </Block>
      <Block kicker="MANNERS" title={o.rules.heading} narrow>
        <ul className="space-y-3">
          {o.rules.items.map((item) => (
            <li key={item} className="flex gap-3 text-sm leading-relaxed md:text-base">
              <Icon name="check" className="mt-1 size-4 shrink-0 text-primary" />
              {item}
            </li>
          ))}
        </ul>
      </Block>
    </StayPage>
  )
}

/* ---------- お料理 ---------- */

export function CuisinePage({ lang }: { lang: LangCode }) {
  const c = contents[lang].cuisine
  return (
    <StayPage lang={lang} page="cuisine" kicker="DINING" image={P.meal1}>
      <Block wide>
        <div className="grid gap-6 md:grid-cols-2">
          {c.meals.map((meal, i) => (
            <Reveal key={meal.name} className="h-full">
              {/* 写真は文章の並び順に合わせる（meal1・meal2） */}
              <PhotoCard image={[P.meal1, P.meal2][i % 2]}>
                <h2 className="font-serif text-2xl">{meal.name}</h2>
                <p className="mt-2 text-sm font-medium text-primary">{meal.style}</p>
                {meal.time && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Icon name="clock" className="size-4 text-primary" />
                    {meal.time}
                  </p>
                )}
                <p className="mt-4 text-sm leading-loose md:text-base">{meal.text}</p>
              </PhotoCard>
            </Reveal>
          ))}
        </div>
      </Block>
      <Block tone="tint">
        <MediaRow image={P.food} reverse>
          <p className="kicker">VEGETABLES</p>
          <h2 className="mt-3 font-serif text-2xl">{c.menu.heading}</h2>
          <ul className="mt-6 divide-y border-y">
            {c.menu.items.map((item) => (
              <li key={item} className="py-3 text-sm md:text-base">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">※ {c.menu.note}</p>
        </MediaRow>
      </Block>
      <Block kicker="ALLERGY" title={c.allergy.heading} narrow>
        <p className="text-sm leading-loose md:text-base">{c.allergy.text}</p>
      </Block>
    </StayPage>
  )
}

/* ---------- 館内・過ごし方 ---------- */

export function FacilitiesPage({ lang }: { lang: LangCode }) {
  const f = contents[lang].facilities
  return (
    <StayPage lang={lang} page="facilities" kicker="FACILITIES" image={P.lounge}>
      <Block wide>
        <ul className="grid gap-5 sm:grid-cols-2 md:gap-6">
          {f.items.map((item, i) => (
            <li key={item.name}>
              <Reveal className="h-full">
                {/* 写真は前から2つ（lounge・meal2）。3つ目からは文章だけ */}
                <PhotoCard image={[P.lounge, P.meal2][i]}>
                  <h2 className="font-serif text-xl">{item.name}</h2>
                  {item.hours && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <Icon name="clock" className="size-4 text-primary" />
                      {item.hours}
                    </p>
                  )}
                  <p className="mt-3 text-sm leading-relaxed">{item.text}</p>
                </PhotoCard>
              </Reveal>
            </li>
          ))}
        </ul>
      </Block>
      <Block kicker="SEASONS" title={f.activities.heading} tone="tint" wide>
        <ul className="grid gap-5 md:grid-cols-3 md:gap-6">
          {f.activities.items.map((item, i) => (
            <li key={item.name}>
              {/* 写真は前から2つ（spot1・spot2）。3つ目からは文章だけ */}
              <PhotoCard image={[P.spot1, P.spot2][i]}>
                <h3 className="font-serif text-lg">{item.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                <p className="mt-4 text-xs font-bold text-primary">{item.note}</p>
              </PhotoCard>
            </li>
          ))}
        </ul>
      </Block>
    </StayPage>
  )
}
