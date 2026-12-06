import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { photos as P } from '../assets/photos'
import { formatDate } from '../booking/client'
import { pick, type News } from '../booking/content'
import { useNews } from '../booking/useContent'
import { PageHeader, SiteFrame } from '../components/SiteFrame'
import { Heading, Icon, Reveal } from '../components/ui'
import { contents, languages, pagePath, type LangCode } from '../i18n'

const localeOf = (lang: LangCode) => languages.find((l) => l.code === lang)!.htmlLang

/** トップページの「お知らせ」欄（新しい順に3件）。お知らせがなければ何も出さない */
export function NewsSection({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const { data } = useNews(3)
  if (!data || data.length === 0) return null

  return (
    <section id="news" className="scroll-mt-32 px-5 pt-20 pb-4 md:pt-24 md:pb-8">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <Heading kicker="NEWS" title={t.news.heading} />
        </Reveal>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {data.map((item) => (
            <li key={item.id}>
              <Reveal className="h-full">
                <Link
                  to={`${pagePath(lang, 'news')}#news-${item.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-sm border bg-card shadow-sm transition hover:shadow-md"
                >
                  <NewsImage item={item} className="aspect-[4/3]" />
                  <div className="flex flex-1 flex-col p-5">
                    <time dateTime={item.date} className="text-xs text-muted-foreground">
                      {formatDate(item.date, localeOf(lang), true)}
                    </time>
                    <h3 className="mt-2 font-serif text-lg leading-snug font-medium group-hover:text-primary">
                      {pick(item.title, lang)}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {pick(item.body, lang)}
                    </p>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Link
            to={pagePath(lang, 'news')}
            className="inline-flex h-11 items-center gap-2 rounded-full border bg-card px-6 text-sm transition hover:bg-secondary"
          >
            {t.news.more}
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}

/** お知らせの一覧ページ（/news・/en/news など）。本文は全文を出す */
export function NewsPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const { data, error } = useNews()
  const { hash } = useLocation()

  // トップページのカードから来たとき（/news#news-3 など）、読み込みが終わってからそのお知らせへ移動する
  useEffect(() => {
    if (data && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [data, hash])

  return (
    <SiteFrame lang={lang} page="news" title={`${t.pages.news.title}｜${t.innName}`} description={t.pages.news.lead}>
      <PageHeader
        image={P.exterior}
        kicker="NEWS"
        title={t.pages.news.title}
        lead={t.pages.news.lead}
        position="70% center"
      />
      <section className="relative isolate overflow-hidden px-5 py-14 md:py-20">
        <div className="mx-auto max-w-3xl">
          {error && (
            <p role="alert" className="mt-10 rounded-sm border border-danger/40 bg-card p-4 text-sm text-danger">
              {t.news.loadFailed}
            </p>
          )}
          {data && data.length === 0 && (
            <p className="mt-10 text-center text-sm text-muted-foreground">{t.news.empty}</p>
          )}

          <div className="mt-12 space-y-8">
            {data?.map((item) => (
              <article
                key={item.id}
                id={`news-${item.id}`}
                className="scroll-mt-32 overflow-hidden rounded-sm border bg-card shadow-md"
              >
                <NewsImage item={item} className="aspect-[16/9]" />
                <div className="p-6 md:p-8">
                  <time dateTime={item.date} className="text-xs text-muted-foreground">
                    {formatDate(item.date, localeOf(lang), true)}
                  </time>
                  <h2 className="mt-2 font-serif text-xl leading-snug font-medium md:text-2xl">
                    {pick(item.title, lang)}
                  </h2>
                  {/* 本文は文字としてだけ表示する（改行はそのまま） */}
                  <p className="mt-4 text-sm leading-loose whitespace-pre-line md:text-base">{pick(item.body, lang)}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to={pagePath(lang)}
              className="inline-flex h-11 items-center rounded-full border bg-card px-6 text-sm transition hover:bg-secondary"
            >
              {t.news.back}
            </Link>
          </div>
        </div>
      </section>
    </SiteFrame>
  )
}

/** お知らせの写真。写真がないときは、宿の色の無地の枠を出す */
function NewsImage({ item, className }: { item: News; className: string }) {
  if (!item.image) {
    return (
      <div aria-hidden="true" className={`flex items-center justify-center bg-primary/10 ${className}`}>
        <span className="font-serif text-sm tracking-[0.3em] text-primary/50">NEWS</span>
      </div>
    )
  }
  return <img src={item.image} alt="" loading="lazy" className={`w-full object-cover ${className}`} />
}
