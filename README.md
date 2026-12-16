# Ruang Sajak Coffee & Roastery

Website flagship dan katalog pemesanan digital untuk **Ruang Sajak Coffee & Roastery**, dibangun dengan arsitektur konfigurasi terpusat (`appConfig.js`), frontend React + Tailwind CSS, serta backend Express.js yang terintegrasi dengan **Google Gen AI SDK (`@google/genai`)** untuk fitur **Konsultan Barista & Sommelier AI**.

---

## Struktur Proyek

- `appConfig.js` — Pusat konfigurasi whitelabel (nama brand, tagline, skema warna, daftar produk, galeri, testimoni, FAQ, dan kontak) yang dibaca secara sinkron oleh frontend dan backend.
- `server.ts` — Server pengembangan full-stack (Express + Vite middlewares) pada port `3000`.
- `app.js` — Entry point produksi murni ESM untuk **cPanel Node.js Selector** (`process.env.PORT`, static serving dari `dist/`, dan catch-all SPA fallback).
- `src/` — Aplikasi React SPA (komponen logo SVG kustom, galeri, katalog produk dengan pemilih gilingan, tas belanja, dan laci Konsultan AI).

---

## Panduan Pengujian Lokal

1. **Instalasi Dependensi**
   ```bash
   npm install
   ```

2. **Konfigurasi Environment Variables**
   Salin `.env.example` menjadi `.env`, lalu isi `GEMINI_API_KEY`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3000
   ```

3. **Menjalankan Mode Pengembangan**
   ```bash
   npm run dev
   ```
   Akses aplikasi melalui `http://localhost:3000`.

4. **Build Produksi & Simulasi Server cPanel**
   ```bash
   npm run build
   npm start
   ```

---

## Panduan Deployment cPanel (Satelitweb / Node.js Selector)

1. **Siapkan Build Produksi**
   Jalankan `npm run build` di komputer lokal hingga folder `dist/` terbentuk, atau jalankan perintah build melalui terminal cPanel.
2. **Unggah File ke Direktori Aplikasi cPanel**
   Unggah file berikut ke folder aplikasi Anda (misalnya `/home/username/ruangsajak`):
   - `app.js`
   - `appConfig.js`
   - `package.json`
   - `dist/` (hasil build produksi beserta aset gambar)
3. **Konfigurasi di Menu "Setup Node.js App" cPanel**
   - **Node.js Version**: Pilih versi `20.x` atau lebih baru (wajib mendukung ES Modules).
   - **Application Mode**: `Production`.
   - **Application Root**: Folder tempat Anda mengunggah file (mis. `ruangsajak`).
   - **Application Startup File**: `app.js`.
   - **Environment Variables**: Tambahkan `GEMINI_API_KEY` dengan kunci API Gemini Anda (tidak perlu mengatur `PORT` secara manual karena cPanel Node.js Selector menginjeksi `process.env.PORT` secara otomatis).
4. **Instal Paket & Mulai Aplikasi**
   Klik **Run NPM Install** pada panel cPanel Node.js App, lalu klik **Restart**. Endpoint `/api/recommendation` dan SPA routing akan langsung aktif tanpa error 404 saat halaman di-refresh.
