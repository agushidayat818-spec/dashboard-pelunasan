# Peta Migrasi Google Apps Script ke Laravel

| Google Apps Script | Laravel |
|---|---|
| Sheet `Pelunasan` | tabel `pelunasan` |
| `getDashboardData()` | `PelunasanService::dashboardData()` |
| `getDashboardDataFast()` | `PelunasanService::dashboardData(bool)` |
| `refreshDashboardFromSheet()` | `PelunasanService::refresh()` |
| `createItem()` | `PelunasanService::create()` |
| `saveItem()` | `PelunasanService::update()` |
| `deleteItem()` | `PelunasanService::delete()` |
| `saveDashboardToPelunasan()` | `PelunasanService::replaceAll()` |
| `generateInvoicePdf()` | invoice browser + `SimplePdfService` sebagai fallback |
| `google.script.run` | adaptor `fetch()` ke `/apps-script/{method}` |
| `CacheService` | Laravel Cache file/Redis |
| `Utilities.formatDate` | Carbon dengan zona waktu Asia/Jakarta |

## Prinsip kompatibilitas

Frontend asli dipertahankan semaksimal mungkin. Adaptor di awal Blade membuat objek kompatibel `google.script.run`, sehingga rantai berikut tetap berfungsi:

```javascript
google.script.run
  .withSuccessHandler(...)
  .withFailureHandler(...)
  .createItem(payload);
```

Adaptor mengubahnya menjadi permintaan JSON Laravel dengan perlindungan CSRF.

## Perbedaan utama

1. Tidak ada ketergantungan pada Google Spreadsheet, Apps Script, Drive, atau izin OAuth.
2. Data tersimpan permanen pada SQLite atau MySQL.
3. `Save` melakukan sinkronisasi penuh terhadap tabel `pelunasan` dalam transaksi database.
4. Invoice utama tetap dibuat di browser seperti kode asal. Laravel menyediakan fallback PDF satu halaman bila browser gagal membuat Blob PDF.
5. HTTPS lokal menggunakan sertifikat TLS yang dikelola Laravel Herd.
