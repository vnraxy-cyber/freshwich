# Arsitektur — FreshWich

## 1. Gambaran
```
React (Vite)  ──/api──▶  Express (port 4000)  ──▶  server/db.json
  src/                    server/index.js            (database JSON)
```
Klien dan server dijalankan bersamaan dengan `npm run dev`. Vite meneruskan `/api` ke Express.

## 2. Teknologi
- **Frontend:** React 18, Vite, lucide-react (ikon garis).
- **Backend:** Node.js + Express.
- **Database:** satu berkas JSON (`server/db.json`), dibaca dan ditulis ulang tiap permintaan. Cukup untuk prototipe; untuk produksi ganti ke database sungguhan tanpa mengubah kontrak API.

## 3. Struktur folder
```
freshwich/
├─ prd.md  architecture.md
├─ index.html  vite.config.js  package.json
├─ public/images/        foto asli produk, kategori, banner, promo
├─ server/
│  ├─ index.js           API
│  └─ db.json            database
└─ src/
   ├─ main.jsx  App.jsx  api.js  styles.css
```
`App.jsx` memuat semua layar: Splash, Auth, Home, MenuPage, Offers, Order, Profile, dan bottom bar.

## 4. Skema database (`db.json`)
| Koleksi | Field |
|---|---|
| `users` | id, name, email, phone, password (`salt:hash` scrypt) |
| `sessions` | token, userId |
| `categories` | id, label, image |
| `products` | id, name, category, description, price, rating, reviews, badge, image |
| `banners` | id, tag, title, accent, text, image |
| `offers` | id, title, text, discount, image |
| `outlets` | id, name, address |
| `orders` | id, code, userId, outletId, outletName, pickupTime, items[{productId,name,price,qty}], total, status, createdAt |

## 5. API
| Metode | Path | Auth | Fungsi |
|---|---|---|---|
| POST | `/api/auth/register` | – | Daftar, mengembalikan token |
| POST | `/api/auth/login` | – | Masuk |
| POST | `/api/auth/logout` | ✓ | Hapus sesi |
| GET | `/api/catalog` | – | Kategori, produk, banner, promo, outlet |
| GET / PUT | `/api/me` | ✓ | Lihat / ubah profil |
| PUT | `/api/me/password` | ✓ | Ubah kata sandi |
| GET | `/api/orders` | ✓ | Riwayat pesanan pengguna |
| POST | `/api/orders` | ✓ | Buat pesanan pickup |

Auth memakai header `Authorization: Bearer <token>`. Kesalahan dikembalikan sebagai `{ "error": "pesan" }`.

## 6. Alur klien
1. `App` memuat `/api/catalog` dan (jika ada token) `/api/me`, minimal 1,8 detik → Splash.
2. Tanpa pengguna → `Auth`; dengan pengguna → layar sesuai tab di bottom bar.
3. Keranjang disimpan di state React; favorit dan token di `localStorage`.
4. Respons 401 dari server berarti sesi habis; pengguna masuk ulang.

## 7. Keamanan
- Kata sandi di-hash dengan scrypt + salt acak.
- Harga dan total dihitung ulang di server.
- Catatan: token sesi tidak punya masa kedaluwarsa dan penulisan JSON tidak aman untuk akses bersamaan. Perbaiki sebelum produksi.

## 8. Menjalankan
```
npm install
npm run dev      # buka http://localhost:5173
```
Akun dibuat lewat layar Daftar. Letakkan foto di `public/images` dengan nama sesuai field `image`.

## 9. Pengembangan lanjut
Database sungguhan (SQLite/Postgres), JWT dengan kedaluwarsa, panel outlet untuk mengubah status pesanan, pembayaran, bungkus sebagai aplikasi native (Capacitor).
