import type { RoomType } from '../booking/rules'

/**
 * 1つの言語ぶんのサイトの文章。言語を足すときは、この形に合わせて ja.ts などと同じファイルを作る。
 * 宿泊プラン・料金・お知らせは宿の方が管理画面で変えるので、ここにはない（データベースにある）。
 */

/**
 * 宿のサイトに置けるページ（トップと予約ページ以外）。
 * onsen（温泉・お風呂）は、温泉や特色のあるお風呂がある宿だけ sitePages に入れる（文章は Content の onsen）
 */
export type SitePage =
  | 'rooms'
  | 'onsen'
  | 'cuisine'
  | 'facilities'
  | 'plans'
  | 'access'
  | 'sightseeing'
  | 'guide'
  | 'news'

/**
 * この宿のサイトで使うページ。並び順がメニューの順。
 * 温泉の宿は 'rooms' の次に 'onsen' を入れ、Content の onsen を書き、写真の bath1・bath2 を入れる
 */
export const sitePages: readonly SitePage[] = [
  'rooms',
  'onsen',
  'cuisine',
  'facilities',
  'plans',
  'access',
  'sightseeing',
  'guide',
  'news',
]

type Item = { label: string; value: string }

/**
 * 宿の物語（トップの WELCOME の中）のエピソードの種類。並び順はこの順で、最後は必ず「これからの思い」。
 * origin：始めたきっかけ（なぜこの場所で、なぜ宿を始めたのか）
 * early：開業当時の苦労（少しだけ。長い苦労話・愚痴にしない）
 * guests：お客様との思い出（何度も来てくださる方の話など）
 * craft：こだわりが生まれた理由（今の魅力とつながる話）
 * land：土地への思い（まわりの自然・季節・地元の人とのつながり）
 * future：これからの思い（どんな時間を過ごしてほしいか。予約の後押しになるよう最後に置く）
 */
export const storyKinds = ['origin', 'early', 'guests', 'craft', 'land', 'future'] as const
export type StoryKind = (typeof storyKinds)[number]

export interface Content {
  meta: { title: string; description: string }
  /** 画面の一番上に出す「見本サイトです」の表示 */
  demo: { notice: string }
  /** 宿の名前（ロゴ・フッター） */
  innName: string
  /** ヘッダーの宿名の横に出す地名の英字（例：HARA, YATSUGATAKE） */
  area: string
  /** メニューに出す各ページの名前（使わないページの分も書いておく。sitePages にないページは出ない） */
  nav: { home: string } & Record<SitePage, string>
  /** 各ページの上の見出し（タイトルと、ひとこと説明） */
  pages: Record<SitePage, { title: string; lead: string }>
  ui: {
    menu: string
    skip: string
    /** どのページにも出す予約ボタン */
    reserveCta: string
    more: string
  }
  home: {
    title: string[]
    lead: string
    introHeading: string
    /** 各ページへの入口のカードの区切りの見出し（「〇〇をもっと知る」） */
    cardsHeading: string
  }
  /** トップページの WELCOME（宿のコンセプトと宿の物語を1つの区切りに）と、そのすぐ後の土地の魅力（LOCAL） */
  about: {
    /** WELCOME の最初の紹介文（開業年などの数字もここに入れる） */
    concept: { body: string[] }
    /**
     * 宿の物語（WELCOME の紹介文の下に続ける）。年表ではなく、エピソードを短い文章で並べる。6種類すべてそろわなくてよい
     * （分かっているものだけ書く。分からないエピソードは作らず、項目ごと書かない）。
     * エピソードが1つもなければ、WELCOME は紹介文だけになる（HomePage.tsx）
     */
    story: {
      episodes: { kind: StoryKind; label: string; title: string; body: string[] }[]
    }
    /** 土地の魅力：WELCOME のすぐ後の別の区切り（LOCAL） */
    local: { heading: string; lead: string; items: { title: string; text: string }[] }
  }
  rooms: {
    labels: { size: string; beds: string; capacity: string; view: string; facilities: string }
    /** {price} が、その部屋のプランの一番安い料金に置き換わる */
    priceFrom: string
    items: {
      type: RoomType
      name: string
      text: string
      /** 分からない項目は空欄にする（表示しない） */
      size: string
      beds: string
      capacity: string
      view: string
      facilities: string[]
    }[]
    amenities: { heading: string; items: string[] }
  }
  /**
   * 温泉・お風呂のページ（sitePages に 'onsen' を入れた宿だけ。ない宿は書かない）
   * baths：浴場ごと（写真は前から bath1・bath2）。spring：泉質など。rules：入浴のきまり
   * kicker：ページの上の英字の添え字（省くと ONSEN。温泉ではないお風呂の宿は BATH など）
   */
  onsen?: {
    kicker?: string
    baths: { name: string; hours: string; text: string }[]
    spring: { heading: string; items: Item[]; note: string }
    rules: { heading: string; items: string[] }
  }
  cuisine: {
    /** time が空欄なら時間は表示しない */
    meals: { name: string; style: string; time: string; text: string }[]
    menu: { heading: string; note: string; items: string[] }
    allergy: { heading: string; text: string }
  }
  facilities: {
    /** hours が空欄なら時間は表示しない。写真があるのは前から順に（StayPages.tsx） */
    items: { name: string; hours: string; text: string }[]
    /** 季節の楽しみ（note は季節など） */
    activities: { heading: string; items: { name: string; text: string; note: string }[] }
  }
  plans: {
    note: string
    perPerson: string
    /** 表示できるプランがないとき */
    empty: string
    book: string
  }
  access: {
    address: string
    map: string
    routes: Item[]
    /** Google マップで検索する住所（番地まで） */
    mapQuery: string
    parking: { heading: string; text: string }
    shuttle: { heading: string; text: string }
  }
  sightseeing: {
    spots: { name: string; distance: string; text: string }[]
    course: { heading: string; lead: string; steps: { time: string; title: string; text: string }[] }
  }
  guide: {
    info: { heading: string; items: Item[] }
    cancel: { heading: string; items: Item[]; note: string }
    faq: { heading: string; items: { q: string; a: string }[] }
  }
  /** 電話・オンラインでの予約の案内（各ページの下） */
  reserve: {
    heading: string
    lead: string
    phoneLabel: string
    phone: string
    hours: string
    online: string
    onlineNote: string
  }
  /** お知らせ（トップページの欄と、/news の一覧ページ） */
  news: {
    heading: string
    more: string
    empty: string
    back: string
    loadFailed: string
  }
  footer: { credit: string; sitemap: string }
  /** 予約ページ（/reserve など） */
  booking: {
    title: string
    lead: string
    demoNote: string
    steps: [string, string, string]
    plan: string
    guests: string
    /** {n} が人数に置き換わる */
    guestsUnit: string
    calendarHelp: string
    pickCheckOut: string
    legend: { available: string; few: string; full: string; closed: string }
    prevMonth: string
    nextMonth: string
    checkIn: string
    checkOut: string
    /** {n} が泊数に置き換わる */
    nights: string
    maxNights: string
    notSelected: string
    total: string
    /** {price}・{guests}・{nights} が置き換わる */
    breakdown: string
    toGuestInfo: string
    back: string
    toConfirm: string
    submit: string
    submitting: string
    required: string
    form: {
      name: string
      namePlaceholder: string
      email: string
      phone: string
      arrival: string
      arrivalUndecided: string
      message: string
      messagePlaceholder: string
    }
    confirmTitle: string
    /** 選んだ日程に予約できない日があるとき */
    unavailable: string
    done: { title: string; number: string; note: string; backHome: string }
    errors: {
      loadFailed: string
      full: string
      invalid: string
      generic: string
    }
  }
}
