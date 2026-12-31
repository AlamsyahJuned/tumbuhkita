# Sisa langkah yang butuh Alam / browser login

Deadline submit: 11 Jan 2027 23:00 WIB (16:00 UTC). Target beres 10 Jan.
Semua di bawah ini belum dikerjakan: tidak ada daftar, submit, upload publik,
deposit, atau pembelian dari draft ini.

1. Deploy publik (gratis, HTTPS). Pilihan termudah: repo GitHub baru
   (akun @AlamsyahJuned) berisi folder ini, lalu Settings, Pages, deploy
   dari branch main, folder root. Alternatif: Cloudflare Pages / Netlify
   drag-and-drop folder ini. Catat URL publiknya.
2. Cek URL publik: buka situsnya, buka agent-manifest.json dan
   tumbuh_kita.network.json, pastikan bisa dibuka tanpa login.
3. Tes chat asli: di AI model settings, connect OpenRouter atau Otari
   dengan akun Alam sendiri (gratis, jangan deposit), tanya satu contoh:
   "I have 10 m2, plan chili starting today and add it to my plan."
   Pastikan jawaban masuk akal dan plan di halaman berubah.
   Kalau pakai Otari dan mau klaim kredit registrant, catat email akun
   Otari dan masalah nyata yang ditemui, untuk isian Devpost.
4. Jalankan ulang conformance resmi ke URL publik sebelum submit:
   node conformance/check_site.mjs <URL_PUBLIK> --scripted-only
   Harus PASS termasuk page check. Kalau gagal, kirim hasilnya ke Aam.
5. Rekam video di bawah 2 menit dengan suara Alam sendiri, ikuti
   VIDEO-SCRIPT.md. Upload ke YouTube sebagai Public.
6. Daftar hackathon di https://cognizant-agenticweb.devpost.com/ dengan
   akun Devpost Alam, lalu buat submission dari DEVPOST-DRAFT.md:
   isi URL situs, URL video, upload 2 screenshot, paste About.
7. Submit sebelum deadline, lalu screenshot halaman konfirmasi.
8. Situs harus tetap hidup selama penjurian (sekitar 11-18 Jan 2027,
   pemenang sekitar 19 Jan). Jangan hapus repo/Pages sebelum itu.
9. Kalau menang: hadiah cash $5.000/$3.000/$2.000 plus kredit Otari.
   Metode payout belum terbaca di halaman resmi; Devpost biasanya minta
   formulir pemenang dan data pembayaran/pajak. Siapkan identitas dan
   tanya Aam sebelum mengisi apa pun. Alam belum punya rekening bank
   terkonfirmasi, ini bisa jadi ganjalan cair, jadi jangan janji apa-apa
   ke pihak mana pun sebelum jelas.

Catatan risiko jujur: pendaftar sudah sekitar 10.984 per 30 Des dan hanya
3 hadiah cash. Paket ini dibuat sekuat yang bisa lokal: conformance file
PASS, 3 agent, bridge lintas situs, bilingual. Peluang tetap kecil,
biaya nol selain waktu Alam untuk deploy, rekam, dan submit.
