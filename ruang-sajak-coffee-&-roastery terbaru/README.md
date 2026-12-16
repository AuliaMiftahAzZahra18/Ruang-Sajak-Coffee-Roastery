# Ruang Sajak Coffee & Roastery

Website flagship, katalog biji kopi, dan sistem **Pesan Langsung & Dine-In** untuk **Ruang Sajak Coffee & Roastery**, dibangun dengan konfigurasi terpusat (`appConfig.js`), React + Tailwind CSS, serta integrasi **Google Gen AI SDK (`@google/genai`)** untuk fitur **Konsultan Barista AI**.

---

## Panduan Upload & Deploy ke Vercel (Direkomendasikan)

Proyek ini sudah dikonfigurasi penuh untuk **Vercel** melalui `vercel.json` dan Serverless Functions di folder `/api`.

### Cara 1: Melalui GitHub & Vercel Dashboard
1. Unggah (push) seluruh folder proyek ini ke repositori GitHub Anda (atau gunakan tombol **Export / Download** lalu push ke GitHub).
2. Buka [vercel.com/new](https://vercel.com/new) dan login menggunakan akun Anda.
3. Pilih repositori **Ruang Sajak Coffee & Roastery**, lalu klik **Import**.
4. Pastikan pengaturan build (otomatis terdeteksi dari `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Buka bagian **Environment Variables** dan tambahkan:
   - Key: `GEMINI_API_KEY`
   - Value: *(masukkan Gemini API Key Anda)*
6. Klik **Deploy**. Setelah selesai, seluruh halaman, gambar aset, dan fitur **Konsultan Barista AI (`/api/recommendation`)** akan langsung aktif di URL `.vercel.app` Anda.

### Cara 2: Melalui Vercel CLI (Terminal Lokal)
```bash
npm install
npx vercel login
npx vercel env add GEMINI_API_KEY
npx vercel --prod
```

---

## Struktur Proyek

- `appConfig.js` — Pusat konfigurasi whitelabel (brand, kontak, katalog biji kopi, menu Dine-In, kursi, galeri, testimoni, FAQ).
- `vercel.json` — Konfigurasi build Vite, SPA fallback, dan routing Vercel.
- `api/` — Serverless Functions Vercel (`/api/recommendation.js`, `/api/config.js`, `/api/health.js`).
- `server.ts` — Server pengembangan lokal (Express + Vite middlewares) pada port `3000`.
- `app.js` — Entry point produksi alternatif untuk cPanel Node.js Selector.
- `src/` — Aplikasi React SPA dan aset foto (`src/assets/images/`).

---

## Panduan Pengujian Lokal

```bash
npm install
npm run dev
```
Akses di `http://localhost:3000`. Pastikan file `.env` berisi `GEMINI_API_KEY`.
