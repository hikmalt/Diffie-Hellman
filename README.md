# Diffie-Hellman Interactive Lab

Aplikasi web edukasi interaktif berbasis **React 19**, **Tailwind CSS**, dan **Web Crypto API** untuk memvisualisasikan cara kerja **Kriptografi Kunci Publik Diffie-Hellman (DHKE & ECDH)** secara intuitif dari konsep dasar hingga implementasi protokol modern.

**Live Demo:** https://diffie-hellman-id.web.app

## Fitur Utama

1. **Interactive Security Shell (CLI)**
   Terminal interaktif di dalam browser dengan perintah seperti `crack` (simulasi ketahanan 5-bit vs 17-bit vs 256-bit X25519), `dh`, `mitm`, `crypto`, `bench`, `paint`, `moderator`, dan `help`.
2. **Analogi Pencampuran Cat Satu Arah**
   Visualisasi langkah demi langkah bagaimana dua pihak membentuk satu kunci rahasia identik melalui saluran publik tanpa pernah mengirim kunci aslinya.
3. **Jam Dinding Modulo & Simulasi Angka Kecil**
   Eksplorasi aritmetika modular (`g^a mod p`) dan kalkulator interaktif pertukaran kunci dengan parameter `p = 23, g = 5` beserta validasi batas aman.
4. **Arena Simulasi Serangan Man-in-the-Middle (MITM)**
   Demonstrasi langsung risiko Diffie-Hellman tanpa autentikasi serta mitigasinya menggunakan Sertifikat Digital (X.509) dan tanda tangan digital (Ed25519 / ECDSA).
5. **Lab Kurva Eliptik `E(F_23)` & Web Crypto API Asli**
   Menjalankan jabat tangan kriptografi asli langsung di CPU browser menggunakan `window.crypto.subtle` (`ECDH P-256` + `HKDF-SHA256` + `AES-256-GCM`).
6. **Moderator Suara Terpandu & Audio Fokus**
   Tur otomatis yang tersinkronisasi dengan animasi tiap modul, sorotan bagian aktif, serta pemutar audio instrumental ringan.

## Teknologi yang Digunakan

* **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion, Lottie, AOS, Lucide Icons
* **Kriptografi Native:** Browser Web Crypto API (`SubtleCrypto`), `BigInt` Modular Exponentiation
* **Keamanan Web:** Strict Content Security Policy (CSP), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy`, eksekusi 100% *client-side* tanpa mengirim kunci rahasia ke server eksternal

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Untuk build produksi:

```bash
npm run build
npm run preview
```

## Konfigurasi Hosting (Opsional)

Berkas konfigurasi hosting dan kredensial sengaja dikecualikan dari repositori demi keamanan. Gunakan templat `firebase.example.json` sebagai acuan apabila ingin melakukan deploy ke Firebase Hosting:

1. Salin `firebase.example.json` menjadi `firebase.json` dan isi nilai `site` dengan ID situs Anda.
2. Inisialisasi proyek secara lokal menggunakan Firebase CLI (`firebase use --add`).
3. Jalankan `npm run build && firebase deploy --only hosting`.
