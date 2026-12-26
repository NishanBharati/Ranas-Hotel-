# RANAS STAY — Multi-Property Boutique Hospitality Website (Demo)

**Tagline:** Stay Different. Feel at Home.

A polished, bilingual (English / नेपाली), client-ready hospitality website built for **RANAS STAY** featuring:
- **RANAS STAY – PATAN** (formerly *Ranas BnB*, Mangalbazar, Patan Durbar Square area, Lalitpur)
- **NAGARJUN STAY – KATHMANDU** (three separate fully furnished 2BHK serviced apartments, Nagarjun Municipality Ward No. 5, Kathmandu)

---

## 1. Running the Project Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## 2. Accessing the Demo Admin Dashboard

Navigate to **`/admin`** (or click **Demo Admin** in the footer or mobile menu).

Inside Demo Admin, you can:
- Add, publish/unpublish, edit, or remove **Properties** (new published properties automatically appear across the header dropdown, properties page, booking selector, and homepage showcase).
- Add/edit **Rooms & Apartments**, guest capacities, and illustrative **Pricing**.
- Manage **Media Gallery** items (replace concept photography URLs with real client photographs, edit alt text, add videos).
- Review, search, filter, and update status for **Booking Enquiries** saved locally in the browser.
- Add or approve **Guest Reviews** and **Travel Guide Articles**.
- Configure **Social Media**, **WhatsApp**, **OTA links** (Airbnb, Booking.com, Agoda), **SEO metadata**, **GA4 Measurement ID**, and **Search Console Verification**.
- Reset everything back to defaults with **Reset Demo Data**.

> **Note:** Demo Admin stores data in browser `localStorage` only and has **no authentication**. Do not enter real customer personal information in demo mode.

---

## 3. Replacing Concept Photography & Sample Data

All generated concept images are registered inside `src/data/assets.ts` and editable via **Demo Admin → Media Gallery**.

Information intentionally left unconfigured / clearly marked as demo data until verified by the client:
- Official logo (using typography-based `RANAS STAY` wordmark)
- Real property and room photographs
- Confirmed Patan room categories, capacities, and nightly rates
- Exact verified Google Maps entrance coordinates / embed URLs
- Official Airbnb, Booking.com, and Agoda listing URLs
- Official phone number, WhatsApp number, email address, and social media URLs
- Verified guest reviews (sample review slots are explicitly labeled)
- Official check-in/check-out and cancellation policies

---

## 4. Production Integrations Required Before Launch

| Feature | Demo State | Production Requirement |
| --- | --- | --- |
| Direct booking enquiries | Saved in browser `localStorage` | Backend API / Firestore / Supabase + email notifications + spam protection |
| Admin authentication | Unauthenticated Demo Admin | Secure auth provider + role-based access control |
| Channel Manager / OTA sync | Ready TypeScript interfaces in `src/services/channelManager.ts` | Official credentials & API approval for SiteMinder, Cloudbeds, Beds24, or equivalent |
| Google Maps pins | Area-level on-demand demonstration maps | Verified exact coordinates & Google Maps embed URL |
| Analytics & Search Console | Ready fields & `window.gtag` hook in `src/services/seo.ts` | Real GA4 Measurement ID, Search Console token, privacy consent banner |
| Legal pages | Draft summaries | Client-approved Privacy Policy and Terms & Conditions |

---

## 5. Adding Future Properties

1. Open `/admin` → **Properties** → **Add Future Property**.
2. Enter the name, location, optional slug, and visual theme (`heritage` or `contemporary`).
3. Add associated accommodation units under **Rooms & Apartments**.
4. The new property automatically populates in navigation dropdowns, `/properties`, `/properties/:slug`, booking selectors, and the homepage showcase.
