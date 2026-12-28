# Clicon 2.0: final report

28 December 2026. Everything is on the local `develop` branch of `clicon` and `clicon-web`. Nothing is pushed, nothing is deployed, production was not touched.

## 1. What changed

Clicon has a new design (graphite, one electric blue, own fonts and logo), a home page where a 3D console, controller and drone come apart and close again, new navigation, shop, product page, cart, checkout, account and admin pages, and a shopping assistant. The simulated payment is gone: a card order is paid only when Stripe says so. All earlier features still exist, except the ones listed in point 10.

## 2. New features

- **Shopping:** mega menu, cart drawer, save for later, list view, filter counts, availability filter, frequently bought together, recommendations, brand wall, comparison with differences, price drop and back in stock alerts.
- **Checkout:** steps for address, delivery and payment, Stripe Checkout, two delivery speeds, loyalty points, an honest page for paid, open and failed payments.
- **Account:** overview, order timeline, points history, notifications, buy again.
- **Assistant:** answers questions with products from the real catalog.
- **Admin:** brands, customer numbers, recent orders, sold out counts, a working search in the top bar.
- **3D:** a 360° view on 20 products: 13 different phones (the Galaxy Z Flip5 folds, the Nothing Phone lights up), laptop, headphones, console, controller and drone.
- **Languages:** every new page in English, Korean and Russian.

## 3. Modified files

`clicon`: 100 files. `clicon-web`: about 220 files. The full list: `git diff --stat master..develop` in each project.

## 4. Dependencies added

- `clicon`: `stripe`, `@anthropic-ai/sdk`, `@nestjs/throttler`.
- `clicon-web`: none.
- `npm audit --omit=dev` reports 0 known problems in both.

## 5. Backend changes

New modules: payment, point, alert, notification, brand, assistant. New operations for payment options, cart summary, payment confirmation, filter counts, recommendations and bought together. A signed Stripe webhook on `/payment/webhook`. Every 10 minutes the API checks open payments. Cancelled orders give back stock, coupon, points and money.

## 6. Database changes

- New collections: `alerts`, `brands`, `notifications`, `pointHistories`.
- New optional fields on members (points, password change time, Stripe customer) and orders (payment ids, paid time, delivery speed, points).
- No migration needed. I ran version 2 on a database filled by version 1: 12 pages loaded without an error and a new order went through.

## 7. Security improvements

- A blocked member, a changed role or a new password works at once. Before, an old sign in kept working for up to 30 days.
- Limits on sign in, sign up, codes, coupons, orders, tracking, uploads and the assistant.
- Emails and phone numbers of sellers and reviewers are no longer public.
- Uploads are checked by their content, not by the name the browser gives.
- Full card numbers never reach our server any more.
- Prices, points and totals come only from the server. Limit on query depth. Security headers on the website and the API.
- Tried as guest, customer and seller: 35 break-in tries (other people's orders, admin operations, forged sign in, fake webhook, negative quantity, own price, script as picture, password guessing). All were refused.
- Still open: the sign in token is kept in `localStorage`, as before. A cookie would be safer, but it changes the sign in of both projects.

## 8. Test results

| Check                                            | Result                                                                                                     |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `clicon` tests                                   | 74 of 74 pass                                                                                              |
| `clicon-web` tests                               | 25 of 25 pass                                                                                              |
| Lint, format, types                              | clean in both (2 old style warnings in `clicon-web`)                                                       |
| Production builds                                | API, batch and website succeed                                                                             |
| Order and payment script against the running API | 37 of 37 pass                                                                                              |
| 12 step journey, desktop and phone size          | passes, no console errors                                                                                  |
| 20 pages in 6 window sizes (360 to 1920 px)      | no sideways scrolling, no console errors                                                                   |
| Error states                                     | wrong password, unknown product, unknown order, no results, empty cart, API down: all show a clear message |

**Not tested:** real Stripe and real Claude keys. Both were tested against local stand-ins. Real phones and Safari were not available, only Chromium in phone size.

## 9. Performance

Lighthouse on the production build, simulated phone, on a machine without a graphics chip. Scores move by 5 to 8 points between runs.

| Page           | Before   | Now      |
| -------------- | -------- | -------- |
| Home, phone    | 52 to 54 | 72 to 80 |
| Shop, phone    | 61       | 66 to 69 |
| Product, phone | 69       | 65 to 71 |
| Home, desktop  | 70       | 68       |
| Accessibility  | 84 to 91 | 100      |
| SEO, home      | 91       | 100      |

- Time the home page blocks the phone: about 5 seconds before, 0.5 to 0.8 seconds now.
- Layout jumps: 0 on the measured phone pages. Data for the home page on a phone: 1,056 KB before, 792 KB now.
- The main picture appears after 3.5 to 4.4 seconds on the simulated slow phone. Google calls 2.5 good, so this is not at the target yet. Most of the rest is the size of the shared JavaScript (MUI, Apollo).

## 10. Remaining issues and things to decide

1. **Product photos** are 480 px crops from the first design and some have a cut corner. Real photos would improve the store more than any code.
2. **Support phone and email** are placeholders.
3. **My assumptions:** standard delivery is free from $100, otherwise $10. Express is $25. 1 point per $1, 100 points are worth $1. Please confirm or change them.
4. **PayPal, Venmo and Amazon Pay** show as not available, because no provider is connected.
5. **Removed because they were not real:** Google and Apple sign in buttons that did nothing, the invented team and company numbers, courier prices, the simulated card form.
6. **Emails** are off on the server, so alerts only appear in the notifications.
7. `docs/clicon.postman_collection.json` does not have the new operations. I left it alone because you have changes in it.
8. The assistant uses the model, effort and daily limit from your `.env` (`AI_ASSISTANT_MODEL`, `AI_ASSISTANT_EFFORT`, `ASSISTANT_DAILY_LIMIT`). Questions cost money on your Claude account.

## 11. Git commits

The work is already committed on `develop` in small steps, under your name, so there is nothing to commit. See them with `git log --oneline master..develop`.

## 12. Start it, and later deploy it

**On your Mac**

1. `npm install` in both folders.
2. Your `clicon/.env` already has a Claude key, so the assistant will be on. For card payment add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. While they are empty, checkout offers cash on delivery only. `WEB_URL` is only needed when the website is not on `http://localhost:3000`.
3. In `clicon` run `npm run seed` for the new demo data. **This wipes the database in `MONGO_DEV`**, so it must not be the live one. The seed checks this and stops when the address is wrong.
4. `npm run start:dev` in `clicon` and `npm run dev` in `clicon-web`.

**On the server, only when you approve**

A merge to `master` goes live by itself. The API and the website need each other, so release both on the same day: first add `WEB_URL=https://clicon.legendaxad.org` to `.env.prod`, then the API, then the website. The steps and the way back are in `clicon/deploy/README.md`.
