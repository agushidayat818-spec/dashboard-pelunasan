# Dashboard Pelunasan Vendor — Laravel + HTTPS Lokal

Proyek ini memigrasikan dashboard Google Apps Script menjadi aplikasi Laravel 12. Tampilan dashboard asli dipertahankan, tetapi penyimpanan data dipindahkan dari sheet **Pelunasan** ke tabel database `pelunasan`.

## Versi framework

Proyek ini dikunci ke Laravel 12 melalui `laravel/framework: ^12.0`. Dependensi pengembangan juga mengikuti skeleton resmi Laravel 12, termasuk Collision 8 dan PHPUnit 11.

## Fitur yang sudah dipindahkan

- tambah kartu vendor;
- edit kartu berdasarkan ID lama tanpa membuat duplikasi;
- hapus kartu;
- perhitungan DP, total rate, pelunasan, sisa, dan status;
- filter bulan, kategori, pencarian, ringkasan, dan kartu dashboard;
- tombol Save untuk menyamakan seluruh kartu ke database;
- invoice PDF di browser serta fallback PDF dari Laravel;
- SQLite sebagai default, dengan konfigurasi MySQL tersedia;
- HTTPS lokal melalui Laravel Herd.

## Persyaratan

- PHP 8.2 atau lebih baru;
- Composer;
- ekstensi PHP: `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`;
- Laravel Herd untuk HTTPS lokal yang paling sederhana.

## Instalasi

```bash
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate
```

Pada macOS/Linux, gunakan:

```bash
cp .env.example .env
```

## Menjalankan dengan HTTPS lokal — Windows/Herd

Buka terminal **di folder proyek ini**, lalu:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\https-local.ps1
```

Kemudian buka:

```text
https://pelunasan-vendor.test
```

Perintah manual yang setara:

```bash
herd link pelunasan-vendor
herd secure pelunasan-vendor
```

## Menjalankan tanpa HTTPS untuk pemeriksaan cepat

```bash
php artisan serve
```

Buka `http://127.0.0.1:8000`. Karena `.env.example` mengaktifkan cookie aman, ubah sementara `SESSION_SECURE_COOKIE=false` bila memakai HTTP.

## Menggunakan MySQL

Ubah `.env`:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=pelunasan_vendor
DB_USERNAME=root
DB_PASSWORD=
```

Kemudian jalankan:

```bash
php artisan migrate:fresh
```

## Diagnostik

```bash
php artisan pelunasan:diagnostic
php artisan migrate:status
```

## Arsitektur migrasi

Frontend lama tetap menggunakan pola `google.script.run`. Pada Blade, pola tersebut dijembatani oleh adaptor JavaScript ke endpoint Laravel:

```text
POST /apps-script/{method}
```

Method yang didukung:

- `getDashboardData`
- `getDashboardDataFast`
- `refreshDashboardFromSheet`
- `createItem`
- `saveItem`
- `deleteItem`
- `saveDashboardToPelunasan`
- `generateInvoicePdf`

Dengan pendekatan ini, desain dan sebagian besar JavaScript asli tidak perlu ditulis ulang.

## Berkas referensi asli

Kode Apps Script dan HTML awal disimpan tanpa perubahan di:

```text
docs/original/Code.gs.js
docs/original/Index.html
```

Peta fungsi lama ke komponen Laravel tersedia pada `docs/MIGRATION-MAP.md`.
