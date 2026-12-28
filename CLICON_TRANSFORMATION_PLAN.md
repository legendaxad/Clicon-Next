# Clicon 2.0: transformation plan

**CLICON. BEYOND SHOPPING.**
Audit date: 28 December 2026. Work happens on the local `develop` branch of both projects. Nothing is pushed or deployed until the owner approves.

## 1. Existing architecture

Two separate Git projects.

| | `clicon` (backend) | `clicon-web` (frontend) |
| --- | --- | --- |
| Framework | NestJS 11 monorepo: `clicon-api` (3007), `clicon-batch` (3008) | Next.js 16, Pages Router, React 18, TypeScript |
| API | GraphQL (Apollo 5, code first), `graphql-ws` subscriptions | Apollo Client 3, reactive vars in `apollo/store.ts` |
| Data | MongoDB through Mongoose 9, 15 collections | `localStorage` for cart, compare, coupon, currency, theme |
| Styles | - | MUI 5 and SCSS (`scss/pc`, `scss/mobile`), CSS variables for dark mode |
| Motion | - | CSS, View Transitions, three.js models drawn in code |
| Languages | - | English, Korean, Russian (next-i18next) |

- **Models:** Member, Product, Category, Order, Coupon, Review, Like, View, Follow, BoardArticle, Comment, Inquiry, Newsletter, Code.
- **Sign in:** JWT (30 days) with `AuthGuard`, `WithoutGuard`, `RolesGuard`. Roles: USER, SELLER, ADMIN. Sellers wait for admin approval. Passwords use bcrypt, email codes are hashed.
- **Products:** variants (color, size, memory, storage) with their own stock and price difference, specs, tags, labels, deal end date. Brand is text on the product.
- **Orders:** one order per seller, joined by `orderGroupCode`. Prices, stock and coupons are recalculated on the server. Stock is taken atomically.
- **Images:** GraphQL upload into `clicon/uploads`, shown through `next/image`.
- **Two layouts:** `useDeviceDetect` picks `#pc-wrap` or `#mobile-wrap` (1199px and below).
- **Release:** a merge into `master` builds images and deploys by itself. That is why this work stays off `master`.

## 2. Existing features (all kept)

Home, shop with filters, product page with 360° view, quick view, wishlist, compare, cart, checkout, order tracking, coupons, verified reviews with seller replies, follow stores, store pages, blog with comments, help center, FAQ, newsletter, member dashboard, seller panel, admin panel, live stock and order events, currency switch, dark mode, three languages.

## 3. Problems found

### Trust and correctness
1. **Payment is simulated.** Card, PayPal, Venmo and Amazon Pay orders are saved as `PAID` with no provider involved.
2. **The success page always says "Your order is successfully placed"**, even for an order number that does not exist.
3. Saved cards keep only the last 4 digits, so they can never be charged, and a full card number is sent to our own server.
4. Made-up claims: "Over 1 Million Electronics Products", "600+ employees", "Free shipping" next to three invented courier prices, "24 hours return" next to "30 days" in the FAQ, payment logos that are not connected.
5. Home banners contain fixed prices and products (Homepod Mini, Mi 11 Ultra) that are not in the catalog.
6. The brand filter is a fixed list with brands that have no products, and it misses brands that do.
7. The product picture files are 480px crops, and seven have a corner cut out. Code can not fix this; real photos are needed.

### Security
8. Anyone can read the **email and phone of sellers and reviewers** through `memberData` and `getMember`.
9. A blocked member or seller keeps full access until the token expires (30 days), because the guards never look at the database.
10. No rate limit on sign in, sign up, codes, coupons or order tracking.
11. Uploads trust the file type the browser claims, not the file content. Every signed in buyer can upload to every folder.
12. No limit on GraphQL query depth.
13. Sign in tells a visitor whether an email has an account.
14. Cancelled orders do not give the coupon use back.

### Design and experience
15. The look is the "Clicon" template: orange and blue, square boxes, "Design by Templatecookie" in the footer, spelling mistakes ("Fasted", "Categorys", "Shoping", "Warable").
16. The home page has 12 stacked blocks with the same weight and no clear focus.
17. Mega menu, cart drawer, save for later, list view, availability filter, frequently bought together, recommendations, alerts and loyalty points are missing.

## 4. Design system

**Idea:** the product is the light source. Dark graphite stages for a few cinematic moments, quiet white surfaces for choosing and paying. One accent color, used only for actions and state.

| Token | Light | Dark |
| --- | --- | --- |
| Obsidian (stage, footer) | `#0a0c10` | `#0a0c10` |
| Graphite (header, dark buttons) | `#14171c` | `#14171c` |
| Electric blue (action) | `#1f5bff` | `#5b86ff` |
| Cyan (light, focus, live state) | `#38d5f5` | `#38d5f5` |
| Silver (lines, metal) | `#c9ced6` | `#3a4049` |
| Page, surface | `#ffffff`, `#f5f6f8` | `#0d0f13`, `#14171c` |

- **Type:** Archivo (expanded width) for headlines, Geist for text and numbers. Both are self hosted, Geist covers Cyrillic, Korean uses the system font.
- **Spacing:** 4px steps, sections 96px on desktop and 56px on phones.
- **Corners:** 8px controls, 14px cards, 24px stages, pill for chips.
- **Shadows:** two levels only, hover and overlay. No glow borders, no glass cards.
- **Motion:** 160ms for feedback, 280ms for panels, 640ms for reveals, one easing curve. Everything has a reduced motion version.
- **Icons:** Material Symbols rounded, one weight.
- **Breakpoints:** 600, 900, 1200, 1440.

**The one memorable moment:** in the hero the product takes itself apart and the next one assembles from its own pieces. It is built on the three.js models we already have and draws only while visible.

## 5. New features

| Feature | How |
| --- | --- |
| Verified payments | `payment` module. Card goes to Stripe Checkout, the order is `PAID` only after Stripe confirms it to the server (signed webhook or a server check). Without a Stripe key only cash on delivery is offered. |
| Shipping choice | Standard and Express, priced on the server |
| Real filters | `getProductFacets`: brands, categories, price limits and counts from the catalog |
| Frequently bought together | From real orders |
| Recommendations | From the member's own views, wishlist and orders |
| Price drop and restock alerts | `alert` and `notification` modules, in-app, plus email when mail is configured |
| Loyalty points | Earned when an order is delivered, spent at checkout, returned on cancel |
| Brand management | Admin can rename, feature and hide brands |
| AI assistant | `assistant` module, Claude with catalog tools. Without an API key the page says so and offers a guided finder with normal filters |
| Cart drawer, save for later, list view, mega menu | Frontend |

## 6. Phases

1. Audit and this plan
2. Backend: payment, security, new modules, tests
3. Design tokens, fonts, logo, header, mega menu, footer, mobile navigation
4. Home page
5. Product card, listing, filters
6. Product page
7. Cart drawer, cart, checkout, confirmation
8. AI assistant
9. Account pages, alerts, points
10. Admin and seller panels
11. Motion, performance, responsive pass
12. Tests, builds, shopping journey, final report

Each phase is its own commit that builds.

## 7. Technical risks

| Risk | Answer |
| --- | --- |
| Paying by card stops working until Stripe keys exist | On purpose: a fake payment is worse. Cash on delivery keeps the shop usable |
| Old orders have no new fields | Every new field has a default, no migration needed |
| Checking the member on each request costs a database read | One indexed lookup with a short cache |
| 3D on weak phones | Loads after the page, skipped for reduced motion, data saver and no WebGL |
| Restyling 10,000 lines of SCSS | Change the tokens first, then page by page, existing class names stay |
| Three languages | Every new sentence is added to all three files, a test checks it |
| Automatic deploy from `master` | Work stays on local `develop` |

## 8. Testing

- Unit tests (Jest) for money, stock, payment, points, alerts, guards, uploads and frontend helpers
- API journey test against a real MongoDB with the seed data
- Browser journey (Playwright): the 12 steps of the brief, on desktop and phone
- Type check, lint, format check and production build in both projects
- Lighthouse before and after on home, shop and product page
