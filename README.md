# RentaZi

**Book ski & snowboard gear before you reach the slope, and give rental shops a calm, clear view of their fleet.**

RentaZi is a two-sided platform:

- **Skiers** find rental shops near a resort, browse their equipment, save their body measurements once (height, weight, shoe size, level, stance) and send a reservation request in a few taps.
- **Rental shops** receive those requests with everything they need to prepare the right gear, accept or decline them, and see at a glance which pair of skis or which board is with which customer.

This repository is a **front-end pitch demo**. It runs entirely in the browser on a mock API with seeded data, so it can be shown to shops with no backend. The UI is in **Romanian by default**, with an English switch.

---

## Partner shops

The demo lists 10 real rental shops in the Prahova Valley and Poiana Brașov. Names, addresses and Google Maps links are real; **map pin positions are approximate** (placed by hand from the address), and **catalogue, sizes, prices, stock and reservations are sample data**. Seed data lives in `src/mocks/shops.ts`. The default shop account is **Interski Poiana Brașov** (`interski-poiana`).

| Shop | Resort | Google Maps |
| --- | --- | --- |
| Centru de închirieri echipamente sportive | Azuga | [link](https://maps.app.goo.gl/7TmAf3fNuAibRbAD6) |
| SNOWLINE (school) | Azuga | [link](https://maps.app.goo.gl/eUWPKXDVPPEZDTQ38) |
| OBI Arena Montană | Azuga | [link](https://maps.app.goo.gl/qNzeW5EBKYv6kPK17) |
| Eskimo's Ski Rental | Sinaia | [link](https://maps.app.goo.gl/TRZHdhoLP1nXMEtd6) |
| Rent and Go Sinaia | Sinaia | [link](https://maps.app.goo.gl/nKs8yV3KoixNdd818) |
| Carp – Închirieri Ski Snowboard | Sinaia | [link](https://maps.app.goo.gl/evDfx8JMoSfBEBxD6) |
| Centrul Lucian | Predeal | [link](https://maps.app.goo.gl/m7xXBp2nsuW9byERA) |
| Interski Poiana Brașov (school) | Poiana Brașov | [link](https://maps.app.goo.gl/iCjrVk2VK4NRFWWdA) |
| Centru de Închirieri Ski KA-MA | Poiana Brașov | [link](https://maps.app.goo.gl/FcKH9dpPnFzTroxo6) |
| Let's Ski Rental & School (school) | Poiana Brașov | [link](https://maps.app.goo.gl/XMbL12YmayXvSLfYA) |

---

## Demo walkthrough

1. **Welcome**: pick **Intră ca schior** (*Continue as Skier*). Use **RO / EN** in the nav bar to switch language at any time.
2. **Explore**: search by resort or town, filter by equipment type, level and price, and see shops on the map.
3. **Shop**: open a shop, pick skis or a board (plus boots, helmet, poles), choose sizes and dates.
4. **Request**: review your profile measurements and send the request. It appears under **Rezervări** (*Reservations*) as *În așteptare* (*Pending*).
5. **Switch role**: open the avatar menu, then **Treci la contul de centru** (*Switch to rental shop view*).
6. **Requests**: the new request is at the top with the skier's measurements. **Acceptă** (*Accept*) it.
7. **Switch back** to the skier: the reservation is now *Acceptată* (*Accepted*).
8. **Inventory** (shop): every unit with its status, an *Închiriate acum* (*Out right now*) list (who has what, and when it is due back), filters by type and status, and search by code, model or customer. Tap a unit to see who has it.

Data persists in `localStorage`. Use **Resetează datele demo** (*Reset demo data*) in the avatar menu to restore the seed data.

---

## Tech stack

| Area | Choice |
| --- | --- |
| Build | Vite, TypeScript |
| UI | React 19, Tailwind CSS v4, framer-motion, lucide-react |
| Routing | react-router (`HashRouter`, so it works on any static host) |
| State | zustand (session + mock database, persisted) |
| Maps | Google Maps via `@vis.gl/react-google-maps`, with a built-in stylised fallback map |
| Tooling | oxlint, Prettier |

---

## Getting started

Requires **Node 20+**.

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Google Maps (optional)

Add a key to `.env.local`:

```bash
VITE_GOOGLE_MAPS_API_KEY=your-key   # Maps JavaScript API must be enabled
VITE_GOOGLE_MAPS_MAP_ID=            # optional, for cloud-based map styling
```

Without a key, the app shows a built-in stylised map, so the demo always works offline.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint |
| `npm run format` | Prettier on `src/` |

---

## Project structure

```
src/
├── api/              Mock services: async functions shaped like the future REST API
├── components/
│   ├── ui/           Design system: GlassCard, Button, Field, Segmented, Badge/Chip, Sheet, Stat…
│   └── layout/       NavBar, Background, Logo
├── features/<name>/  Feature components (search, map, shops, profile, reservations, business)
├── pages/            One component per route
├── mocks/            Seed data: shops, equipment, reservations
├── i18n/             useT() translations, theme hooks (system / light / dark)
├── store/            zustand stores: session (role, profile, theme, language), db (mock DB), toasts
├── lib/              Helpers: formatting, labels, inventory builder, useApi hook
└── types.ts          Domain types shared by UI and API
```

---

## Design system

The look follows Apple's "liquid glass" style: frosted, translucent surfaces over a soft gradient background, large corner radii, generous whitespace and restrained spring motion.

- **Surfaces**: Tailwind utilities `glass` (frosted panel), `glass-strong` (sheets and menus) and `sheen` (specular top highlight), defined in `src/index.css`.
- **Semantic tokens**: `text-ink`, `text-muted`, `border-line`, `bg-field`, `bg-canvas`. They switch automatically in dark mode.
- **Theme**: follows the operating system by default (`prefers-color-scheme`, updated live). The moon/sun button in the nav bar pins light or dark; the **Temă după sistem** (*Match system theme*) item in the avatar menu goes back to the system setting. Implemented as a `.dark` class on `<html>` (see `useResolvedTheme` / `useDocumentSync` in `src/i18n/index.ts`); the preference (`'system' | 'light' | 'dark'`) is saved with the session.

---

## Language (i18n)

Romanian is the main language, English the alternative; the **RO / EN** switch in the nav bar changes it and the choice is persisted. There are no translation files: both versions are written inline where the text is used.

```tsx
const t = useT()                       // from '@/i18n'
t('Trimite cererea', 'Send request')   // Romanian first, English second
t.loc(shop.description)                // bilingual data: { ro, en } (labels, shop texts)
new Intl.DateTimeFormat(t.locale, …)   // 'ro-RO' or 'en-GB' for dates and numbers
```

Outside React components (helpers, toasts) use `currentT()`. Romanian counts need the right noun form ("1 cerere", "3 cereri", "20 de cereri"); `roCount()` in `src/features/business/RequestMeta.ts` handles that.

Palette, taken from the logo:

| Token | Hex | Use |
| --- | --- | --- |
| `navy` | `#14233F` | Text, dark surfaces |
| `teal` | `#12A89D` | Primary actions, *available* |
| `sky` | `#2BA9E1` | Secondary, *rented out* |
| `sunset` | `#F7831F` | Call-to-action, *pending / reserved* |
| `mist` | `#F5F7FA` | Light background |
| `cloud` | `#E6EAF0` | Dividers, fills |
| `slate` | `#8A94A6` | Muted, *in service* |

---

## Mock API

Everything in `src/api/` is async and has the shape the real endpoints will have:

| Method | Endpoint | Function | Returns |
| --- | --- | --- | --- |
| GET | `/shops?query=&types=&level=&maxPrice=` | `listShops` | `ShopSummary[]` |
| GET | `/shops/:id` | `getShop` | `Shop` (with `equipment[]`) |
| POST | `/reservations` | `createReservation` | `Reservation` (status `pending`) |
| GET | `/me/reservations` | `listMyReservations` | `Reservation[]` |
| GET | `/business/reservations` | `listShopReservations` | `Reservation[]` |
| PATCH | `/reservations/:id` | `updateReservationStatus` | `{ status }`: `accepted`, `rejected`, `picked_up` or `returned` |
| GET | `/business/inventory` | `listInventory` | `InventoryUnit[]` (`code`, `size`, `status`, `customerName`, `until`) |

Types live in `src/types.ts`. Pages read data with `useApi(() => fn(...), [deps])`.

---

## Plugging in Django REST Framework

The UI depends only on the functions in `src/api/`, so swapping in a real backend touches only that folder.

**1. Models**

```
Shop            name, resort, town, address, lat, lng, maps_url, school, description_ro, description_en, owner → User
EquipmentModel  shop → Shop, type, brand, model, level, sizes, price_per_day
EquipmentUnit   model → EquipmentModel, code, size, status (available|reserved|rented|maintenance)
Reservation     shop → Shop, customer → User, start_date, end_date, pickup_time, note, status, created_at
ReservationItem reservation → Reservation, equipment_model → EquipmentModel, size, unit → EquipmentUnit (nullable), price_per_day
UserProfile     user (1:1), phone, age, height_cm, weight_kg, shoe_size_eu, skill_level, stance, preferred
```

**2. API**: DRF `ModelViewSet`s plus a router: `ShopViewSet` (read-only, filtered with `django-filter`), `ReservationViewSet` (create for skiers, `partial_update` of status for shops), and `/me/` and `/business/` actions scoped to `request.user`. Assign `EquipmentUnit`s to `ReservationItem`s when a request is accepted.

**3. Auth and roles**: use Django groups `skier` and `shop_staff`, with custom permission classes that check group membership and shop ownership. Use session auth, or JWT through `djangorestframework-simplejwt`.

**4. Front end**:
- Add `VITE_API_BASE_URL` to `.env.local`.
- Replace each mock function body with `fetch(`${import.meta.env.VITE_API_BASE_URL}/shops/…`)`. Keep the signatures and the types in `src/types.ts`.
- Replace `useApi` with **TanStack Query** (`useQuery` / `useMutation` + `invalidateQueries`) for caching and refetching.

**5. CORS**: install `django-cors-headers` and allow the Vite dev origin (`http://localhost:5173`) and the production domain. With cookie auth, also set `CORS_ALLOW_CREDENTIALS` and `CSRF_TRUSTED_ORIGINS`.
