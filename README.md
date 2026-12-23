# Ona Wakenya — Truth Platform

Anonymous political truth platform for Kenya. Vote, report, verify, and
track — offline-capable, mobile-first, PWA-installable.

> **Election:** General Election is **10 August 2027** (IEBC notice).
> Campaign period: **29 May – 7 August 2027**.
> Official IEBC aspirant list drops after the **29 May – 11 June 2027**
> registration window — until then the candidate list is marked
> `provisional-aspirant`.

---

## Stack

| Layer | Tech |
|---|---|
| Framework | React 18 |
| Build | Vite 5 |
| Routing | React Router 6 |
| State | Zustand (client) + React Context (providers) |
| Backend | Supabase (Postgres + Auth + Realtime + Storage) |
| Maps | Leaflet + react-leaflet (violence tracker) |
| PWA | vite-plugin-pwa (Workbox) |
| Styling | CSS variables + plain CSS modules (no Tailwind) |

---

## Getting started

### Prerequisites

- Node 20+ (`node --version`)
- npm 10+ (`npm --version`)
- A Supabase project (already provisioned)

### 1. Install

```bash
npm install