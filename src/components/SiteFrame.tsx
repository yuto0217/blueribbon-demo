import { useEffect, useLayoutEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { contents, creatorUrl, languages, pagePath, sitePages, type LangCode, type PageKind } from '../i18n'
import { Header } from './Header'
import { Heading, Icon, Reveal } from './ui'

/**
 * すべてのページに共通の枠
 *   見本サイトの表示・ヘッダー・（予約ページ以外）ご予約の案内・フッターのサイトマップ・スマホ下部の予約ボタン、
 *   ページの言語とタイトル
 */
export function SiteFrame({
  lang,
  page,
  title,
  description,
  children,
}: {
  lang: LangCode
  page: PageKind
  title: string
  description: string
  children: ReactNode
}) {
  const t = contents[lang]
  const current = languages.find((l) => l.code === lang)!
  const showReserve = page !== 'reserve'

  // ページを移ったら、一番上から表示する（#about のようにページ内の場所を指すときは除く）
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  // <html lang> をページの言語に合わせる（読み上げソフトや書体の切り替えに使う）
  useEffect(() => {
    document.documentElement.lang = current.htmlLang
  }, [current.htmlLang])

  return (
    <div id="top" className={showReserve ? 'pb-20 md:pb-0' : ''}>
      <title>{title}</title>
      <meta name="description" content={description} />
      {languages.length > 1 && languages.map((l) => (
        <link key={l.code} rel="alternate" hrefLang={l.htmlLang} href={pagePath(l.code, page)} />
      ))}

      <a
        href="#main"
        className="sr-only z-[60] rounded-sm bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t.ui.skip}
      </a>

      {/* 見本サイトであることの表示（すべての言語・すべてのページで必ず出す） */}
      <p className="bg-ink px-5 py-2 text-center text-[11px] leading-relaxed text-ink-foreground/90 md:text-xs">
        {t.demo.notice}
      </p>

      <Header lang={lang} t={t} page={page} />

      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>

      {showReserve && <ReserveBlock lang={lang} />}

      <footer className="on-dark relative bg-ink px-5 pt-16 pb-10 text-ink-foreground md:pt-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
            <div>
              <p className="font-serif text-xl tracking-[0.15em]">{t.innName}</p>
              <p className="mt-3 text-xs leading-relaxed text-ink-foreground/70">{t.access.address}</p>
              <p className="mt-1 text-xs text-ink-foreground/70">
                {t.reserve.phoneLabel} {t.reserve.phone}
              </p>
            </div>
            <nav aria-label={t.footer.sitemap}>
              <p className="kicker">SITE MAP</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                {(['home', ...sitePages, 'reserve'] as const).map((p) => (
                  <li key={p}>
                    <Link to={pagePath(lang, p)} className="text-ink-foreground/80 hover:text-ink-foreground">
                      {p === 'reserve' ? t.ui.reserveCta : t.nav[p]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="mt-12 flex flex-col gap-2 border-t border-ink-foreground/15 pt-6 text-xs text-ink-foreground/60 sm:flex-row sm:justify-between">
            <a href={creatorUrl} className="underline underline-offset-2 hover:text-ink-foreground">
              {t.footer.credit}
            </a>
            <p>© 2026 {t.innName}</p>
          </div>
        </div>
      </footer>

      {/* スマホでは、どのページでも画面下に「空室検索・予約」ボタンを出す */}
      {showReserve && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden">
          <Link
            to={pagePath(lang, 'reserve')}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-accent text-accent-foreground text-sm font-bold"
          >
            <Icon name="calendar" className="size-4" />
            {t.ui.reserveCta}
          </Link>
        </div>
      )}
    </div>
  )
}

/** 各ページの上の見出し（写真の上にページ名と説明） */
export function PageHeader({
  image,
  kicker,
  title,
  lead,
  position = 'center',
}: {
  image: string
  kicker: string
  title: string
  lead: string
  /** 写真のどこを見せるか（CSS の object-position） */
  position?: string
}) {
  return (
    <section className="relative isolate flex min-h-[68svh] items-end overflow-hidden md:min-h-[78svh]">
      <img
        src={image}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-10 size-full object-cover"
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink/85 via-ink/40 to-ink/10" />
      <div className="on-dark mx-auto w-full max-w-6xl px-5 pt-20 pb-16 text-ink-foreground md:pb-24">
        <p className="kicker">{kicker}</p>
        <h1 className="mt-3 font-serif text-3xl leading-snug font-medium tracking-[0.08em] md:text-5xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-sm leading-loose text-ink-foreground/90 md:text-base">{lead}</p>}
      </div>
    </section>
  )
}

/** ご予約・お問い合わせの案内（予約ページ以外のすべてのページの下） */
function ReserveBlock({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  return (
    <section
      id="reserve"
      className="relative scroll-mt-32 bg-primary px-5 pt-20 pb-8 text-primary-foreground md:pt-24 md:pb-12"
    >
      <Reveal className="mx-auto max-w-3xl text-center">
        <Heading kicker="RESERVATION" title={t.reserve.heading} lead={t.reserve.lead} tone="dark" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-sm border border-primary-foreground/25 p-6">
            <p className="flex items-center justify-center gap-2 text-sm text-primary-foreground/80">
              <Icon name="phone" className="size-4" />
              {t.reserve.phoneLabel}
            </p>
            <p className="mt-2 font-serif text-2xl tracking-wider md:text-3xl">{t.reserve.phone}</p>
            <p className="mt-1 text-xs text-primary-foreground/70">{t.reserve.hours}</p>
          </div>
          <div className="flex items-center justify-center rounded-sm border border-primary-foreground/25 p-6">
            <Link
              to={pagePath(lang, 'reserve')}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-bold text-accent-foreground transition hover:brightness-110"
            >
              {t.reserve.online}
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>
        </div>
        <p className="mt-5 text-xs text-primary-foreground/70">※ {t.reserve.onlineNote}</p>
      </Reveal>
    </section>
  )
}
