# PRD — FreshWich (Aplikasi Pesan Sandwich, Pickup Only)

## 1. Ringkasan
FreshWich adalah aplikasi pemesanan sandwich. Pelanggan memilih menu, lalu **mengambil pesanan sendiri di outlet** (tidak ada pengantaran). Fokus utama: tampilan mobile (app); versi web memakai kode yang sama dan tampil di tengah layar.

## 2. Tujuan
- Pelanggan bisa memesan dalam kurang dari 1 menit.
- Pesanan siap diambil sesuai waktu yang dipilih.
- Mudah dipakai satu tangan di ponsel.

## 3. Pengguna
Pelanggan yang membeli sandwich, minuman, dan camilan, biasanya saat jam makan atau perjalanan.

## 4. Fitur
| # | Fitur | Keterangan |
|---|-------|-----------|
| F1 | Halaman loading | Splash dengan logo dan progress bar sampai data siap (min. ±1,8 dtk). |
| F2 | Daftar | Nama, nomor HP, email, kata sandi (min. 6 karakter). |
| F3 | Masuk / Keluar | Email + kata sandi. Wajib masuk sebelum melihat aplikasi. Sesi tersimpan di perangkat. |
| F4 | Beranda | Sapaan, pencarian, banner promo bergeser otomatis, kategori, daftar sandwich populer, strip promo. |
| F5 | Menu | Semua produk, filter kategori, pencarian nama. |
| F6 | Favorit | Ikon hati pada kartu produk (disimpan di perangkat). |
| F7 | Pesanan | Atur jumlah, pilih outlet dan waktu ambil, lihat total, kirim pesanan. |
| F8 | Promo | Daftar penawaran aktif. |
| F9 | Profil | Ubah nama dan nomor HP, ubah kata sandi, riwayat pesanan, keluar. |
| F10 | Bottom bar | Beranda, Menu, **Pesan** (tombol tengah menonjol), Promo, Profil. |

## 5. Alur utama
Buka aplikasi → loading → (belum masuk) Masuk/Daftar → Beranda → tambah menu → tab Pesan → pilih outlet & waktu ambil → Pesan → tampil kode pesanan (mis. FW-4821) → ambil di outlet.

## 6. Aturan bisnis
- Hanya **pickup**; tidak ada alamat pengantaran.
- Harga dalam Rupiah; total dihitung server dari harga di database, bukan dari klien.
- Email unik. Kata sandi disimpan sebagai hash (scrypt).
- Status pesanan awal: `diproses`.

## 7. Di luar cakupan (versi 1)
Pembayaran online, kode promo yang memotong total, notifikasi push, panel admin outlet, pelacakan status real-time.

## 8. Persyaratan non-fungsional
- Mobile-first, tombol minimal 44 px, fokus keyboard terlihat.
- Teks antarmuka berbahasa Indonesia.
- Respons API lokal < 300 ms.

## 9. Kriteria selesai
- Pengguna baru dapat daftar, masuk, memesan, dan melihat pesanan di riwayat.
- Ubah kata sandi: kata sandi lama salah ditolak; yang baru langsung berlaku.
- Ikon bergaya garis (lucide) sesuai referensi; foto produk asli diletakkan di `public/images`.

## 10. Catatan merek
Nama "FreshWich" adalah merek fiktif, sengaja berbeda dari merek pada gambar referensi.
