# Architecture

## Where things are

| Path | Holds |
|------|-------|
| `src/app/[lang]` | Pages, one folder per route, in `en` and `ne`. All prerendered. |
| `src/components` | Shared UI. `ui.tsx` is server-only display; files marked `"use client"` hold interaction. |
| `src/three` | The 3D scenes, in plain three.js. `models.ts` builds every object in code. Loaded only in the browser, after the page. |
| `src/lib/data.ts` | All sample content and its types: rituals, samagri, priests, astrologers, festivals. |
| `src/lib/rekhi.ts` | The floor diagram, used by the 3D floor, priest seals and ritual emblems. |
| `src/lib/rashifal.ts` | Rashifal rules; the wording is in `rashifal-texts.ts`. Reads planet positions from FreeHoroscopeAPI, which needs its credit link on the page. |
| `src/lib/client.ts` | `useI18n` and `useStored` (state kept on the device). |

## Journeys

1. **Book:** ritual → priests who perform it → profile → request → My bookings.
2. **Prepare:** ritual → samagri checklist → tick, add or remove items.
3. **From abroad:** live puja → find a shared hour → priests who offer online.
4. **Astrology:** astrologer → service → birth details → request.
5. **Join as a priest:** application → document check → interview → open calendar.

## Design system

Tokens are in `globals.css`: saffron, maroon, cream, gold and ink from the brief, plus `night` (dark maroon), `sand` and `line`.
Type is Eczar for English headings, Martel for Nepali headings (Eczar breaks some conjuncts), Mukta for text.
White on saffron fails contrast, so saffron buttons carry dark text.

## Rules to keep

- Interface copy is written as `t("English", "नेपाली")` where it is used.
- Never use the `ne-NP` locale for formatting. Many browsers lack it and hydration breaks. Use `number`, `digits`, `longDate`.
- Festival dates are never typed in. `patro.ts` works them out from each `on` rule and the tithi in `panchanga.ts`, and the tests hold them to the gazetted list. `lib/patro.ts` says what to do when a new year's official patro is out.
- A samagri list always names the practice it follows.
- Birth details are never stored on the device.

## Phase 2 (proposed)

NestJS, PostgreSQL and Prisma, with JWT in an httpOnly cookie and roles `CUSTOMER`, `PRIEST`, `ADMIN`.
Astrologers are `PRIEST` accounts with an astrology profile, unless they need separate permissions.
Modules: auth, users, priests, rituals, samagri, bookings, astrology, reviews, payments, notifications, calendar.

- `data.ts` types become the API contract; pages swap imports for fetches.
- Samagri lists are rows keyed by ritual + tradition + region, with an optional priest override.
- Booking status: `REQUESTED → CONFIRMED → PAID → COMPLETED → REVIEWED`, or `DECLINED` / `CANCELLED`. Only the server changes it.
- Money is stored as integer minor units plus currency. The rate used is saved on the booking.
- Times are stored in UTC and shown in Nepal time and the viewer's own.
- Verification documents go to private storage, with short-lived links for admins only and an access log.
- Video sits behind one interface (`createMeeting`, `cancelMeeting`) so Zoom, Meet or in-app video can be swapped.

## Phase 3

Payments, video, muhurat, push reminders, samagri packages.
