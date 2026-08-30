# BOGO — luxury handbag storefront

A full-stack e-commerce application: a **Django + DRF + PostgreSQL** backend and a
**React + Vite** storefront, built to the supplied luxury reference design and
running in **English/Urdu** and **USD/PKR**.

> `README.md` at the repository root is this account's GitHub profile README and
> has been left untouched. This file is the project documentation — rename it to
> `README.md` if this repository stops being the profile repository.

---

## What is here

```
backend/
├── manage.py
├── config/            # settings, urls, wsgi, asgi
├── core/              # site settings, currency maths, CSRF auth, errors, imagery
├── accounts/          # email-first user, addresses, auth endpoints
├── products/          # Category, Product, ProductImage, ProductVariant, ProductColor
├── content/           # hero slides, banners, marquee, journal, pages, instagram
├── cart/              # server-owned cart for guests and signed-in customers
├── orders/            # orders, order items, checkout service, order events
├── reviews/           # 1–5 star reviews with cached product aggregates
├── favorites/         # per-customer wishlist
├── payments/          # payment models + swappable provider layer
├── static/admin/css/  # blue-and-white admin theme
├── templates/admin/   # admin base_site override that loads the theme
└── tests/             # 49 tests covering money, stock, access control

frontend/
├── index.html
├── vite.config.js     # dev proxy for /api, /media, /admin, /static
├── public/fonts/      # self-hosted Jost, Inter, Noto Naskh Arabic (no CDN)
└── src/
    ├── api/           # fetch client (cookie session + CSRF)
    ├── components/    # header, hero, cards, carousel, search, reviews, WhatsApp
    ├── context/       # preferences, config, auth, cart, favourites, toasts
    ├── hooks/         # data fetching, scroll reveal, scroll lock
    ├── i18n/          # en.js / ur.js dictionaries + provider
    ├── lib/           # currency formatting, error mapping
    ├── pages/         # home, shop, product, cart, checkout, order, account, …
    └── styles/        # tokens, base, header, components, home, pages
```

---

## Running it

### 1. PostgreSQL

```bash
createdb bogo
createuser bogo --pwprompt      # or use your own credentials in .env
```

### 2. Backend

```bash
cp .env.example .env            # then edit it
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_storefront          # demo catalogue, content and imagery
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

`seed_storefront` accepts `--reset` (wipe demo data first) and `--skip-images`
(records only, much faster).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173
```

The Vite dev server proxies `/api`, `/media`, `/admin` and `/static` to Django, so
the SPA and the API share an origin and the session cookie plus CSRF token behave
exactly as they will in production behind one reverse proxy.

### 4. Tests

```bash
cd backend && python manage.py test tests
```

---

## Admin theme

The admin wears a blue-and-white skin (`backend/static/admin/css/bogo-admin.css`,
loaded by `backend/templates/admin/base_site.html`). It overrides Django's own CSS
variables rather than replacing its stylesheets, so upgrades keep working: change
`--bogo-navy`, `--bogo-blue` and `--bogo-blue-soft` at the top of the file to
re-brand it. Light and dark themes are both defined, and the theme toggle in the
header still works.

Run `python manage.py collectstatic` before deploying so WhiteNoise serves it.

---

## Product imagery

The seeded photography is **generated placeholder imagery** (`core/imagery.py`), not
photographs — it gives the storefront a coherent look before real product shots
exist. Replace it in Django Admin → Products → *Images*; nothing in the code needs
to change. The same applies to hero slides, banners and the Instagram strip under
Content.

---

## The rules the server enforces

The frontend chooses *what* to buy. The server decides *what it costs*.

- Prices, subtotals, shipping and totals are recalculated from the database on
  every cart read and again at checkout. A price, total or discount in the request
  body is ignored — there are no such fields in `CheckoutSerializer`.
- Checkout runs in one transaction with `select_for_update()` on every product and
  variant, then decrements stock with a guarded `filter(stock__gte=n).update(...)`
  so a race can never drive stock negative.
- Every order re-validates: product exists, product and category are active,
  variant belongs to the product, quantity is available, price is current.
- Database constraints back this up: non-negative prices and totals, sale price
  below list price, ratings between 1 and 5, quantity ≥ 1, one review per customer
  per product, one favourite per customer per product.
- An order is readable only by its owner, by the browser session that placed it, or
  with the one-time guest token issued at checkout. Anything else gets the same
  404 a non-existent order gets, so order numbers cannot be probed.
- Session authentication with CSRF enforced on **every** unsafe request, including
  anonymous ones (guests own carts). Passwords are hashed by Django and never
  appear in an API response.
- Auth, checkout, review and search endpoints are rate limited.

---

## Currency

USD is the base currency: every price in the database is USD. PKR is derived from
`SiteSettings.usd_to_pkr_rate`, editable in Django Admin without a frontend deploy.

The API returns each price as `{amount, currency, amount_usd}`, so the SPA can
re-render prices instantly when the shopper switches currency — while the server
still computes the charged amount independently at checkout. Each order stores the
currency **and the rate used that day**, so a later rate change never rewrites
historical order totals.

## Language

`en` and `ur` dictionaries live in `frontend/src/i18n/`. Selecting Urdu sets
`dir="rtl"` on the document; the CSS uses logical properties throughout, and the
hero photograph mirrors so its shadowed side stays behind the copy. Product data
carries `*_ur` fields (name, subtitle, description, materials, colour, variant,
category), resolved by a `tr(record, field)` helper that falls back to English when
a translation is missing — products are never duplicated per language.

Language and currency are stored separately in `localStorage` and are fully
independent: all four combinations work.

---

## WhatsApp ordering

`SiteSettings.whatsapp_order_url` (seeded from `WHATSAPP_ORDER_URL`) holds the
owner's link. **It ships empty and no number is invented anywhere in the code.**
While it is empty the API reports `whatsapp.enabled: false` and the button is not
rendered on any page.

Once the owner pastes their `https://wa.me/<number>` link into Django Admin →
Site settings and ticks *WhatsApp ordering enabled*:

- Product page and cart show a subtle outline "Order via WhatsApp" button that
  opens WhatsApp with the items, options, colours, quantities and totals
  pre-filled, in the shopper's current language and currency.
- Checkout's WhatsApp button creates a real Django order first, marked
  `source = whatsapp` and left `status = pending` / `payment_status = pending`
  until the owner confirms it, then opens WhatsApp with the order number attached.

No green panels, no floating button, no separate page — the reference design is
unchanged.

---

## Payments

`payments/providers/` holds a small provider layer:

| Provider | Key | Behaviour |
|---|---|---|
| Cash on delivery | `cash_on_delivery` | Settles offline, order stays payment-pending |
| Bank transfer | `bank_transfer` | Settles offline, owner confirms in admin |
| Sandbox | `sandbox` | **Development only.** Records a payment flagged `is_sandbox` |

Adding Stripe, PayFast or JazzCash means one subclass of `PaymentProvider` plus a
registry entry — the checkout flow and the frontend do not change. The sandbox
provider is only selectable when `PAYMENT_ALLOW_SANDBOX=True`, and it never claims a
real transaction: the flag is stored on the payment, returned by the API and shown
on the confirmation screen and in the admin.

Payment statuses: pending, paid, failed, refunded, cancelled.

---

## Animation

Hero: slow cross-fade between slides, a 14-second Ken Burns drift on the active
photograph, and a staggered entrance (image → heading → paragraph → CTA →
pagination) with a thin progress line under the active slide marker. Cards, arrows,
dropdowns and links use short transform/opacity transitions.

Everything animates with `transform` and `opacity` only, so nothing reflows, and a
global `prefers-reduced-motion` block disables non-essential motion — including the
hero's autoplay.

---

## Production notes

- Set `DJANGO_DEBUG=False`; secure cookies, HSTS and SSL redirect switch on
  automatically. Set a real `DJANGO_SECRET_KEY` and `DJANGO_ALLOWED_HOSTS`.
- `npm run build` emits `frontend/dist`. Serve it and Django from one origin
  (Nginx: `/api`, `/admin`, `/media`, `/static` → gunicorn, everything else → the
  SPA with an `index.html` fallback).
- `python manage.py collectstatic` for admin assets — WhiteNoise serves them.
- Set `PAYMENT_ALLOW_SANDBOX=False`.
- Point `MEDIA_ROOT`/`MEDIA_URL` at your storage or CDN for product images.
