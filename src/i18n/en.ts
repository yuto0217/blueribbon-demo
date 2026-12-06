import type { Content } from './types'

/** English. Translated from the Japanese text (ja.ts). Do not add information that is not in Japanese. */
export const en: Content = {
  meta: {
    title: 'Pension Blue Ribbon | Lake Yamanaka: a waterfall bath and homemade French cuisine (sample site)',
    description:
      'A sample website for Pension Blue Ribbon, in the woods at 1,000 m above sea level in Yamanakako Village, Yamanashi. A private open-air bath with a waterfall, and homemade French course dinners.',
  },
  demo: {
    notice: 'This is a sample website created as a proposal.',
  },
  innName: 'Pension Blue Ribbon',
  area: 'LAKE YAMANAKA',
  nav: {
    home: 'Home',
    rooms: 'Rooms',
    onsen: 'Baths',
    cuisine: 'Dining',
    facilities: 'Facilities',
    plans: 'Plans',
    access: 'Access',
    sightseeing: 'Sightseeing',
    guide: 'Guide & FAQ',
    news: 'News',
  },
  pages: {
    rooms: { title: 'Rooms', lead: 'Western-style rooms from twins to five beds, including rooms with a loft or a high ceiling.' },
    onsen: { title: 'Baths', lead: 'An open-air bath with a waterfall and two indoor baths. You can lock each one and use it privately.' },
    cuisine: { title: 'Dining', lead: 'Homemade French course dinners, made without canned, frozen or ready-made foods.' },
    facilities: { title: 'Facilities', lead: 'A lounge with tropical fish tanks, a counter bar, and the owner’s guitars.' },
    plans: { title: 'Plans', lead: '' },
    access: { title: 'Access', lead: 'About 10 minutes by car from the Yamanakako IC on the Higashi-Fujigoko Road.' },
    sightseeing: { title: 'Sightseeing', lead: 'Things to enjoy around Mt. Fuji and Lake Yamanaka.' },
    guide: { title: 'Guide & FAQ', lead: 'Check-in and check-out, payment, cancellation policy and more.' },
    news: { title: 'News', lead: 'News from the inn.' },
  },
  ui: {
    menu: 'Menu',
    skip: 'Skip to main content',
    reserveCta: 'Check availability',
    more: 'Learn more',
  },
  home: {
    title: ['A triangle-roofed inn', 'by Lake Yamanaka.'],
    lead: 'An open-air bath with a waterfall that you can lock and enjoy privately, and French course dinners made without canned or frozen foods. A pension in the woods by Lake Yamanaka.',
    introHeading: 'A relaxed pension in the woods',
    cardsHeading: 'Discover Blue Ribbon',
  },
  about: {
    concept: {
      body: [
        'Blue Ribbon is a triangle-roofed pension that opened in July 2000 in the woods by Lake Yamanaka, 1,000 m above sea level. We have seven Western-style rooms, a private open-air bath with a waterfall, and homemade French course dinners.',
      ],
    },
    story: {
      episodes: [
        {
          kind: 'guests',
          label: 'Our guests',
          title: 'Tell us about the races',
          body: [
            'The owner has always loved watching motorcycle and car races. On race days at Fuji Speedway we have many guests, so he rarely gets to go. We would love to hear your stories about the races and events.',
          ],
        },
        {
          kind: 'craft',
          label: 'What we care about',
          title: 'A pension like an aquarium',
          body: [
            'Keeping tropical fish has been the owner’s hobby since childhood. Wishing to make “a pension like an aquarium,” he has placed large tanks in the lounge and dining room.',
          ],
        },
        {
          kind: 'land',
          label: 'This land',
          title: 'At Lake Yamanaka, a World Heritage site',
          body: [
            'Lake Yamanaka is one of the component sites of the World Heritage site “Fujisan.” We are grateful to be able to run our pension here. The barrel in the back garden has become a bathing spot for wild birds.',
          ],
        },
        {
          kind: 'future',
          label: 'Looking ahead',
          title: 'A place to relax',
          body: ['Above all, we want you to feel relaxed and at ease.'],
        },
      ],
    },
    local: {
      heading: 'Lake Yamanaka',
      lead: 'A lake at 1,000 m above sea level, at the foot of Mt. Fuji.',
      items: [
        { title: 'Homemade French cuisine', text: 'Dinner is a French course arranged to suit Japanese tastes.' },
        { title: 'Lake Yamanaka', text: 'Enjoy smelt fishing from a heated dome boat (closed in July and August).' },
        { title: 'In the woods', text: 'A pension in the woods by Lake Yamanaka, 1,000 m above sea level.' },
      ],
    },
  },
  rooms: {
    labels: { size: 'Size', beds: 'Bedding', capacity: 'Capacity', view: 'View', facilities: 'Facilities' },
    priceFrom: 'From {price} per adult',
    items: [
      {
        type: 'western',
        name: 'Rooms with a loft (103, 104)',
        text: 'Rooms with a loft. Room 104 is our largest room, and Room 103 has a unit bath.',
        size: '',
        beds: 'Beds',
        capacity: '103: 2–4 / 104: 4–5 guests',
        view: '',
        facilities: ['Wi-Fi', 'Air conditioning and heater', 'Refrigerator', 'Hair dryer', 'TV'],
      },
      {
        type: 'western',
        name: 'Connecting room (101)',
        text: 'Two connected rooms for families and groups.',
        size: '',
        beds: 'Beds',
        capacity: '2–5 guests',
        view: '',
        facilities: ['Wi-Fi', 'Air conditioning and heater', 'Refrigerator', 'Hair dryer', 'TV'],
      },
      {
        type: 'western',
        name: 'Second-floor rooms (201–204)',
        text: 'Including a room with a high ceiling (201), a room with a washbasin and toilet (202), and a room with a double bed (204).',
        size: '',
        beds: 'Beds',
        capacity: '2–4 guests',
        view: '',
        facilities: ['Wi-Fi', 'Air conditioning and heater', 'Refrigerator', 'Hair dryer', 'TV'],
      },
    ],
    amenities: {
      heading: 'About the rooms',
      items: [
        'Down duvets and sanitizing beds made in 2020 in every room',
        'Free Wi-Fi',
        'Pajamas are not provided. Please bring your own',
        'The whole building is non-smoking',
      ],
    },
  },
  onsen: {
    kicker: 'BATH',
    baths: [
      {
        name: 'Open-air bath with a waterfall',
        hours: '6:30–23:30',
        text: 'An open-air bath with a waterfall, renewed in July 2020. Couples and families can use it privately at no charge. The bath smells of hinoki cypress, and the changing room has a hiba wood floor. In winter, the frozen waterfall is lit up.',
      },
      {
        name: 'Indoor baths (two)',
        hours: '24 hours',
        text: 'Two indoor baths with artificial hot spring water made with natural minerals. Lock the door from inside and use them privately.',
      },
    ],
    spring: {
      heading: 'About the water',
      items: [
        { label: 'Open-air bath', value: 'Soft water' },
        { label: 'Indoor baths', value: 'Artificial hot spring water with natural minerals' },
        { label: 'Use', value: 'Private and free of charge' },
      ],
      note: 'These are not natural hot springs.',
    },
    rules: {
      heading: 'Bathing',
      items: ['The open-air bath is open 6:30–23:30, and the indoor baths 24 hours.', 'Please lock the door and use the baths privately.'],
    },
  },
  cuisine: {
    meals: [
      {
        name: 'Dinner',
        style: 'French course',
        time: '18:30',
        text: 'A course of hors d’oeuvre, soup, salad, main dish, dessert and coffee, arranged to suit Japanese tastes.',
      },
      {
        name: 'Breakfast',
        style: 'In the dining room',
        time: '',
        text: 'Breakfast is served in the dining room with the tropical fish tanks.',
      },
    ],
    menu: {
      heading: 'Homemade',
      note: 'On the smelt fishing plan, bring the smelt you caught that day and we will make tempura for dinner.',
      items: [
        'No canned, frozen or ready-made foods',
        'Homemade cakes for dessert',
        'A wine cellar in the basement',
        'Children’s meals available (portions for up to about second grade)',
      ],
    },
    allergy: {
      heading: 'Allergies',
      text: 'If there is anything you cannot eat, please let us know when you book.',
    },
  },
  facilities: {
    items: [
      { name: 'Lounge', hours: '', text: 'Five tropical fish tanks, including a large 1.5 m tank. Jellyfish are on display in winter only.' },
      { name: 'Dining room', hours: '', text: 'The French course dinner and breakfast are served in the dining room with the tropical fish tanks.' },
      { name: 'Counter bar', hours: '21:00–23:00', text: 'Enjoy the evening at the counter bar.' },
      { name: 'Guitars', hours: '', text: 'A nylon-string guitar is always in the lounge. If you would like to play the owner’s folk guitar, just ask.' },
    ],
    activities: {
      heading: 'Enjoying Lake Yamanaka',
      items: [
        { name: 'Smelt fishing', text: 'Smelt fishing from a dome boat. We can introduce a boat operator. There is also a plan available only on our website.', note: 'Closed in July and August' },
        { name: 'Fuji Speedway', text: 'About 20 minutes via the Mikuni and Myojin passes, with no traffic lights. There is also a plan available only on our website.', note: 'On race days' },
        { name: 'Diamond Fuji', text: 'Lake Yamanaka is also known for photographing “Diamond Fuji,” when the sun meets the summit of Mt. Fuji.', note: 'Depends on the season' },
      ],
    },
  },
  plans: {
    note: 'Prices are per adult per night, including service charge and excluding consumption tax (as listed on our website). Prices differ on nights before holidays and in high season.',
    perPerson: 'Per adult',
    empty: 'No plans are available at the moment.',
    book: 'Book this plan',
  },
  access: {
    address: '508-797 Hirano, Yamanakako-mura, Minamitsuru-gun, Yamanashi 401-0502',
    map: 'Map',
    mapQuery: '山梨県南都留郡山中湖村平野508-797',
    routes: [
      { label: 'By car', value: 'From the Kawaguchiko IC on the Chuo Expressway, take the Higashi-Fujigoko Road to the Yamanakako IC, then about 10 minutes on Route 138. About 30 minutes from the Gotemba IC on the Tomei Expressway.' },
      { label: 'Express bus', value: 'About 2 hours 15 minutes by express bus from Shinjuku West Exit to Lake Yamanaka.' },
      { label: 'Train and bus', value: 'About 90 minutes by bus from JR Mishima Station. Get off at “Yamanakako Asahigaoka.”' },
    ],
    parking: { heading: 'Parking', text: 'Free parking for 10 cars.' },
    shuttle: { heading: 'Pick-up', text: 'Pick-up from the bus stop is currently suspended.' },
  },
  sightseeing: {
    spots: [
      { name: 'Yamanakako Koryu Plaza Kirara', distance: '', text: 'A park on the shore of Lake Yamanaka, within walking distance.' },
      { name: 'Fuji Speedway', distance: 'About 20 min by car', text: 'A circuit for motorcycle and car racing.' },
      { name: 'Fuji-Q Highland', distance: 'About 30 min by car', text: 'An amusement park at the foot of Mt. Fuji.' },
      { name: 'Gotemba Premium Outlets', distance: 'About 30 min by car', text: 'For shopping.' },
      { name: 'Fuji Safari Park', distance: 'About 40 min by car', text: 'A day out for families.' },
    ],
    course: {
      heading: 'A smelt fishing day',
      lead: 'An example day on our website-only smelt fishing plan.',
      steps: [
        { time: 'Morning', title: 'Smelt fishing from a dome boat', text: 'We can introduce a boat operator (boat fees are separate).' },
        { time: 'From 15:00', title: 'Check-in', text: 'Warm up in the open-air bath.' },
        { time: '18:30', title: 'Dinner', text: 'Bring the smelt you caught and we will make tempura.' },
        { time: 'From 21:00', title: 'Counter bar', text: 'Open until 23:00.' },
      ],
    },
  },
  guide: {
    info: {
      heading: 'Information',
      items: [
        { label: 'Check-in', value: 'From 15:00' },
        { label: 'Check-out', value: 'By 10:00' },
        { label: 'Payment', value: 'Cash, credit cards (VISA, Master, AMEX) and more' },
        { label: 'Pets', value: 'Not allowed (including in your car)' },
        { label: 'Smoking', value: 'The whole building is non-smoking' },
      ],
    },
    cancel: {
      heading: 'Cancellation policy',
      items: [
        { label: 'From the same weekday 2 weeks before', value: '¥3,000 per person (¥4,000 on nights before holidays and in season)' },
        { label: 'The day before', value: '70% of the room charge' },
        { label: 'On the day', value: '100% of the room charge' },
      ],
      note: '',
    },
    faq: {
      heading: 'Frequently asked questions',
      items: [
        { q: 'How much is it for children?', a: 'Children from age 4 to sixth grade are ¥7,200 on the regular dinner-and-breakfast plan. Adult meals for children are ¥1,500 extra.' },
        { q: 'Are there rooms with a bath and toilet?', a: 'Rooms with a bath and toilet are ¥1,150 extra, and rooms with a washbasin and toilet are ¥1,000 extra.' },
        { q: 'Can I stay alone?', a: 'Single use is ¥5,000 extra.' },
        { q: 'Do you pick up from the bus stop?', a: 'Pick-up from the bus stop is currently suspended.' },
        { q: 'Are pajamas provided?', a: 'Pajamas are not provided. Please bring your own.' },
      ],
    },
  },
  reserve: {
    heading: 'Reservations & inquiries',
    lead: 'You can also book by phone. Bookings by email are confirmed when the inn replies.',
    phoneLabel: 'Phone',
    phone: '+81-555-20-2652',
    hours: 'Hours: 7:00–23:00 (Japan time) / Email: blue-ribbon@nifty.com',
    online: 'Check availability online',
    onlineNote: 'This is a sample site, so bookings made here will not reach the inn.',
  },
  news: {
    heading: 'News',
    more: 'All news',
    empty: 'No news yet.',
    back: 'Back to home',
    loadFailed: 'Could not load the news.',
  },
  footer: { credit: 'Made by Site Create (sample site for a proposal)', sitemap: 'Site map' },
  booking: {
    title: 'Reservation',
    lead: 'Choose your dates on the calendar and book directly.',
    demoNote: 'This is a sample site for a proposal. You can try booking, but it is not sent to the inn and no stay is confirmed.',
    steps: ['Dates & plan', 'Your details', 'Confirm'],
    plan: 'Plan',
    guests: 'Guests',
    guestsUnit: '{n}',
    calendarHelp: 'Choose your check-in date',
    pickCheckOut: 'Choose your check-out date',
    legend: { available: 'Available', few: 'Few left', full: 'Full', closed: 'Closed' },
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    nights: '{n} night(s)',
    maxNights: 'You can book up to {n} nights at a time.',
    notSelected: 'Not selected',
    total: 'Total (tax included)',
    breakdown: '{price} × {guests} guest(s) × {nights} night(s)',
    toGuestInfo: 'Enter your details',
    back: 'Back',
    toConfirm: 'Review',
    submit: 'Book now',
    submitting: 'Sending…',
    required: 'Required',
    form: {
      name: 'Name',
      namePlaceholder: 'e.g. Jane Smith',
      email: 'Email',
      phone: 'Phone',
      arrival: 'Estimated arrival time',
      arrivalUndecided: 'Not sure yet',
      message: 'Requests (optional)',
      messagePlaceholder: 'e.g. Two children (one elementary school, one preschool).',
    },
    confirmTitle: 'Review your booking',
    done: {
      title: 'Your booking has been received',
      number: 'Booking number',
      note: 'This is a sample site, so no confirmation email is sent and the inn is not notified.',
      backHome: 'Back to home',
    },
    unavailable: 'Some of the selected nights are full or closed. Please choose other dates.',
    errors: {
      loadFailed: 'Could not load availability. Please try again later.',
      full: 'Sorry, the selected dates have just become full. Please choose other dates.',
      invalid: 'Please check your entries.',
      generic: 'Could not send. Please try again later.',
    },
  },
}
