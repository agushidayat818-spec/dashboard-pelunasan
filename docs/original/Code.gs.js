/**
 * =============================================================================
 * DASHBOARD PELUNASAN VENDOR - MANUAL DASHBOARD FIRST / INVOICE V5
 * =============================================================================
 * Prinsip versi ini:
 * - Dashboard TIDAK lagi membuat kartu otomatis dari sheet Transaksi.
 * - Semua kartu vendor dibuat langsung dari dashboard melalui tombol Buat Baru.
 * - Edit kartu hanya meng-update baris lama berdasarkan ID.
 * - Tombol Save menyamakan data kartu dashboard ke sheet Pelunasan.
 * - Sheet Pelunasan menjadi satu-satunya sumber data dashboard.
 * - Bentuk kartu, menu utama, dan fungsi kerja dashboard tetap dipertahankan.
 * =============================================================================
 */

var SHEET_PELUNASAN = 'Pelunasan';
var AUTO_LUNAS_NOTE = 'Sudah lunas. Tidak ada sisa pelunasan.';
var MANUAL_MODE_NOTE = 'Mode manual aktif. Kartu vendor dibuat dari dashboard, bukan dari sheet Transaksi.';

var PELUNASAN_HEADERS = [
  'ID', 'Bulan', 'Tahun', 'Tanggal Transaksi', 'Kategori', 'Grup', 'Deskripsi',
  'Tanggal Event', 'Nama Vendor', 'DP Dibayar', 'Total Rate', 'Sisa Pelunasan',
  'Tanggal DP', 'Tanggal Pelunasan', 'Total Uang Pelunasan', 'Status', 'Catatan',
  'Terakhir Update', 'Link Transaksi', 'Link DP', 'Link Pelunasan', 'Metode Pembayaran', 'Judul Kartu Vendor'
];

var MONTHS_ID = {
  'JAN': 0, 'JANUARY': 0, 'JANUARI': 0,
  'FEB': 1, 'FEBRUARY': 1, 'FEBRUARI': 1,
  'MAR': 2, 'MARCH': 2, 'MARET': 2,
  'APR': 3, 'APRIL': 3,
  'MAY': 4, 'MEI': 4,
  'JUN': 5, 'JUNE': 5, 'JUNI': 5,
  'JUL': 6, 'JULY': 6, 'JULI': 6,
  'AUG': 7, 'AGU': 7, 'AGT': 7, 'AUGUST': 7, 'AGUSTUS': 7,
  'SEP': 8, 'SEPT': 8, 'SEPTEMBER': 8,
  'OCT': 9, 'OKT': 9, 'OCTOBER': 9, 'OKTOBER': 9,
  'NOV': 10, 'NOVEMBER': 10,
  'DEC': 11, 'DES': 11, 'DECEMBER': 11, 'DESEMBER': 11
};

var MONTH_ORDER = [
  'JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI',
  'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'
];

// ----------------------------- MENU & ENTRY POINTS --------------------------

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('💼 Dashboard Pelunasan')
    .addItem('🚀 Buka Dashboard', 'openDashboard')
    .addItem('🔄 Refresh Dashboard', 'refreshDashboardMenu')
    .addToUi();
}

function openDashboard() {
  var html = HtmlService.createHtmlOutputFromFile('Index')
    .setWidth(1440)
    .setHeight(920);
  SpreadsheetApp.getUi().showModalDialog(html, 'Dashboard Pelunasan Vendor');
}

function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Dashboard Pelunasan Vendor')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function setupInitial() {
  ensurePelunasanSheet_();
  clearDashboardCache_();
  SpreadsheetApp.getUi().alert(
    'Setup selesai.\n\n' +
    'Sheet Pelunasan sudah siap untuk mode manual.\n' +
    'Kartu vendor dibuat dari tombol Buat Baru di dashboard.\n' +
    'Data transaksi tidak otomatis dibuat menjadi kartu.'
  );
}

function syncPelunasanSheetManual() {
  ensurePelunasanSheet_();
  clearDashboardCache_();
  SpreadsheetApp.getUi().alert(
    'Mode manual aktif.\n\n' +
    'Menu sinkronisasi tidak lagi membuat kartu vendor dari sheet Transaksi.\n' +
    'Gunakan tombol Buat Baru di dashboard untuk membuat kartu, lalu data akan tersimpan ke sheet Pelunasan.'
  );
}

function refreshDashboardMenu() {
  var res = refreshDashboardFromSheet();
  SpreadsheetApp.getUi().alert(
    res && res.success
      ? 'Dashboard berhasil di-refresh dari sheet Pelunasan.\n\nJumlah kartu: ' + (res.items ? res.items.length : 0)
      : 'Refresh dashboard gagal.\n\n' + (res && res.error ? res.error : 'Error tidak diketahui.')
  );
}

function saveDashboardMenu() {
  ensurePelunasanSheet_();
  clearDashboardCache_();
  SpreadsheetApp.getUi().alert(
    'Save dari menu Spreadsheet sudah siap.\n\n' +
    'Untuk menyimpan isi kartu yang sedang tampil, gunakan tombol Save di dashboard karena tombol itu membawa data kartu aktif dari browser ke sheet Pelunasan.'
  );
}

function clearAllVendorCards() {
  var ui = SpreadsheetApp.getUi();
  var choice = ui.alert(
    'Hapus semua kartu vendor?',
    'Aksi ini akan menghapus semua baris data di sheet Pelunasan, tetapi header tetap dipertahankan.\n\nLanjutkan?',
    ui.ButtonSet.YES_NO
  );
  if (choice !== ui.Button.YES) return;

  var sheet = ensurePelunasanSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, PELUNASAN_HEADERS.length).clearContent();
  }
  clearDashboardCache_();
  ui.alert('Semua kartu vendor sudah dihapus dari sheet Pelunasan. Dashboard akan kosong sampai Anda membuat kartu baru dari tombol Buat Baru.');
}

function showDashboardDiagnostic() {
  var sheet = ensurePelunasanSheet_();
  SpreadsheetApp.getUi().alert(
    'Diagnostik Dashboard\n\n' +
    'Mode: Manual dashboard-first\n' +
    'Sumber dashboard: sheet Pelunasan\n' +
    'Kartu vendor di Pelunasan: ' + Math.max(sheet.getLastRow() - 1, 0) + '\n' +
    'Auto import dari Transaksi: nonaktif\n\n' +
    MANUAL_MODE_NOTE
  );
}

// ----------------------------- SHEET HELPERS --------------------------------

function ensurePelunasanSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_PELUNASAN);
  if (!sheet) sheet = ss.insertSheet(SHEET_PELUNASAN);

  if (sheet.getMaxColumns() < PELUNASAN_HEADERS.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), PELUNASAN_HEADERS.length - sheet.getMaxColumns());
  }

  var firstCell = normalizeSpaces_(sheet.getRange(1, 1).getValue());
  if (firstCell !== 'ID') {
    sheet.getRange(1, 1, 1, PELUNASAN_HEADERS.length).setValues([PELUNASAN_HEADERS]);
  } else {
    migratePelunasanColumns_(sheet);
    sheet.getRange(1, 1, 1, PELUNASAN_HEADERS.length).setValues([PELUNASAN_HEADERS]);
  }

  var headerRange = sheet.getRange(1, 1, 1, PELUNASAN_HEADERS.length);
  headerRange.setFontWeight('bold').setBackground('#241C1F').setFontColor('#FBF7F4');
  sheet.setFrozenRows(1);
  return sheet;
}

function migratePelunasanColumns_(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), PELUNASAN_HEADERS.length);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];

  function hasHeader_(name) {
    for (var i = 0; i < headers.length; i++) {
      if (normalizeSpaces_(headers[i]) === name) return true;
    }
    return false;
  }

  // Pastikan jumlah kolom cukup. Migrasi detail lama tidak memindahkan data manual,
  // tetapi header final selalu dibuat konsisten agar dashboard stabil.
  if (sheet.getMaxColumns() < PELUNASAN_HEADERS.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), PELUNASAN_HEADERS.length - sheet.getMaxColumns());
  }

  // Tanggal DP bersifat opsional. Jangan pernah mengisinya otomatis dari Tanggal Transaksi,
  // karena kartu dan invoice harus menyembunyikan tanggal DP bila pengguna tidak memasukkannya.
}

function formatMoneyColumns_(sheet, startRow, numRows) {
  if (!numRows || numRows <= 0) return;
  sheet.getRange(startRow, 10, numRows, 3).setNumberFormat('Rp#,##0');
  sheet.getRange(startRow, 15, numRows, 1).setNumberFormat('Rp#,##0');
}

function clearDashboardCache_() {
  try {
    CacheService.getScriptCache().remove(dashboardCacheKey_());
  } catch (err) {}
}

function dashboardCacheKey_() {
  try {
    return 'DASHBOARD_PELUNASAN_MANUAL_V1_' + SpreadsheetApp.getActiveSpreadsheet().getId();
  } catch (err) {
    return 'DASHBOARD_PELUNASAN_MANUAL_V1_DEFAULT';
  }
}

// ----------------------------- PARSING HELPERS ------------------------------

function normalizeSpaces_(val) {
  return String(val === null || val === undefined ? '' : val).replace(/\s+/g, ' ').trim();
}

function normalizeLink_(value) {
  var link = normalizeSpaces_(value);
  if (!link) return '';
  if (/^https?:\/\//i.test(link)) return link;
  if (link.charAt(0) === '#') return SpreadsheetApp.getActiveSpreadsheet().getUrl() + link;
  return link;
}

function parseAmount_(val) {
  if (val === '' || val === null || val === undefined) return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;

  var s = String(val).trim();
  if (!s) return 0;
  var negative = /^\s*-/.test(s) || /\(.*\)/.test(s);
  s = s.replace(/Rp\.?/gi, '').replace(/IDR/gi, '').replace(/\s/g, '');
  s = s.replace(/[^0-9,.\-]/g, '').replace(/-/g, '');
  if (!s) return 0;

  var commaCount = (s.match(/,/g) || []).length;
  var dotCount = (s.match(/\./g) || []).length;

  if (commaCount > 0 && dotCount > 0) {
    var lastComma = s.lastIndexOf(',');
    var lastDot = s.lastIndexOf('.');
    var decimalSep = lastComma > lastDot ? ',' : '.';
    var decimalDigits = s.length - Math.max(lastComma, lastDot) - 1;
    if (decimalDigits > 0 && decimalDigits <= 2) {
      var thousandSep = decimalSep === ',' ? '.' : ',';
      s = s.split(thousandSep).join('');
      if (decimalSep === ',') s = s.replace(',', '.');
    } else {
      s = s.replace(/[,.]/g, '');
    }
  } else if (commaCount > 0) {
    var commaParts = s.split(',');
    if (commaCount > 1 || commaParts[commaParts.length - 1].length === 3) s = commaParts.join('');
    else s = s.replace(',', '.');
  } else if (dotCount > 0) {
    var dotParts = s.split('.');
    if (dotCount > 1 || dotParts[dotParts.length - 1].length === 3) s = dotParts.join('');
  }

  var n = parseFloat(s);
  if (isNaN(n)) return 0;
  return negative ? -n : n;
}

function normalizeMonthKey_(monthRaw) {
  return String(monthRaw || '').toUpperCase().replace(/\./g, '').replace(/É/g, 'E').trim();
}

function normalizeYearNumber_(yearRaw, fallbackYear) {
  if (yearRaw === null || yearRaw === undefined || yearRaw === '') {
    var fy = parseInt(fallbackYear, 10);
    return isNaN(fy) ? new Date().getFullYear() : (fy < 100 ? 2000 + fy : fy);
  }
  var y = parseInt(String(yearRaw).replace(/[^0-9]/g, ''), 10);
  if (isNaN(y)) {
    var fb = parseInt(fallbackYear, 10);
    return isNaN(fb) ? new Date().getFullYear() : (fb < 100 ? 2000 + fb : fb);
  }
  return y < 100 ? 2000 + y : y;
}

function makeDateFromParts_(dayRaw, monthRaw, yearRaw, fallbackYear) {
  var day = parseInt(dayRaw, 10);
  var monKey = normalizeMonthKey_(monthRaw).replace(/[^A-Z]/g, '');
  var month = MONTHS_ID[monKey];
  var year = normalizeYearNumber_(yearRaw, fallbackYear);
  if (month === undefined || isNaN(day) || isNaN(year) || day < 1 || day > 31) return null;

  // Gunakan pukul 12.00 agar tanggal tidak bergeser akibat DST/timezone,
  // lalu validasi kembali untuk menolak tanggal mustahil seperti 31 Februari.
  var date = new Date(year, month, day, 12, 0, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) return null;

  return date;
}

function parseDateFlexible_(val, fallbackYear) {
  if (val instanceof Date && !isNaN(val.getTime())) return val;
  if (typeof val === 'number' && val > 20000 && val < 80000) {
    return new Date(Math.round((val - 25569) * 86400 * 1000));
  }

  var raw = normalizeSpaces_(val);
  if (!raw) return null;

  // Rapikan koma dan titik setelah singkatan bulan: "4 Jan.", "4 Jan, 2026".
  raw = raw.replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim();

  // Format Indonesia/teks: 4 Jan, 04 Januari 2026, 4-Jan-26, Jan 4 2026.
  var m = raw.match(/^(\d{1,2})\s*(?:[-\/\s])\s*([A-Za-zÀ-ÿ]+)\.?\s*(\d{2,4})?$/i);
  if (m) return makeDateFromParts_(m[1], m[2], m[3] || fallbackYear, fallbackYear);

  m = raw.match(/^([A-Za-zÀ-ÿ]+)\.?\s+(\d{1,2})(?:\s+(\d{2,4}))?$/i);
  if (m) return makeDateFromParts_(m[2], m[1], m[3] || fallbackYear, fallbackYear);

  // Format numerik: 4/1, 04-01-2026, 4.1.26. Tahun boleh kosong
  // dan akan mengikuti tahun kartu/fallbackYear.
  m = raw.match(/^(\d{1,2})\s*[-\/.]\s*(\d{1,2})(?:\s*[-\/.]\s*(\d{2,4}))?$/);
  if (m) {
    var numericMonth = parseInt(m[2], 10);
    if (numericMonth >= 1 && numericMonth <= 12) {
      return makeDateFromParts_(m[1], MONTH_ORDER[numericMonth - 1], m[3] || fallbackYear, fallbackYear);
    }
  }

  // Format ISO yang lazim keluar dari input date atau integrasi lain.
  m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    var isoMonth = parseInt(m[2], 10);
    if (isoMonth >= 1 && isoMonth <= 12) {
      return makeDateFromParts_(m[3], MONTH_ORDER[isoMonth - 1], m[1], fallbackYear);
    }
  }

  return null;
}

function normalizeMonthName_(value, dateObj) {
  var raw = normalizeMonthKey_(value);
  if (raw && MONTHS_ID[raw] !== undefined) return MONTH_ORDER[MONTHS_ID[raw]];

  var maybeNum = parseInt(String(value || '').replace(/[^0-9]/g, ''), 10);
  if (!isNaN(maybeNum) && maybeNum >= 1 && maybeNum <= 12) return MONTH_ORDER[maybeNum - 1];

  if (dateObj instanceof Date && !isNaN(dateObj.getTime())) return MONTH_ORDER[dateObj.getMonth()];
  return '';
}

function normalizeYear_(value, dateObj) {
  var y = parseInt(String(value || '').replace(/[^0-9]/g, ''), 10);
  if (!isNaN(y)) return y < 100 ? 2000 + y : y;
  if (dateObj instanceof Date && !isNaN(dateObj.getTime())) return dateObj.getFullYear();
  return '';
}

function formatDateForSheet_(val, fallbackYear) {
  var d = parseDateFlexible_(val, fallbackYear);
  if (d) return Utilities.formatDate(d, getTimeZone_(), 'dd MMM yyyy');
  return normalizeSpaces_(val);
}

function getTimeZone_() {
  return Session.getScriptTimeZone() || 'Asia/Jakarta';
}

function extractEventDate_(text, fallbackDate, fallbackYear) {
  var clean = normalizeSpaces_(text);
  if (!clean) return '';
  var matches = [];
  var regex = /(\d{1,2})\s*[-\/\s]\s*(JANUARI|JAN|FEBRUARI|FEB|MARET|MAR|APRIL|APR|MEI|JUNI|JUN|JULI|JUL|AGUSTUS|AGU|AGT|SEPTEMBER|SEPT|SEP|OKTOBER|OKT|NOVEMBER|NOV|DESEMBER|DES)\.?\s*(\d{2,4})?/ig;
  var m;
  while ((m = regex.exec(clean)) !== null) matches.push(m);
  if (matches.length === 0) return '';

  var chosen = matches[0];
  var bestScore = -1;
  for (var i = 0; i < matches.length; i++) {
    var match = matches[i];
    var idx = match.index;
    var before = clean.substring(Math.max(0, idx - 42), idx).toUpperCase();
    var after = clean.substring(idx, Math.min(clean.length, idx + 26)).toUpperCase();
    var context = before + ' ' + after;
    var lastOpenParen = clean.lastIndexOf('(', idx);
    var lastCloseParen = clean.lastIndexOf(')', idx);
    var insideParenthesis = lastOpenParen > lastCloseParen;
    var score = 0;
    if (insideParenthesis) score += 80;
    if (/\b(TGL|TANGGAL|EVENT|ACARA|PADA)\b/.test(before)) score += 70;
    if (/\b(DP|PELUNASAN|MODEL|HAIRDO|CONTENT|ASSISTANT|ASISTEN|MUA|VIP|CLASS|PORTOFOLIO)\b/.test(context)) score += 50;
    if (match[3]) score += 10;
    if (score > bestScore || (score === bestScore && idx > chosen.index)) {
      chosen = match;
      bestScore = score;
    }
  }

  var fallback = fallbackYear || inferYearFromDate_(fallbackDate) || new Date().getFullYear();
  var d = makeDateFromParts_(chosen[1], chosen[2], chosen[3] || fallback, fallback);
  return d ? Utilities.formatDate(d, getTimeZone_(), 'dd MMM yyyy') : '';
}

function inferYearFromDate_(value) {
  var d = parseDateFlexible_(value, '');
  return d ? d.getFullYear() : '';
}

function formatVendorDisplayName_(value) {
  var name = normalizeSpaces_(value);
  if (!name) return '';
  if (name === name.toUpperCase()) {
    name = name.toLowerCase().replace(/(^|[\s.'\-])([a-zà-ÿ])/g, function(match, prefix, letter) {
      return prefix + letter.toUpperCase();
    });
  }
  return name;
}

function removeInlineEventDates_(value) {
  var text = normalizeSpaces_(value);
  if (!text) return '';
  var monthPattern = 'JANUARI|JAN|FEBRUARI|FEB|MARET|MAR|APRIL|APR|MEI|JUNI|JUN|JULI|JUL|AGUSTUS|AGU|AGT|SEPTEMBER|SEPT|SEP|OKTOBER|OKT|NOVEMBER|NOV|DESEMBER|DES';
  text = text.replace(new RegExp('\\b\\d{1,2}\\s*[-\\/\\s]\\s*(?:' + monthPattern + ')\\.?\\s*\\d{0,4}\\b', 'ig'), ' ');
  text = text.replace(/\b\d{1,2}\s*[-\/]\s*\d{1,2}\s*[-\/]\s*\d{2,4}\b/g, ' ');
  return normalizeSpaces_(text);
}

function extractVendorName_(deskripsi) {
  var original = normalizeSpaces_(deskripsi);
  if (!original) return '';

  var d = original;
  d = d.replace(/^\s*(DP|DOWN\s*PAYMENT|UANG\s*MUKA|PELUNASAN|LUNAS)\s+/i, '');
  d = d.replace(/^(MODEL|HAIRDO|HAIR DO|HIJAB DO|CONTENT CREATOR|KONTEN KREATOR|ASISTEN MAKE UP|ASISTEN MAKEUP|ASSISTANT MAKE UP|ASSISTANT MAKEUP|ASISSTANT MAKE UP|ASISSTANT MAKEUP|MUA)\s+/i, '');

  var cut = d.split(/[,(]/)[0].trim();
  cut = cut.replace(/^\s*(DP|DOWN\s*PAYMENT|UANG\s*MUKA|PELUNASAN|LUNAS)\s+/i, '');
  cut = cut.replace(/^(MODEL|HAIRDO|HAIR DO|HIJAB DO|CONTENT CREATOR|KONTEN KREATOR|ASISTEN MAKE UP|ASISTEN MAKEUP|ASSISTANT MAKE UP|ASSISTANT MAKEUP|ASISSTANT MAKE UP|ASISSTANT MAKEUP|MUA)\s+/i, '');
  cut = removeInlineEventDates_(cut);
  cut = cut.replace(/\b(UNTUK|UTK|TGL|TANGGAL|PADA|EVENT|ACARA)\b.*$/i, '').trim();
  cut = cut.replace(/\b(VIP\s*CLASS|VIP|CLASS|SEMI\s*VIP|EXCLUSIVE|REGULAR|PORTOFOLIO|PORTFOLIO|PORTO|RATE\s*CARD|RATE|HARGA|TOTAL|DP|PELUNASAN|LUNAS)\b.*$/i, '').trim();
  cut = cut.replace(/[\s:;\-]+$/g, '').trim();
  return formatVendorDisplayName_(cut || d || original);
}

function normalizeCategory_(value, deskripsi) {
  var raw = normalizeSpaces_(value || deskripsi).toUpperCase();
  if (/CONTENT\s*CREATOR|KONTEN\s*KREATOR/.test(raw)) return 'CONTENT CREATOR';
  if (/ASSISTANT\s*MAKE\s*UP|ASISTEN\s*MAKE\s*UP|ASISSTANT\s*MAKE\s*UP|\bMUA\b/.test(raw)) return 'ASISTEN MAKE UP';
  if (/HIJAB\s*DO|HIJABDO/.test(raw)) return 'HIJAB DO';
  if (/HAIR\s*DO|HAIRDO/.test(raw)) return 'HAIRDO';
  if (/MODEL/.test(raw)) return 'MODEL';
  return normalizeSpaces_(value) || 'MANUAL';
}

function resolveMonthYear_(bulanInput, tahunInput, tanggalEvent, tanggalTransaksi) {
  var eventDate = parseDateFlexible_(tanggalEvent, tahunInput);
  var trxDate = parseDateFlexible_(tanggalTransaksi, tahunInput);
  var sourceDate = eventDate || trxDate;
  var bulan = sourceDate ? MONTH_ORDER[sourceDate.getMonth()] : normalizeMonthName_(bulanInput, null);
  var tahun = sourceDate ? sourceDate.getFullYear() : normalizeYear_(tahunInput, null);

  if (!bulan) bulan = normalizeMonthName_(bulanInput, new Date()) || MONTH_ORDER[new Date().getMonth()];
  if (!tahun) tahun = normalizeYear_(tahunInput, new Date()) || new Date().getFullYear();
  return { bulan: bulan, tahun: tahun };
}

function inferTotalRateFromPayments_(totalRate, dpDibayar, totalUangPelunasan) {
  var rate = Math.max(parseAmount_(totalRate), 0);
  var dp = Math.max(parseAmount_(dpDibayar), 0);
  var pelunasan = Math.max(parseAmount_(totalUangPelunasan), 0);
  var totalTercatat = dp + pelunasan;
  if (dp > 0 && pelunasan > 0 && totalTercatat > 0 && (rate <= 0 || rate < totalTercatat)) return totalTercatat;
  return rate;
}

function isAutoLunasNote_(catatan) {
  var c = normalizeSpaces_(catatan).toUpperCase();
  return c === AUTO_LUNAS_NOTE.toUpperCase() || c === 'KETERANGAN: SUDAH LUNAS. TIDAK ADA SISA PELUNASAN.';
}

function applyLunasNote_(status, catatan) {
  var c = normalizeSpaces_(catatan);
  // Catatan lunas otomatis tidak lagi dibuat atau disimpan ulang.
  // Catatan manual tetap dipertahankan.
  if (isAutoLunasNote_(c)) return '';
  return c;
}

function calculateSettlement_(dpDibayar, totalRate, diabaikan, catatan, tanggalPelunasan, totalUangPelunasan) {
  var dp = Math.max(parseAmount_(dpDibayar), 0);
  var tanggal = normalizeSpaces_(tanggalPelunasan);
  var pelunasan = Math.max(parseAmount_(totalUangPelunasan), 0);
  var rate = inferTotalRateFromPayments_(totalRate, dp, pelunasan);
  var sisaSetelahDp = Math.max(rate - dp, 0);

  if (!diabaikan && tanggal && pelunasan <= 0 && sisaSetelahDp > 0) {
    pelunasan = sisaSetelahDp;
  }

  var sisaBerjalan = Math.max(sisaSetelahDp - pelunasan, 0);
  var status;
  diabaikan = false;
  if (rate <= 0) status = 'PERLU DIISI';
  else if (sisaSetelahDp <= 0 || sisaBerjalan <= 0) status = 'LUNAS';
  else status = 'BELUM LUNAS';

  return {
    dpDibayar: dp,
    totalRate: rate,
    sisaSetelahDp: sisaSetelahDp,
    sisaSebelumPelunasan: sisaSetelahDp,
    sisa: status === 'LUNAS' ? 0 : sisaBerjalan,
    tanggalPelunasan: tanggal,
    totalUangPelunasan: pelunasan,
    totalTerbayar: dp + pelunasan,
    status: status,
    catatan: applyLunasNote_(status, catatan || '')
  };
}

function buildRiwayatPembayaran_(tanggalDp, dpDibayar, tanggalPelunasan, totalUangPelunasan) {
  var history = [];
  var dp = Math.max(parseAmount_(dpDibayar), 0);
  var pelunasan = Math.max(parseAmount_(totalUangPelunasan), 0);
  if (dp > 0) {
    history.push({ tipe: 'DP', label: 'DP Dibayar', tanggal: normalizeSpaces_(tanggalDp), nominal: dp });
  }
  if (pelunasan > 0 || normalizeSpaces_(tanggalPelunasan)) {
    history.push({ tipe: 'PELUNASAN', label: 'Pelunasan', tanggal: normalizeSpaces_(tanggalPelunasan), nominal: pelunasan });
  }
  return history;
}

// ----------------------------- DATA MAPPING ---------------------------------

function rowToDashboardItem_(row) {
  var dp = parseAmount_(row[9]);
  var rate = parseAmount_(row[10]);
  var tanggalDp = row[12] instanceof Date ? Utilities.formatDate(row[12], getTimeZone_(), 'dd MMM yyyy') : normalizeSpaces_(row[12]);
  var tanggalPelunasan = row[13] instanceof Date ? Utilities.formatDate(row[13], getTimeZone_(), 'dd MMM yyyy') : normalizeSpaces_(row[13]);
  var totalUangPelunasan = parseAmount_(row[14]);
  var rawStatus = normalizeSpaces_(row[15] || 'PERLU DIISI').toUpperCase();
  var itemTahun = normalizeYear_(row[2], null) || normalizeSpaces_(row[2]);
  var itemTanggalEvent = row[7] instanceof Date ? Utilities.formatDate(row[7], getTimeZone_(), 'dd MMM yyyy') : normalizeSpaces_(row[7]);
  var itemDeskripsi = normalizeSpaces_(row[6]);
  var itemNamaVendor = normalizeSpaces_(row[8]) || extractVendorName_(itemDeskripsi);
  var itemJudulKartuVendor = normalizeSpaces_(row[22]);
  var settlement = calculateSettlement_(dp, rate, false, row[16], tanggalPelunasan, totalUangPelunasan);
  var my = resolveMonthYear_(row[1], row[2], itemTanggalEvent, row[3]);

  return {
    id: normalizeSpaces_(row[0]),
    bulan: my.bulan,
    tahun: my.tahun,
    tanggalTransaksi: row[3] instanceof Date ? Utilities.formatDate(row[3], getTimeZone_(), 'dd MMM yyyy') : normalizeSpaces_(row[3]),
    kategori: normalizeCategory_(row[4], itemDeskripsi),
    grup: normalizeSpaces_(row[5]),
    deskripsi: itemDeskripsi,
    tanggalEvent: itemTanggalEvent,
    namaVendor: itemNamaVendor,
    dpDibayar: settlement.dpDibayar,
    totalRate: settlement.totalRate,
    sisa: settlement.sisa,
    sisaSetelahDp: settlement.sisaSetelahDp,
    sisaSebelumPelunasan: settlement.sisaSebelumPelunasan,
    totalTerbayar: settlement.totalTerbayar,
    tanggalDp: tanggalDp,
    tanggalPelunasan: settlement.tanggalPelunasan,
    totalUangPelunasan: settlement.totalUangPelunasan,
    riwayatPembayaran: buildRiwayatPembayaran_(tanggalDp, settlement.dpDibayar, settlement.tanggalPelunasan, settlement.totalUangPelunasan),
    status: settlement.status,
    catatan: settlement.catatan,
    lastUpdate: row[17] instanceof Date ? row[17].toISOString() : normalizeSpaces_(row[17]),
    linkTransaksi: normalizeLink_(row[18]),
    linkDp: normalizeLink_(row[19]),
    linkPelunasan: normalizeLink_(row[20]),
    paymentMethod: normalizeSpaces_(row[21]) || 'Transfer Bank BCA',
    judulKartuVendor: itemJudulKartuVendor
  };
}

function itemToPelunasanRow_(item, existingId) {
  item = item || {};
  var now = new Date();
  var tanggalTransaksi = formatDateForSheet_(item.tanggalTransaksi, item.tahun) || Utilities.formatDate(now, getTimeZone_(), 'dd MMM yyyy');
  var tanggalEventRaw = normalizeSpaces_(item.tanggalEvent) || extractEventDate_(item.deskripsi, tanggalTransaksi, item.tahun);
  var tanggalEvent = formatDateForSheet_(tanggalEventRaw, item.tahun) || tanggalEventRaw;
  var monthYear = resolveMonthYear_(item.bulan, item.tahun, tanggalEvent, tanggalTransaksi);
  var tanggalDpRaw = normalizeSpaces_(item.tanggalDp);
  var tanggalDp = tanggalDpRaw ? (formatDateForSheet_(tanggalDpRaw, monthYear.tahun) || tanggalDpRaw) : '';
  var tanggalPelunasan = formatDateForSheet_(item.tanggalPelunasan, monthYear.tahun) || normalizeSpaces_(item.tanggalPelunasan);
  var deskripsi = normalizeSpaces_(item.deskripsi);
  var judulKartuVendor = normalizeSpaces_(item.judulKartuVendor || item.judulKartu || item.cardTitle);
  var namaVendor = normalizeSpaces_(item.namaVendor) || extractVendorName_(deskripsi);
  var kategori = normalizeCategory_(item.kategori, deskripsi);
  var grup = normalizeSpaces_(item.grup) || kategori;
  var diabaikan = false;
  var settlement = calculateSettlement_(item.dpDibayar, item.totalRate, diabaikan, item.catatan, tanggalPelunasan, item.totalUangPelunasan);

  return [
    existingId || normalizeSpaces_(item.id) || makeManualId_(),
    monthYear.bulan,
    monthYear.tahun,
    tanggalTransaksi,
    kategori,
    grup,
    deskripsi || (kategori + (namaVendor ? (' ' + namaVendor) : '')),
    tanggalEvent,
    namaVendor,
    settlement.dpDibayar,
    settlement.totalRate,
    settlement.sisa,
    tanggalDp,
    settlement.tanggalPelunasan,
    settlement.totalUangPelunasan,
    settlement.status,
    settlement.catatan,
    now,
    normalizeLink_(item.linkTransaksi),
    normalizeLink_(item.linkDp),
    normalizeLink_(item.linkPelunasan),
    normalizeSpaces_(item.paymentMethod) || 'Transfer Bank BCA',
    judulKartuVendor
  ];
}

function makeManualId_() {
  return 'MANUAL-' + Utilities.formatDate(new Date(), getTimeZone_(), 'yyyyMMdd-HHmmss') + '-' + makeHash_(Utilities.getUuid()).substring(0, 6).toUpperCase();
}

function makeHash_(raw) {
  var digestBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(raw || ''), Utilities.Charset.UTF_8);
  var out = '';
  for (var i = 0; i < digestBytes.length; i++) {
    var v = digestBytes[i];
    if (v < 0) v += 256;
    var hex = v.toString(16);
    out += hex.length === 1 ? '0' + hex : hex;
  }
  return out;
}

function sortItemsByEventDate_(items) {
  items = items || [];
  return items.sort(function(a, b) {
    var ad = parseDateFlexible_(a.tanggalEvent, a.tahun) || parseDateFlexible_(a.tanggalTransaksi, a.tahun) || new Date(9999, 11, 31);
    var bd = parseDateFlexible_(b.tanggalEvent, b.tahun) || parseDateFlexible_(b.tanggalTransaksi, b.tahun) || new Date(9999, 11, 31);
    if (ad.getTime() !== bd.getTime()) return ad.getTime() - bd.getTime();
    return normalizeSpaces_(a.namaVendor).localeCompare(normalizeSpaces_(b.namaVendor), 'id-ID');
  });
}

// ----------------------------- API DASHBOARD --------------------------------

function getDashboardData() {
  return getDashboardDataFast(false);
}

function getDashboardDataFast(forceRefresh) {
  forceRefresh = forceRefresh === true;
  var cache = null;
  var cacheKey = dashboardCacheKey_();

  if (!forceRefresh) {
    try {
      cache = CacheService.getScriptCache();
      var cached = cache.get(cacheKey);
      if (cached) {
        var cachedPayload = JSON.parse(cached);
        if (cachedPayload && cachedPayload.items) {
          cachedPayload.meta = cachedPayload.meta || {};
          cachedPayload.meta.fromCache = true;
          cachedPayload.meta.fastMode = true;
          cachedPayload.meta.manualMode = true;
          return cachedPayload;
        }
      }
    } catch (err) {}
  }

  var payload = buildDashboardDataFromPelunasan_();
  try {
    if (cache) cache.put(cacheKey, JSON.stringify(payload), 120);
  } catch (err2) {}
  return payload;
}

function buildDashboardDataFromPelunasan_() {
  var syncError = '';
  var sheet = null;
  try {
    sheet = ensurePelunasanSheet_();
  } catch (err) {
    syncError = err && err.message ? err.message : String(err);
  }

  var items = [];
  if (sheet && sheet.getLastRow() >= 2) {
    var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, PELUNASAN_HEADERS.length).getValues();
    for (var i = 0; i < values.length; i++) {
      if (!values[i][0]) continue;
      items.push(rowToDashboardItem_(values[i]));
    }
  }

  return {
    items: sortItemsByEventDate_(items),
    meta: {
      source: 'Pelunasan',
      manualMode: true,
      transaksiAutoImport: false,
      addedDuringLoad: 0,
      syncError: syncError,
      generatedAt: new Date().toISOString(),
      fastMode: true,
      fromCache: false,
      note: MANUAL_MODE_NOTE
    }
  };
}

function refreshDashboardFromSheet() {
  try {
    ensurePelunasanSheet_();
    clearDashboardCache_();
    var payload = getDashboardDataFast(true);
    payload.success = true;
    return payload;
  } catch (err) {
    return { success: false, items: [], meta: {}, error: err && err.message ? err.message : String(err) };
  }
}

function createItem(item) {
  item = item || {};
  if (normalizeSpaces_(item.id)) {
    return { success: false, error: 'Buat Baru tidak menerima ID lama. Gunakan tombol Simpan di kartu untuk update.' };
  }

  if (!normalizeSpaces_(item.namaVendor) && !normalizeSpaces_(item.deskripsi) && !normalizeSpaces_(item.judulKartuVendor || item.judulKartu || item.cardTitle)) {
    return { success: false, error: 'Isi minimal Nama Vendor / Model, Deskripsi, atau Judul Kartu Vendor.' };
  }

  var sheet = ensurePelunasanSheet_();
  var outputRow = itemToPelunasanRow_(item, makeManualId_());
  sheet.appendRow(outputRow);
  var rowNum = sheet.getLastRow();
  formatMoneyColumns_(sheet, rowNum, 1);
  clearDashboardCache_();

  var finalItem = rowToDashboardItem_(outputRow);
  return {
    success: true,
    action: 'create',
    createdNew: true,
    item: finalItem,
    id: finalItem.id,
    sisa: finalItem.sisa,
    tanggalPelunasan: finalItem.tanggalPelunasan,
    totalUangPelunasan: finalItem.totalUangPelunasan,
    status: finalItem.status,
    catatan: finalItem.catatan,
    lastUpdate: finalItem.lastUpdate
  };
}

function saveItem(item) {
  item = item || {};
  var id = normalizeSpaces_(item.id);
  if (!id) return { success: false, error: 'ID item tidak valid. Simpan kartu tidak boleh membuat item baru.' };

  var sheet = ensurePelunasanSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: false, error: 'Sheet Pelunasan masih kosong. Tidak ada item yang bisa di-update.' };

  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      var rowNum = i + 2;
      var outputRow = itemToPelunasanRow_(item, id);
      sheet.getRange(rowNum, 1, 1, PELUNASAN_HEADERS.length).setValues([outputRow]);
      formatMoneyColumns_(sheet, rowNum, 1);
      clearDashboardCache_();
      var finalItem = rowToDashboardItem_(outputRow);
      return {
        success: true,
        action: 'update',
        createdNew: false,
        item: finalItem,
        sisa: finalItem.sisa,
        tanggalPelunasan: finalItem.tanggalPelunasan,
        totalUangPelunasan: finalItem.totalUangPelunasan,
        status: finalItem.status,
        catatan: finalItem.catatan,
        lastUpdate: finalItem.lastUpdate
      };
    }
  }

  return { success: false, error: 'Item dengan ID tersebut tidak ditemukan di sheet Pelunasan. Tidak ada item baru yang dibuat.' };
}

function deleteItem(id) {
  id = normalizeSpaces_(id);
  if (!id) return { success: false, error: 'ID item tidak valid.' };

  var sheet = ensurePelunasanSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return { success: false, error: 'Sheet Pelunasan masih kosong.' };

  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      sheet.deleteRow(i + 2);
      clearDashboardCache_();
      return { success: true, deletedId: id };
    }
  }
  return { success: false, error: 'Item tidak ditemukan di sheet Pelunasan.' };
}


// ----------------------------- INVOICE PDF ----------------------------------
// Mesin PDF mandiri. Tidak membuat Google Docs, tidak memakai DriveApp,
// tidak membuat file sementara, dan tidak membutuhkan scope Drive/Docs.

function findPelunasanItemById_(id) {
  id = normalizeSpaces_(id);
  if (!id) return null;

  var sheet = ensurePelunasanSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      var row = sheet.getRange(i + 2, 1, 1, PELUNASAN_HEADERS.length).getValues()[0];
      return rowToDashboardItem_(row);
    }
  }
  return null;
}

function invoiceCurrency_(value) {
  var amount = Math.round(Math.max(parseAmount_(value), 0));
  return 'Rp' + amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function sanitizeInvoiceFileName_(value) {
  var clean = invoiceAscii_(value || 'Vendor')
    .replace(/[\\\/:*?"<>|#%{}~&]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/-+/g, '-')
    .replace(/^[-.\s]+|[-.\s]+$/g, '');
  return clean || 'Vendor';
}

function invoiceAscii_(value) {
  var text = normalizeSpaces_(value);
  try {
    if (text.normalize) text = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  } catch (err) {}
  return text
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E]/g, '?');
}

function invoicePdfEscape_(value) {
  return invoiceAscii_(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function invoicePdfNumber_(value) {
  var n = Number(value);
  if (!isFinite(n)) n = 0;
  return String(Math.round(n * 100) / 100);
}

function invoicePdfTextWidth_(value, fontSize, bold) {
  var text = invoiceAscii_(value);
  var factor = bold ? 0.56 : 0.51;
  var width = 0;
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (ch === ' ') width += fontSize * 0.25;
    else if (/[MW@#%&]/.test(ch)) width += fontSize * 0.78;
    else if (/[ilI1.,'`]/.test(ch)) width += fontSize * 0.28;
    else width += fontSize * factor;
  }
  return width;
}

function invoiceWrapText_(value, maxWidth, fontSize, bold, maxLines) {
  var text = invoiceAscii_(value) || '-';
  var paragraphs = text.split(/\r?\n/);
  var lines = [];

  for (var p = 0; p < paragraphs.length; p++) {
    var words = normalizeSpaces_(paragraphs[p]).split(' ');
    var current = '';
    for (var w = 0; w < words.length; w++) {
      var word = words[w];
      if (!word) continue;
      var candidate = current ? current + ' ' + word : word;
      if (invoicePdfTextWidth_(candidate, fontSize, bold) <= maxWidth) {
        current = candidate;
        continue;
      }
      if (current) lines.push(current);
      current = '';
      if (invoicePdfTextWidth_(word, fontSize, bold) <= maxWidth) {
        current = word;
        continue;
      }
      var part = '';
      for (var c = 0; c < word.length; c++) {
        var nextPart = part + word.charAt(c);
        if (invoicePdfTextWidth_(nextPart, fontSize, bold) > maxWidth && part) {
          lines.push(part);
          part = word.charAt(c);
        } else {
          part = nextPart;
        }
      }
      current = part;
    }
    if (current) lines.push(current);
  }

  maxLines = Math.max(parseInt(maxLines, 10) || lines.length, 1);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    var last = lines[maxLines - 1];
    while (last && invoicePdfTextWidth_(last + '...', fontSize, bold) > maxWidth) {
      last = last.substring(0, last.length - 1);
    }
    lines[maxLines - 1] = (last || '') + '...';
  }
  return lines.length ? lines : ['-'];
}

function invoiceIsSystemNote_(value) {
  var raw = normalizeSpaces_(value);
  if (!raw) return true;
  if (isAutoLunasNote_(raw)) return true;
  var upper = raw.toUpperCase();
  if (/^DIBUAT MANUAL DARI DASHBOARD PADA\b/.test(upper)) return true;
  if (/^MODE MANUAL AKTIF\b/.test(upper)) return true;
  return false;
}

function invoiceFormatManualNote_(value) {
  if (invoiceIsSystemNote_(value)) return '';
  var text = String(value === null || value === undefined ? '' : value)
    .replace(/\r?\n+/g, '. ')
    .replace(/\s*[;|]+\s*/g, '. ')
    .replace(/^\s*(catatan|note)\s*[:\-.]?\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return '';
  text = text
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([,.;:!?])(?=\S)/g, '$1 ')
    .replace(/\bDP\b/gi, 'DP')
    .replace(/\bH\s*-\s*(\d+)\b/gi, 'H-$1')
    .replace(/\bRp\s*/gi, 'Rp')
    .replace(/\bfull\s+payment\b/gi, 'Full Payment');
  text = text.charAt(0).toUpperCase() + text.slice(1);
  text = text.replace(/(^|[.!?]\s+)([a-z])/g, function(match, prefix, letter) {
    return prefix + letter.toUpperCase();
  });
  if (!/[.!?]$/.test(text)) text += '.';
  return text;
}

function invoiceRgb_(hex) {
  var clean = String(hex || '#000000').replace('#', '');
  if (clean.length === 3) clean = clean.replace(/(.)/g, '$1$1');
  var r = parseInt(clean.substring(0, 2), 16) || 0;
  var g = parseInt(clean.substring(2, 4), 16) || 0;
  var b = parseInt(clean.substring(4, 6), 16) || 0;
  return [r / 255, g / 255, b / 255].map(function(v) { return invoicePdfNumber_(v); }).join(' ');
}

function invoicePad10_(value) {
  var s = String(value);
  while (s.length < 10) s = '0' + s;
  return s;
}

function invoiceDisplayDate_(value) {
  var raw = normalizeSpaces_(value);
  if (!raw) return '';

  var months = {
    'JAN':'January', 'JANUARY':'January', 'JANUARI':'January',
    'FEB':'February', 'FEBRUARY':'February', 'FEBRUARI':'February',
    'MAR':'March', 'MARCH':'March', 'MARET':'March',
    'APR':'April', 'APRIL':'April',
    'MAY':'May', 'MEI':'May',
    'JUN':'June', 'JUNE':'June', 'JUNI':'June',
    'JUL':'July', 'JULY':'July', 'JULI':'July',
    'AUG':'August', 'AGU':'August', 'AGT':'August', 'AUGUST':'August', 'AGUSTUS':'August',
    'SEP':'September', 'SEPT':'September', 'SEPTEMBER':'September',
    'OCT':'October', 'OKT':'October', 'OCTOBER':'October', 'OKTOBER':'October',
    'NOV':'November', 'NOVEMBER':'November',
    'DEC':'December', 'DES':'December', 'DECEMBER':'December', 'DESEMBER':'December'
  };

  var numeric = raw.match(/^(\d{1,2})\s*[\/-]\s*(\d{1,2})\s*[\/-]\s*(\d{2,4})$/);
  if (numeric) {
    var monthIndex = parseInt(numeric[2], 10) - 1;
    var monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var year = numeric[3].length === 2 ? '20' + numeric[3] : numeric[3];
    if (monthIndex >= 0 && monthIndex < 12) return parseInt(numeric[1], 10) + ' ' + monthNames[monthIndex] + ' ' + year;
  }

  var named = raw.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ.]+)\s+(\d{2,4})$/);
  if (named) {
    var key = named[2].replace(/\./g, '').toUpperCase();
    var displayMonth = months[key];
    var displayYear = named[3].length === 2 ? '20' + named[3] : named[3];
    if (displayMonth) return parseInt(named[1], 10) + ' ' + displayMonth + ' ' + displayYear;
  }

  var fallbackMonths = {
    'JANUARI':'January', 'FEBRUARI':'February', 'MARET':'March', 'APRIL':'April',
    'MEI':'May', 'JUNI':'June', 'JULI':'July', 'AGUSTUS':'August',
    'SEPTEMBER':'September', 'OKTOBER':'October', 'NOVEMBER':'November', 'DESEMBER':'December'
  };
  return raw.replace(/\b(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\b/gi, function(month) {
    return fallbackMonths[month.toUpperCase()] || month;
  });
}


function invoiceItemTitleCase_(value) {
  var raw = normalizeSpaces_(value);
  if (!raw) return '';
  var upperWords = {
    'VIP':true, 'MUA':true, 'DP':true, 'MC':true, 'WO':true, 'SPG':true,
    'HD':true, 'PIC':true, 'H-1':true, 'H+1':true
  };
  return raw.split(/(\s+)/).map(function(token) {
    if (/^\s+$/.test(token)) return token;
    var core = token.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '').toUpperCase();
    if (upperWords[core]) return token.toUpperCase();
    return token.toLowerCase().replace(/(^|[-\/])([a-z])/g, function(match, prefix, letter) {
      return prefix + letter.toUpperCase();
    });
  }).join('');
}

function invoiceSplitItemActivities_(text) {
  var clean = normalizeSpaces_(text).replace(/^[:\-\s]+/, '').replace(/[:\s]+$/, '');
  if (!clean) return [];
  var parts;
  if (/(^|\s)-\s+/.test(clean)) {
    parts = clean.split(/(?:^|\s)-\s+/);
  } else {
    parts = [clean];
  }
  var out = [];
  parts.forEach(function(part) {
    part = normalizeSpaces_(part).replace(/^[:\-\s]+/, '').replace(/[:\s]+$/, '');
    if (part) out.push('- ' + invoiceItemTitleCase_(part));
  });
  return out;
}

function invoiceItemDateSortValue_(day, month, year) {
  var map = {
    'JAN':0, 'JANUARY':0, 'JANUARI':0,
    'FEB':1, 'FEBRUARY':1, 'FEBRUARI':1,
    'MAR':2, 'MARCH':2, 'MARET':2,
    'APR':3, 'APRIL':3,
    'MAY':4, 'MEI':4,
    'JUN':5, 'JUNE':5, 'JUNI':5,
    'JUL':6, 'JULY':6, 'JULI':6,
    'AUG':7, 'AGU':7, 'AGT':7, 'AUGUST':7, 'AGUSTUS':7,
    'SEP':8, 'SEPT':8, 'SEPTEMBER':8,
    'OCT':9, 'OKT':9, 'OCTOBER':9, 'OKTOBER':9,
    'NOV':10, 'NOVEMBER':10,
    'DEC':11, 'DES':11, 'DECEMBER':11, 'DESEMBER':11
  };
  var y = parseInt(year, 10);
  if (y < 100) y += 2000;
  var m = map[String(month || '').replace(/\./g, '').toUpperCase()];
  var d = parseInt(day, 10);
  if (isNaN(y) || m === undefined || isNaN(d)) return Number.MAX_SAFE_INTEGER;
  return new Date(y, m, d).getTime();
}

function invoiceBuildStructuredItemBlocks_(value) {
  var raw = normalizeSpaces_(value);
  if (!raw) return [{ kind:'normal', text:'-' }];

  var monthPattern = 'JANUARI|JAN|FEBRUARI|FEB|MARET|MAR|APRIL|APR|MEI|JUNI|JUN|JULI|JUL|AGUSTUS|AGU|AGT|SEPTEMBER|SEPT|SEP|OKTOBER|OKT|NOVEMBER|NOV|DESEMBER|DES';
  var dateRegex = new RegExp('(\\d{1,2})\\s+(' + monthPattern + ')\\s+(\\d{2,4})\\s*:?', 'ig');
  var matches = [];
  var match;
  while ((match = dateRegex.exec(raw)) !== null) {
    matches.push({
      index: match.index,
      end: dateRegex.lastIndex,
      day: match[1],
      month: match[2],
      year: match[3]
    });
  }

  if (!matches.length) return [{ kind:'normal', text:raw }];

  var blocks = [];
  var prefix = normalizeSpaces_(raw.substring(0, matches[0].index))
    .replace(/\bDARI\s+TANGGAL\b\s*:?\s*$/i, '')
    .replace(/[:\-\s]+$/g, '');
  if (prefix) blocks.push({ kind:'title', text:invoiceItemTitleCase_(prefix) });

  var groups = matches.map(function(info, idx) {
    var nextIndex = idx + 1 < matches.length ? matches[idx + 1].index : raw.length;
    return {
      originalIndex: idx,
      sortValue: invoiceItemDateSortValue_(info.day, info.month, info.year),
      dateText: invoiceDisplayDate_(info.day + ' ' + info.month + ' ' + info.year),
      activities: invoiceSplitItemActivities_(raw.substring(info.end, nextIndex))
    };
  }).sort(function(a, b) {
    if (a.sortValue !== b.sortValue) return a.sortValue - b.sortValue;
    return a.originalIndex - b.originalIndex;
  });

  groups.forEach(function(group) {
    blocks.push({ kind:'date', text:group.dateText });
    if (group.activities.length) {
      group.activities.forEach(function(activity) {
        blocks.push({ kind:'bullet', text:activity });
      });
    }
  });

  return blocks.length ? blocks : [{ kind:'normal', text:raw }];
}

function invoiceBuildItemRenderLines_(value, maxWidth) {
  var blocks = invoiceBuildStructuredItemBlocks_(value);
  var lines = [];

  function styleFor(kind) {
    if (kind === 'title') return { indent:0, fontSize:9.5, lineHeight:12, bold:true, color:'#241C1F' };
    if (kind === 'date') return { indent:0, fontSize:9.1, lineHeight:11.7, bold:true, color:'#A56E32' };
    if (kind === 'bullet') return { indent:12, fontSize:8.8, lineHeight:10.8, bold:false, color:'#342A2D' };
    return { indent:0, fontSize:9.2, lineHeight:11.5, bold:false, color:'#342A2D' };
  }

  blocks.forEach(function(block) {
    var style = styleFor(block.kind);
    // Tidak memakai batas baris. Seluruh deskripsi harus masuk ke PDF dan
    // akan dipindahkan otomatis ke halaman berikutnya bila ruang habis.
    var wrapped = invoiceWrapText_(block.text, maxWidth - style.indent, style.fontSize, style.bold, 10000);
    wrapped.forEach(function(line) {
      lines.push({
        text: line,
        indent: style.indent,
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        bold: style.bold,
        color: style.color
      });
    });
  });

  return lines.length ? lines : [{ text:'-', indent:0, fontSize:9.2, lineHeight:11.5, bold:false, color:'#342A2D' }];
}

function invoiceItemRenderHeight_(lines) {
  var h = 0;
  for (var i = 0; i < lines.length; i++) h += lines[i].lineHeight;
  return h;
}

function invoiceTodayKey_() {
  return Utilities.formatDate(new Date(), getTimeZone_(), 'yyyyMMdd');
}

function invoiceDateKey_(value, fallbackYear) {
  var raw = normalizeSpaces_(value);
  if (!raw) return '';

  var monthMap = {
    'JAN':1, 'JANUARY':1, 'JANUARI':1,
    'FEB':2, 'FEBRUARY':2, 'FEBRUARI':2,
    'MAR':3, 'MARCH':3, 'MARET':3,
    'APR':4, 'APRIL':4,
    'MAY':5, 'MEI':5,
    'JUN':6, 'JUNE':6, 'JUNI':6,
    'JUL':7, 'JULY':7, 'JULI':7,
    'AUG':8, 'AGU':8, 'AGT':8, 'AUGUST':8, 'AGUSTUS':8,
    'SEP':9, 'SEPT':9, 'SEPTEMBER':9,
    'OCT':10, 'OKT':10, 'OCTOBER':10, 'OKTOBER':10,
    'NOV':11, 'NOVEMBER':11,
    'DEC':12, 'DES':12, 'DECEMBER':12, 'DESEMBER':12
  };

  function pad2(value) {
    var n = parseInt(value, 10);
    return n < 10 ? '0' + n : String(n);
  }

  function fullYear(value) {
    var y = parseInt(value, 10);
    if (isNaN(y)) y = parseInt(fallbackYear, 10);
    if (isNaN(y)) y = parseInt(invoiceTodayKey_().substring(0, 4), 10);
    return y < 100 ? 2000 + y : y;
  }

  var m = raw.match(/^(\d{4})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(\d{1,2})$/);
  if (m) return String(fullYear(m[1])) + pad2(m[2]) + pad2(m[3]);

  m = raw.match(/^(\d{1,2})\s*[-\/.]\s*(\d{1,2})(?:\s*[-\/.]\s*(\d{2,4}))?$/);
  if (m) return String(fullYear(m[3])) + pad2(m[2]) + pad2(m[1]);

  m = raw.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ.]+)(?:\s+(\d{2,4}))?$/);
  if (m) {
    var key = m[2].replace(/\./g, '').toUpperCase();
    if (monthMap[key]) return String(fullYear(m[3])) + pad2(monthMap[key]) + pad2(m[1]);
  }
  return '';
}

function invoiceStableToken_(value) {
  var text = String(value || 'DEAN-MANAGEMENT');
  var hash = 2166136261;
  for (var i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  var token = (hash >>> 0).toString(16).toUpperCase();
  while (token.length < 8) token = '0' + token;
  return token.substring(token.length - 6);
}

function invoiceNumber_(item) {
  item = item || {};
  var rawId = normalizeSpaces_(item.id).toUpperCase();
  var fallbackYear = item.tahun || '';
  var dateKey = invoiceDateKey_(item.tanggalPelunasan, fallbackYear);

  if (!dateKey) {
    var idDate = rawId.match(/(20\d{2})[-_]?([01]\d)[-_]?([0-3]\d)/);
    if (idDate) dateKey = idDate[1] + idDate[2] + idDate[3];
  }
  if (!dateKey) dateKey = invoiceDateKey_(item.tanggalTransaksi, fallbackYear);
  if (!dateKey) dateKey = invoiceDateKey_(item.tanggalEvent, fallbackYear);
  if (!dateKey) dateKey = invoiceTodayKey_();

  var suffixMatch = rawId.match(/([A-Z0-9]{4,10})$/);
  var suffix = suffixMatch ? suffixMatch[1] : '';
  if (!suffix || suffix === 'MANUAL') {
    suffix = invoiceStableToken_([
      rawId,
      item.namaVendor,
      item.tanggalPelunasan,
      item.tanggalEvent,
      item.totalRate
    ].join('|'));
  }
  if (suffix.length > 8) suffix = suffix.substring(suffix.length - 8);

  return 'DM/INV/' + dateKey.substring(0, 4) + '/' + dateKey.substring(4, 6) + '/' + suffix;
}

function createInvoicePdfBlob_(item, fileName) {
  item = item || {};

  var vendor = normalizeSpaces_(item.namaVendor) || 'Vendor';
  var description = String(item.deskripsi === null || item.deskripsi === undefined ? '' : item.deskripsi).trim();
  if (!description) description = normalizeSpaces_(item.kategori) || 'Jasa Vendor';

  var subtotal = Math.max(parseAmount_(item.totalRate), 0);
  var dp = Math.max(parseAmount_(item.dpDibayar), 0);
  var settlementDateRaw = invoiceDisplayDate_(item.tanggalPelunasan);
  var hasSettlementDate = !!settlementDateRaw;
  var paymentAmount = Math.max(parseAmount_(item.totalUangPelunasan), 0);
  if (paymentAmount <= 0 && hasSettlementDate) paymentAmount = Math.max(subtotal - dp, 0);

  var totalPaid = Math.max(dp + paymentAmount, 0);
  var amountDue = Math.max(subtotal - totalPaid, 0);
  var isFullySettled = subtotal > 0 && amountDue <= 0.5 && totalPaid + 0.5 >= subtotal;
  var hasDownPayment = dp > 0.5;
  var hasFinalPayment = paymentAmount > 0.5;
  var isDpAndSettlement = isFullySettled && hasDownPayment && hasFinalPayment;
  var settlementStatusTitle = isDpAndSettlement ? 'LUNAS' : 'FULL PAYMENT';
  var settlementStatusText = isDpAndSettlement
    ? 'Down payment and final settlement have been completed. No outstanding balance remains.'
    : 'Payment was completed in one full transaction. No outstanding balance remains.';
  var paymentMethod = normalizeSpaces_(item.paymentMethod) || 'Transfer Bank BCA';
  var paymentDate = settlementDateRaw || '-';
  var dpDate = invoiceDisplayDate_(item.tanggalDp) || '-';
  var downPaymentLabel = 'DOWN PAYMENT PAID' + (hasDownPayment && dpDate !== '-' ? ' - ' + dpDate : '');
  var finalPaymentLabel = 'FINAL PAYMENT' + (paymentDate !== '-' ? ' - ' + paymentDate : '');
  var activityDate = invoiceDisplayDate_(item.tanggalEvent) || '-';
  var invoiceNo = invoiceNumber_(item);
  var customNote = invoiceFormatManualNote_(item.catatan);

  var pageWidth = 595.28;
  var pageHeight = 841.89;
  var pages = [];
  var commands = null;

  function newCommandPage() {
    commands = [];
    pages.push(commands);
    return commands;
  }

  function fillRect(x, top, width, height, color) {
    commands.push('q ' + invoiceRgb_(color) + ' rg ' +
      invoicePdfNumber_(x) + ' ' + invoicePdfNumber_(pageHeight - top - height) + ' ' +
      invoicePdfNumber_(width) + ' ' + invoicePdfNumber_(height) + ' re f Q');
  }

  function strokeRect(x, top, width, height, color, lineWidth) {
    commands.push('q ' + invoiceRgb_(color) + ' RG ' + invoicePdfNumber_(lineWidth || 1) + ' w ' +
      invoicePdfNumber_(x) + ' ' + invoicePdfNumber_(pageHeight - top - height) + ' ' +
      invoicePdfNumber_(width) + ' ' + invoicePdfNumber_(height) + ' re S Q');
  }

  function drawLine(x1, top1, x2, top2, color, lineWidth) {
    commands.push('q ' + invoiceRgb_(color) + ' RG ' + invoicePdfNumber_(lineWidth || 1) + ' w ' +
      invoicePdfNumber_(x1) + ' ' + invoicePdfNumber_(pageHeight - top1) + ' m ' +
      invoicePdfNumber_(x2) + ' ' + invoicePdfNumber_(pageHeight - top2) + ' l S Q');
  }

  function drawText(value, x, top, fontSize, options) {
    options = options || {};
    var text = invoiceAscii_(value);
    var bold = options.bold === true;
    var fontName = options.fontName || (bold ? 'F2' : 'F1');
    var finalX = x;
    var width = invoicePdfTextWidth_(text, fontSize, bold);
    if (options.align === 'right') finalX = x - width;
    else if (options.align === 'center') finalX = x - width / 2;
    commands.push('BT /' + fontName + ' ' + invoicePdfNumber_(fontSize) + ' Tf ' +
      invoiceRgb_(options.color || '#241C1F') + ' rg ' +
      invoicePdfNumber_(finalX) + ' ' + invoicePdfNumber_(pageHeight - top - fontSize) +
      ' Td (' + invoicePdfEscape_(text) + ') Tj ET');
  }

  function drawWrapped(value, x, top, maxWidth, fontSize, lineHeight, options) {
    options = options || {};
    var lines = invoiceWrapText_(value, maxWidth, fontSize, options.bold === true, options.maxLines || 10000);
    for (var i = 0; i < lines.length; i++) {
      drawText(lines[i], x, top + (i * lineHeight), fontSize, options);
    }
    return lines.length;
  }

  function drawDocumentHeader(isFirstPage, sectionLabel) {
    newCommandPage();
    fillRect(0, 0, pageWidth, pageHeight, '#FFFFFF');
    fillRect(0, 0, pageWidth, 14, '#241C1F');

    drawText('Dean', 50, 36, 28, { fontName:'F3', bold:true, color:'#A56E32' });
    drawText('M A N A G E M E N T', 52, 72, 6.7, { bold:true, color:'#241C1F' });
    drawLine(52, 89, 188, 89, '#A56E32', 0.9);

    drawText('INVOICE', pageWidth - 50, 39, 18.5, {
      bold:true, color:'#A56E32', align:'right'
    });
    drawText(invoiceNo, pageWidth - 50, 70, 8.8, {
      bold:true, color:'#241C1F', align:'right'
    });
    drawLine(50, 105, pageWidth - 50, 105, '#D8C7BC', 1);

    if (isFirstPage) {
      // Settlement Date dihapus dari bagian identitas invoice.
      // Tanggal pelunasan tetap ditampilkan pada baris FINAL PAYMENT.
      drawText('ACTIVITY DATE', 50, 126, 8.2, { bold:true, color:'#7A6B70' });
      drawText(activityDate, 178, 124, 10.2, { color:'#241C1F' });

      drawText('RECIPIENT', 50, 153, 8.2, { bold:true, color:'#7A6B70' });
      drawWrapped(vendor, 178, 151, 350, 10.8, 13.5, {
        bold:true, color:'#241C1F', maxLines:3
      });

      drawText('ISSUED BY', 50, 191, 8.2, { bold:true, color:'#7A6B70' });
      drawText('Dean Management', 178, 189, 10.2, { color:'#241C1F' });
      return 221;
    }

    if (sectionLabel) {
      drawText(sectionLabel, 50, 119, 8.2, { bold:true, color:'#7A6B70' });
      return 141;
    }
    return 123;
  }

  function takeLineChunk(source, startIndex, maxHeight) {
    var out = [];
    var height = 0;
    var index = startIndex;
    while (index < source.length) {
      var nextHeight = source[index].lineHeight;
      if (out.length && height + nextHeight > maxHeight) break;
      out.push(source[index]);
      height += nextHeight;
      index++;
    }
    if (!out.length && index < source.length) {
      out.push(source[index]);
      height += source[index].lineHeight;
      index++;
    }
    return { lines:out, nextIndex:index, height:height };
  }

  function drawDescriptionTable(tableTop, lines, showAmount, continued) {
    var lineHeightTotal = invoiceItemRenderHeight_(lines);
    var bodyHeight = Math.max(64, 22 + lineHeightTotal);
    var tableWidth = pageWidth - 100;
    var amountDividerX = pageWidth - 185;

    fillRect(50, tableTop, tableWidth, 30, '#241C1F');
    drawText(continued ? 'DESCRIPTION (CONTINUED)' : 'DESCRIPTION', 64, tableTop + 9, 9, {
      bold:true, color:'#FFFFFF'
    });
    drawText('AMOUNT', pageWidth - 64, tableTop + 9, 9, {
      bold:true, color:'#FFFFFF', align:'right'
    });

    fillRect(50, tableTop + 30, tableWidth, bodyHeight, '#FBF7F4');
    strokeRect(50, tableTop, tableWidth, 30 + bodyHeight, '#D8C7BC', 0.8);
    drawLine(amountDividerX, tableTop, amountDividerX, tableTop + 30 + bodyHeight, '#D8C7BC', 0.8);

    var itemTextTop = tableTop + 43;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      drawText(line.text, 64 + line.indent, itemTextTop, line.fontSize, {
        bold:line.bold, color:line.color
      });
      itemTextTop += line.lineHeight;
    }

    var amountTop = tableTop + 30 + bodyHeight - 22;
    if (showAmount) {
      drawText(invoiceCurrency_(subtotal), pageWidth - 64, amountTop, 10.5, {
        bold:true, color:'#342A2D', align:'right'
      });
    } else {
      drawText('Continued', pageWidth - 64, amountTop, 7.5, {
        color:'#9A858C', align:'right'
      });
    }
    return tableTop + 30 + bodyHeight;
  }

  function drawPaymentSummary(top) {
    drawText('PAYMENT SUMMARY', 50, top, 8.4, { bold:true, color:'#7A6B70' });
    var boxTop = top + 17;
    var boxHeight = isFullySettled ? 189 : 145;
    fillRect(50, boxTop, pageWidth - 100, boxHeight, '#FBF7F4');
    strokeRect(50, boxTop, pageWidth - 100, boxHeight, '#D8C7BC', 0.8);

    var rows = [
      { label:'TOTAL AMOUNT', value:invoiceCurrency_(subtotal), strong:false },
      { label:downPaymentLabel, value:invoiceCurrency_(dp), strong:false },
      { label:finalPaymentLabel, value:invoiceCurrency_(paymentAmount), strong:true },
      { label:'TOTAL PAID', value:invoiceCurrency_(totalPaid), strong:true },
      { label:'BALANCE DUE', value:invoiceCurrency_(amountDue), strong:true }
    ];

    for (var i = 0; i < rows.length; i++) {
      var rowTop = boxTop + 13 + (i * 22);
      drawText(rows[i].label, 66, rowTop, 8.5, {
        bold:rows[i].strong, color:rows[i].strong ? '#241C1F' : '#7A6B70'
      });
      drawText(rows[i].value, pageWidth - 66, rowTop, rows[i].strong ? 10.2 : 9.3, {
        bold:rows[i].strong,
        color:rows[i].label === 'BALANCE DUE' && amountDue > 0 ? '#A5433C' : '#342A2D',
        align:'right'
      });
      if (i < rows.length - 1) {
        drawLine(66, rowTop + 17, pageWidth - 66, rowTop + 17, '#E9DED7', 0.5);
      }
    }

    var methodTop = boxTop + 122;
    drawText('PAYMENT METHOD', 66, methodTop, 8.2, { bold:true, color:'#7A6B70' });
    drawText(paymentMethod, pageWidth - 66, methodTop, 9.1, {
      color:'#342A2D', align:'right'
    });

    if (isFullySettled) {
      var statusTop = boxTop + 145;
      fillRect(66, statusTop, pageWidth - 132, 32, '#EAF4EC');
      strokeRect(66, statusTop, pageWidth - 132, 32, '#8DB89A', 0.75);
      drawText(settlementStatusTitle, 78, statusTop + 6, 9.4, { bold:true, color:'#3E7650' });
      drawText(settlementStatusText, 78, statusTop + 19, 7.3, { color:'#52685A' });
    }
    return boxTop + boxHeight;
  }

  function drawNoteBox(top, noteLines, continued) {
    drawText(continued ? 'NOTES (CONTINUED)' : 'NOTES', 50, top, 8.2, {
      bold:true, color:'#7A6B70'
    });
    var boxTop = top + 16;
    var boxHeight = Math.max(34, 20 + (noteLines.length * 10));
    fillRect(50, boxTop, pageWidth - 100, boxHeight, '#FBF7F4');
    strokeRect(50, boxTop, pageWidth - 100, boxHeight, '#D8C7BC', 0.65);
    for (var i = 0; i < noteLines.length; i++) {
      drawText(noteLines[i], 62, boxTop + 9 + (i * 10), 7.5, { color:'#342A2D' });
    }
    return boxTop + boxHeight;
  }

  var itemRenderLines = invoiceBuildItemRenderLines_(description, 325);
  var lineIndex = 0;
  var firstPage = true;
  var lastDescriptionBottom = 0;

  while (lineIndex < itemRenderLines.length) {
    var tableTop = drawDocumentHeader(firstPage, firstPage ? '' : 'DESCRIPTION CONTINUED');
    var maxLineHeight = 710 - (tableTop + 52);
    var chunk = takeLineChunk(itemRenderLines, lineIndex, maxLineHeight);
    var isLastDescriptionPage = chunk.nextIndex >= itemRenderLines.length;
    lastDescriptionBottom = drawDescriptionTable(
      tableTop,
      chunk.lines,
      isLastDescriptionPage,
      !firstPage
    );
    lineIndex = chunk.nextIndex;
    firstPage = false;
  }

  var summaryTop = lastDescriptionBottom + 24;
  var summaryRequiredHeight = isFullySettled ? 223 : 179;
  if (summaryTop + summaryRequiredHeight > 748) {
    summaryTop = drawDocumentHeader(false, '');
  }
  var summaryBottom = drawPaymentSummary(summaryTop);

  if (customNote) {
    var noteLines = invoiceWrapText_(customNote, pageWidth - 124, 7.5, false, 10000);
    var noteIndex = 0;
    var noteTop = summaryBottom + 20;
    var noteContinued = false;

    while (noteIndex < noteLines.length) {
      if (noteTop + 52 > 744) {
        noteTop = drawDocumentHeader(false, '');
      }
      var availableLines = Math.max(Math.floor((724 - (noteTop + 36)) / 10), 1);
      var noteChunk = noteLines.slice(noteIndex, noteIndex + availableLines);
      drawNoteBox(noteTop, noteChunk, noteContinued);
      noteIndex += noteChunk.length;
      noteContinued = true;
      if (noteIndex < noteLines.length) noteTop = 9999;
    }
  }

  // Footer dan nomor halaman ditambahkan setelah jumlah halaman final diketahui.
  var totalPages = pages.length;
  for (var p = 0; p < totalPages; p++) {
    commands = pages[p];
    drawLine(50, 770, pageWidth - 50, 770, '#D8C7BC', 0.8);
    drawText('This document was electronically generated by Dean Management.', 50, 786, 7.4, {
      color:'#7A6B70'
    });
    drawText('Page ' + (p + 1) + ' of ' + totalPages, pageWidth - 50, 786, 7.4, {
      color:'#7A6B70', align:'right'
    });
    drawText('Dean', 50, 804, 10.5, { fontName:'F3', bold:true, color:'#A56E32' });
    drawText('M A N A G E M E N T', 88, 809, 4.8, { bold:true, color:'#7A6B70' });
  }

  var pageCount = pages.length;
  var firstPageObj = 3;
  var fontRegularObj = firstPageObj + pageCount;
  var fontBoldObj = fontRegularObj + 1;
  var fontBrandObj = fontBoldObj + 1;
  var firstContentObj = fontBrandObj + 1;
  var maxObj = firstContentObj + pageCount - 1;
  var objects = [];
  var kids = [];

  for (var pi = 0; pi < pageCount; pi++) {
    kids.push((firstPageObj + pi) + ' 0 R');
  }

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pageCount + ' >>';

  for (var pageIndex = 0; pageIndex < pageCount; pageIndex++) {
    var pageObj = firstPageObj + pageIndex;
    var contentObj = firstContentObj + pageIndex;
    objects[pageObj] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
      invoicePdfNumber_(pageWidth) + ' ' + invoicePdfNumber_(pageHeight) + '] ' +
      '/Resources << /Font << /F1 ' + fontRegularObj + ' 0 R /F2 ' + fontBoldObj +
      ' 0 R /F3 ' + fontBrandObj + ' 0 R >> >> /Contents ' + contentObj + ' 0 R >>';
  }

  objects[fontRegularObj] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[fontBoldObj] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objects[fontBrandObj] = '<< /Type /Font /Subtype /Type1 /BaseFont /Times-BoldItalic /Encoding /WinAnsiEncoding >>';

  for (var contentIndex = 0; contentIndex < pageCount; contentIndex++) {
    var stream = pages[contentIndex].join('\n');
    objects[firstContentObj + contentIndex] = '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream';
  }

  var pdf = '%PDF-1.4\n%DeanManagement\n';
  var offsets = [0];
  for (var objNum = 1; objNum <= maxObj; objNum++) {
    offsets[objNum] = pdf.length;
    pdf += objNum + ' 0 obj\n' + objects[objNum] + '\nendobj\n';
  }

  var xrefOffset = pdf.length;
  pdf += 'xref\n0 ' + (maxObj + 1) + '\n0000000000 65535 f \n';
  for (var off = 1; off <= maxObj; off++) {
    pdf += invoicePad10_(offsets[off]) + ' 00000 n \n';
  }
  pdf += 'trailer\n<< /Size ' + (maxObj + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF';

  return Utilities.newBlob(pdf, 'application/pdf', fileName);
}

function generateInvoicePdf(itemId) {
  try {
    var item = findPelunasanItemById_(itemId);
    if (!item) return { success:false, error:'Data vendor tidak ditemukan di sheet Pelunasan.', code:'ITEM_NOT_FOUND' };

    // Invoice langsung tersedia setelah kartu vendor dibuat.
    // Tidak lagi menunggu status LUNAS, tanggal DP, atau tanggal pelunasan.
    var vendor = normalizeSpaces_(item.namaVendor) || 'Vendor';
    var nomorInvoice = invoiceNumber_(item);
    var fileName = 'Bukti Pembayaran - ' + sanitizeInvoiceFileName_(vendor) + ' - ' +
      sanitizeInvoiceFileName_(nomorInvoice) + '.pdf';
    var pdfBlob = createInvoicePdfBlob_(item, fileName);
    var bytes = pdfBlob.getBytes();
    if (!bytes || !bytes.length) {
      return { success:false, error:'PDF berhasil diproses tetapi tidak menghasilkan data.', code:'EMPTY_PDF' };
    }

    return {
      success:true,
      fileName:fileName,
      mimeType:'application/pdf',
      base64:Utilities.base64Encode(bytes),
      byteLength:bytes.length,
      engine:'native-pdf-no-drive'
    };
  } catch (err) {
    return {
      success:false,
      error:'Gagal membuat invoice PDF: ' + (err && err.message ? err.message : String(err)),
      code:'INVOICE_EXCEPTION'
    };
  }
}


function saveDashboardToPelunasan(payload) {
  try {
    payload = payload || {};
    var items = payload.items || [];
    var sheet = ensurePelunasanSheet_();

    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, PELUNASAN_HEADERS.length).clearContent();
    }

    if (items.length === 0) {
      clearDashboardCache_();
      return { success: true, rowCount: 0, message: 'Sheet Pelunasan sudah dikosongkan.' };
    }

    var rows = [];
    var seen = {};
    for (var i = 0; i < items.length; i++) {
      var item = items[i] || {};
      var id = normalizeSpaces_(item.id) || makeManualId_();
      if (seen[id]) id = id + '-' + (i + 1);
      seen[id] = true;
      rows.push(itemToPelunasanRow_(item, id));
    }

    sheet.getRange(2, 1, rows.length, PELUNASAN_HEADERS.length).setValues(rows);
    formatMoneyColumns_(sheet, 2, rows.length);
    clearDashboardCache_();

    return { success: true, rowCount: rows.length, message: 'Dashboard disimpan ke sheet Pelunasan.' };
  } catch (err) {
    return { success: false, rowCount: 0, error: err && err.message ? err.message : String(err) };
  }
}

// Kompatibilitas nama fungsi lama. Tidak lagi membaca sheet Transaksi.
function syncPelunasanSheet_() {
  ensurePelunasanSheet_();
  clearDashboardCache_();
  return 0;
}

function syncFromDashboard() {
  return { success: true, added: 0, manualMode: true, message: MANUAL_MODE_NOTE };
}

function syncDashboardFromTransactions() {
  return { success: true, added: 0, manualMode: true, message: 'Auto import Transaksi dinonaktifkan. Buat kartu langsung dari dashboard.' };
}