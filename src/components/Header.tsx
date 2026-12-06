import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { languages, pagePath, sitePages, type LangCode, type PageKind } from '../i18n'
import type { Content } from '../i18n/types'
import { Icon } from './ui'

/**
 * ヘッダー：宿の名前・ページのタブ・「空室検索・予約」ボタン・言語の切り替え（Language）。
 * ページへのリンクはタブだけに置く（同じリンクを出すメニューボタンは置かない）。
 * 広い画面（xl 以上）はタブを1段目に並べ、それより狭い画面は2段目に横スクロールのタブを置く。
 * 予約ボタンはどのページにも出す（スマホでは画面下の固定ボタン＝ReserveBar を使う）
 */
export function Header({ lang, t, page }: { lang: LangCode; t: Content; page: PageKind }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:h-20 md:px-8">
        <Link to={pagePath(lang)} className="flex shrink-0 items-baseline gap-2">
          <span className="font-serif text-base font-bold tracking-[0.08em] sm:text-lg md:text-xl md:tracking-[0.15em]">{t.innName}</span>
          <span className="hidden text-[10px] tracking-[0.35em] whitespace-nowrap text-muted-foreground sm:inline xl:hidden 2xl:inline">{t.area}</span>
        </Link>

        <PageTabs lang={lang} t={t} className="hidden items-center gap-4 text-sm xl:flex" />

        <div className="flex items-center gap-2">
          <Link
            to={pagePath(lang, 'reserve')}
            className="hidden h-10 items-center gap-1.5 rounded-full bg-accent px-5 text-sm whitespace-nowrap font-medium text-accent-foreground transition hover:brightness-110 md:inline-flex"
          >
            <Icon name="calendar" className="size-4" />
            {t.ui.reserveCta}
          </Link>
          <LanguageSwitcher lang={lang} page={page} />
        </div>
      </div>

      {/* xl より狭い画面：2段目のタブ（入りきらない分は横にスクロール） */}
      <PageTabs lang={lang} t={t} scrollable className="border-t xl:hidden" />
    </header>
  )
}

/** ページのタブ。今のページは色と下線で示す */
function PageTabs({ lang, t, className, scrollable = false }: { lang: LangCode; t: Content; className: string; scrollable?: boolean }) {
  const listRef = useRef<HTMLUListElement>(null)

  // 横スクロールのタブでは、今のページのタブが見える位置までずらす（縦にはスクロールしない）
  useEffect(() => {
    const list = listRef.current
    if (!scrollable || !list) return
    const active = list.querySelector<HTMLElement>('[aria-current="page"]')
    if (!active) return
    const left = active.offsetLeft
    if (left + active.offsetWidth > list.scrollLeft + list.clientWidth || left < list.scrollLeft) {
      list.scrollLeft = left - (list.clientWidth - active.offsetWidth) / 2
    }
  })

  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center whitespace-nowrap border-b-2 transition-colors hover:text-primary ${
      scrollable ? 'h-11 px-3' : 'h-10'
    } ${isActive ? 'border-primary font-bold text-primary' : 'border-transparent'}`

  return (
    <nav aria-label={t.ui.menu} className={className}>
      <ul
        ref={listRef}
        className={
          scrollable
            ? 'no-scrollbar relative mx-auto flex w-fit max-w-full overflow-x-auto px-2 text-sm md:px-8'
            : 'flex items-center gap-4'
        }
      >
        {sitePages.map((p) => (
          <li key={p} className="shrink-0">
            <NavLink to={pagePath(lang, p)} className={tabClass}>
              {t.nav[p]}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * 右上の言語メニュー（ボタンの名前はどの言語でも「Language」）。選ぶとその言語のページ（/en など）に移動する。
 * 日本語だけの宿（languages が1つ）では出さない
 */
function LanguageSwitcher({ lang, page }: { lang: LangCode; page: PageKind }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = languages.find((l) => l.code === lang)

  // メニューの外を押したとき・Esc キーで閉じる
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (languages.length < 2) return null

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Language: ${current?.label}`}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-1.5 rounded-sm border px-2.5 text-sm whitespace-nowrap transition-colors hover:bg-secondary sm:px-3"
      >
        <Icon name="globe" className="size-4 text-primary" />
        <span>Language</span>
        <Icon name="chevronDown" className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="absolute top-full right-0 z-50 mt-2 w-40 overflow-hidden rounded-sm border bg-card py-1 shadow-lg">
          {languages.map((l) => (
            <li key={l.code}>
              <Link
                to={pagePath(l.code, page)}
                lang={l.htmlLang}
                hrefLang={l.htmlLang}
                aria-current={l.code === lang ? 'true' : undefined}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between px-4 py-2.5 text-sm hover:bg-secondary ${
                  l.code === lang ? 'font-bold text-primary' : ''
                }`}
              >
                {l.label}
                {l.code === lang && <Icon name="check" className="size-4 text-primary" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
