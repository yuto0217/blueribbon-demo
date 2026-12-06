import { lazy, StrictMode, Suspense, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { languages, pagePath, sitePages, type LangCode, type PageKind } from './i18n'
import { AccessPage, GuidePageView, PlansPage, SightseeingPage } from './pages/GuidePages'
import { HomePage } from './pages/HomePage'
import { NewsPage } from './pages/NewsPage'
import { CuisinePage, FacilitiesPage, OnsenPage, RoomsPage } from './pages/StayPages'
import { ReservePage } from './ReservePage'
import './index.css'

// 管理画面はお客様には不要なので、開いたときだけ読み込む
const AdminPage = lazy(() => import('./AdminPage').then((m) => ({ default: m.AdminPage })))

/** ページの種類 → 画面。URL は pagePath()（日本語は /rooms、英語は /en/rooms など） */
const pages: Record<PageKind, (props: { lang: LangCode }) => ReactElement | null> = {
  home: HomePage,
  rooms: RoomsPage,
  onsen: OnsenPage,
  cuisine: CuisinePage,
  facilities: FacilitiesPage,
  plans: PlansPage,
  access: AccessPage,
  sightseeing: SightseeingPage,
  guide: GuidePageView,
  news: NewsPage,
  reserve: ReservePage,
}

/** この宿で使うページ（sitePages にないページ、たとえば温泉のない宿の onsen は作らない） */
const usedPages: PageKind[] = ['home', ...sitePages, 'reserve']

/**
 * すべての言語 × すべてのページ。それ以外の URL は日本語のトップページ。
 * /admin は宿の方の管理画面（予約・お知らせ・プランと料金）
 */
const router = createBrowserRouter([
  ...languages.flatMap((lang) =>
    usedPages.map((page) => {
      const Page = pages[page]
      return { path: pagePath(lang.code, page), element: <Page lang={lang.code} /> }
    }),
  ),
  // 「宿について」のページはトップの WELCOME にまとめた。以前の URL はトップのその場所へ
  ...languages.map((lang) => ({
    path: `${lang.path === '/' ? '' : lang.path}/about`,
    element: <Navigate replace to={{ pathname: pagePath(lang.code), hash: '#about' }} />,
  })),
  {
    path: '/admin',
    element: (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    ),
  },
  { path: '*', element: <HomePage lang="ja" /> },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
