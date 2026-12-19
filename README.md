# ajemedia services — Internal CRM

CRM Internal berbasis **Next.js (App Router)**, **Supabase**, dan **Vercel** untuk tim inti `ajemedia services`:
- **Ryan** — Backend Dev
- **Romi** — Frontend Dev + Administrasi
- **Fajar** — Marketing + Support Team

## Modul Utama
- `/dashboard` — Main Dashboard (Pipeline 6 tahap, Uang Masuk, Piutang, Saldo Kas 20%, Estimasi Gaji 80% ÷ 3).
- `/team` — Team Management & Matriks RBAC untuk Ryan, Romi, dan Fajar.
- `/clients` — Client Management dengan folder terstruktur per klien:
  - `/clients/[slug]/name` — Profil klien & **Asset Ownership Vault** (domain, hosting, GA4, GSC, GBP, Ads, Play Console atas nama klien).
  - `/clients/[slug]/brief` — Ruang lingkup 5 bagian & fitur `Lock Brief`.
  - `/clients/[slug]/invoice` — Penagihan DP 50% & Pelunasan 50%, modal *pass-through*, verifikasi `PAID`, dan link publik `/pay/[shortCode]`.
  - `/clients/[slug]/mou` — Kontrak kerja, klausul hak cipta (UU No. 28/2014), & BAST PageSpeed Insights.
- `/revenue` — Revenue Company (Total Pendapatan → Pass-Through → Dana Kotor → 20% Operasional → 80% Dana Bersih dibagi 3 saat proyek lunas penuh + Buku Kas OPEX).

## Setup Lokal & Deploy ke Vercel

1. **Install dependencies & jalankan mode demo lokal:**
   ```bash
   npm install
   npm run dev
   ```
   Tanpa `.env.local`, aplikasi berjalan otomatis dalam **Mode Demo Lokal** (bisa switch preview role Ryan / Romi / Fajar di sidebar).

2. **Setup Supabase (Produksi):**
   - Buat proyek baru di [Supabase](https://supabase.com).
   - Jalankan SQL di `supabase/schema.sql` pada **SQL Editor** Supabase.
   - Buat 3 user di **Authentication → Users** (`ryan@...`, `romi@...`, `fajar@...`).
   - Jalankan `supabase/seed.sql` di **SQL Editor** untuk memetakan profil & role masing-masing.
   - Salin `.env.example` menjadi `.env.local` dan isi `NEXT_PUBLIC_SUPABASE_URL` serta `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

3. **Deploy ke Vercel:**
   - Hubungkan repo ke Vercel, lalu tambahkan environment variables `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (opsional `SUPABASE_SERVICE_ROLE_KEY` & `CRM_BRIEF_WEBHOOK_SECRET` untuk webhook `/api/webhooks/brief`).

## Pengujian
```bash
npm test
npm run typecheck
npm run build
```
