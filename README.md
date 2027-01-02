# clicon-web

Next.js frontend of **Clicon**, a multi-seller electronics marketplace built from the Clicon Figma design.
The backend lives in the separate `clicon` project (NestJS + GraphQL + MongoDB).

## Stack

- Next.js 16 (Pages Router), React 18, TypeScript
- Apollo Client with `apollo-upload-client`, reactive vars in `apollo/store.ts`
- MUI 5 + SCSS (`scss/pc`, `scss/mobile`), next-i18next, sweetalert2, swiper

## Run locally

```bash
cp .env.example .env.local   # points to clicon-api on http://localhost:3007
npm install
npm run dev                  # http://localhost:3000
```

## Checks and workflow

```bash
npm run lint && npm run format:check && npm run typecheck && npm test
```

Work on a branch and open a pull request: GitHub Actions runs the same checks and the build, and `master` only takes
changes that pass. Every merge builds an image named after its commit. The store is live at
[clicon.legendaxad.org](https://clicon.legendaxad.org), and the server setup is in
[Clicon-Nest](https://github.com/legendaxad/Clicon-Nest/blob/master/deploy/README.md).

## Structure

| Folder                     | Contents                                                             |
| -------------------------- | -------------------------------------------------------------------- |
| `apollo/`                  | Apollo client, reactive vars, `user/` and `admin/` GraphQL documents |
| `libs/auth`                | login, signup, token storage, `userVar`                              |
| `libs/components`          | `Top`, `Footer`, layouts, `admin/`, `seller/`, `panel/`, `common/`   |
| `libs/enums`, `libs/types` | mirrors of the clicon-api enums and DTOs                             |
| `pages/`                   | store pages, `/_admin` super admin panel, `/_seller` seller panel    |
| `scss/`                    | `MaterialTheme/`, `pc/`, `mobile/`, `variables.scss` (design tokens) |

## Desktop and mobile

`useDeviceDetect` picks the tree: phones, and any window narrower than 1200px (`MOBILE_MAX_WIDTH`), get `#mobile-wrap`, wider screens get `#pc-wrap`. It follows window resizes.
Store page styles in `scss/pc` cover both trees, and `scss/mobile` (loaded after them) changes the layout for phones:
a header with a menu drawer and search, a bottom tab bar, a filter drawer on `/shop` and stacked tables on cart, wishlist and my account.
The desktop container is 1320px like the Figma and shrinks on 1200px to 1367px laptops (`scss/pc/laptop.scss`).
On tablets the mobile tree shows 3 or 4 product columns (`scss/mobile/tablet.scss`).
The admin and seller panels have a light and a dark theme (toggle in the panel header). Under 1200px their menu shrinks to icons, grids use fewer columns and wide tables scroll inside their card.

## Home page and header

- One bar: logo, "Shop" (opens `MegaMenu` with every category, track order, compare, stories, support and the assistant), New, Deals, search and the icons. The assistant is the round "AI" button in the corner (`AskButton`), which stays while the page scrolls; on phones it is in the bottom bar. Language, currency and light or dark are behind the globe (`PreferencesMenu`). Compare shows up only while something is being compared.
- `pages/index.tsx`: a first screen of three tiles (`Hero`, `SideTiles` with the biggest discount and the newest product), `Perks`, `BestDeals` with a countdown, six categories, a shelf of eight products with tabs, two banners, a second shelf for the desk, three reviews, three stories. `useDeals` feeds both the tile and the deals, so no product shows twice there. Every product, price and discount comes from the API.
- `GamingShowcase`, `AskSection` and `BrandWall` are not on the page now. They still work, so a line in `pages/index.tsx` brings one back.

## 3D and motion

- Home page: a console, a controller and a drone drawn in code (`libs/three/models.ts`) that come apart into their pieces and close again (`assembly.ts`, `heroScene.ts`). There are no model files. The picture shows first, and stays when the visitor asked for less motion or data, or the browser has no WebGL. On phones the 3D starts with the first touch, scroll or the "Take it apart" button.
- `libs/three/stage.ts` stops drawing when the scene is out of view and lowers the sharpness on slow devices.
- 360° view: a button on the product page and in quick view for the 20 products in `productModels` (`libs/content.ts`, by SKU). The 13 phones are in `libs/three/phones.ts` (real sizes in millimeters, no logos), the laptop and headphones in `devices.ts`, the rest in `models.ts`, shared pieces in `parts.ts`. To add a phone, copy one of the functions, change its sizes, colors and cameras, and add its SKU.
- three.js loads after the home page is done, or when a buyer opens a 360° view, never on other pages.
- Section titles use `AnimatedTitle` (word by word, banner titles letter by letter).
- `libs/motion.ts` has the card tilt, fly to cart and `openProduct`, which makes the card photo grow into the product page. Browsers without View Transitions just open the page.

## Speed

- `Reveal` draws the lower parts of the home page only when they come near. Give it `hold`, about the height of the section, so nothing jumps.
- `libs/prefetch.ts` fetches the texts of each page once, although many links point to it.
- `AppImage` with `priority` is for the one big picture at the top of a page. Everything else loads lazily.
- `_document.tsx` picks the phone or desktop tree before the first paint, so the page does not change its layout after loading.
- Security headers are in `next.config.js`.

## Payments, points and assistant

- The checkout asks clicon-api which payment methods exist (`getPaymentOptions`). Card payment goes to Stripe's own page and comes back to `/checkout/success`, which asks the API for the real state of the payment.
- Prices, discounts, shipping and points always come from `getCartSummary`, never from the browser.
- The assistant drawer asks `getAssistantStatus` first and says so when the API has no key for it.

## Live chat

- The round button above "AI" (`ChatButton`) opens the public chat room (`ChatWindow`). Guests read, members write, the admin gets a button to remove a message.
- `libs/hooks/useChat.ts` is the WebSocket: the browser's own `WebSocket` to `REACT_APP_API_WS` + `/chat`, no extra package. It opens with the first look into the chat, stays open to count new messages, and connects again by itself after a lost connection or a sign in.
- On phones the button is hidden on the cart and checkout pages, so it does not sit on the pay button.

## Dark mode and store UI

- The store has its own light and dark mode (sun and moon button in the top bar, kept in `localStorage` as `storeTheme`). The panels keep their own switch.
- Grays in `scss/variables.scss` are CSS variables (`$gray-900: var(--gray-900)`), their light and dark values live in `scss/app.scss`. Use `$fixed-*` for color math and for spots that must look the same in both modes (footer, text on orange or blue, pastel banners). The few dark-only fixes are in `scss/dark.scss`.
- Store pictures go through `AppImage` (next/image): resized webp files, lazy loading and a fixed shape. Allowed image hosts come from `REACT_APP_API_URL` in `next.config.js`.
- Search box: recent searches (`localStorage` `recentSearches`), popular searches, trending products, and suggestions with photo and price while typing.
- Product page on phones: a bar with the price and Add to Cart stays above the bottom tabs once the buy buttons scroll away.
- `/shop` shows each chosen filter as a chip, a tap removes it, Clear all removes every filter.
- The newsletter popup waits for 20 seconds and 60% of the home page (or the mouse leaving the window), then stays away two weeks. "Just bought" toasts come at most once a minute, three times a visit, never on phones or while paying.

## Languages

- English, Korean and Russian, same set as nestar-client (`en`, `kr`, `ru` in `next-i18next.config.js`)
- Switch in the top bar or the mobile menu; the choice is kept in `localStorage` and opens the store in that language next time
- Phrases live in `public/locales/<lang>/common.json`, the key is the English text (`t('Add to Cart')`), so a missing phrase shows in English
- clicon-api error messages, sweetalert texts, dates (moment) and MUI table controls follow the language too
- Product titles, reviews, blog posts and store descriptions are shown as they were written; the seeded category names are translated

## Roles

| Role                | Home after sign in                                                |
| ------------------- | ----------------------------------------------------------------- |
| USER (buyer)        | `/`                                                               |
| SELLER              | `/_seller` (stays PENDING until a super admin approves the store) |
| ADMIN (super admin) | `/_admin`                                                         |

Demo logins come from `npm run seed` in the clicon project (see its README). The seeded product photos are from Amazon Berkeley Objects (CC BY 4.0), the about page carries the credit.

## Live features

- graphql-ws subscriptions: live activity toasts, stock changes on product pages, order status on the tracking page, new orders in the seller panel, follower counts
- Currency switch (USD, EUR, KRW, UZS) with prices stored in USD
- Recently viewed products, search suggestions, compare (up to 4 products)
- Follow stores: public store page `/store?id=`, Follow button next to "Sold by" with a live follower count, My Account "Following" page, seller `/_seller/followers` with a growth chart
