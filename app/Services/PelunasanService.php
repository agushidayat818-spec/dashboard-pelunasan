<?php

namespace App\Services;

use App\Models\Pelunasan;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

class PelunasanService
{
    private const MONTHS = [
        1 => 'JANUARI', 2 => 'FEBRUARI', 3 => 'MARET', 4 => 'APRIL',
        5 => 'MEI', 6 => 'JUNI', 7 => 'JULI', 8 => 'AGUSTUS',
        9 => 'SEPTEMBER', 10 => 'OKTOBER', 11 => 'NOVEMBER', 12 => 'DESEMBER',
    ];

    private const MONTH_ALIASES = [
        'JAN' => 1, 'JANUARY' => 1, 'JANUARI' => 1,
        'FEB' => 2, 'FEBRUARY' => 2, 'FEBRUARI' => 2,
        'MAR' => 3, 'MARCH' => 3, 'MARET' => 3,
        'APR' => 4, 'APRIL' => 4,
        'MAY' => 5, 'MEI' => 5,
        'JUN' => 6, 'JUNE' => 6, 'JUNI' => 6,
        'JUL' => 7, 'JULY' => 7, 'JULI' => 7,
        'AUG' => 8, 'AGU' => 8, 'AGT' => 8, 'AUGUST' => 8, 'AGUSTUS' => 8,
        'SEP' => 9, 'SEPT' => 9, 'SEPTEMBER' => 9,
        'OCT' => 10, 'OKT' => 10, 'OCTOBER' => 10, 'OKTOBER' => 10,
        'NOV' => 11, 'NOVEMBER' => 11,
        'DEC' => 12, 'DES' => 12, 'DECEMBER' => 12, 'DESEMBER' => 12,
    ];

    public function dashboardData(bool $forceRefresh = false): array
    {
        $key = 'dashboard-pelunasan-v1';
        if ($forceRefresh) {
            Cache::forget($key);
        }

        return Cache::remember($key, now()->addMinutes(2), function (): array {
            $items = Pelunasan::query()->get()
                ->map(fn (Pelunasan $model): array => $this->toDashboardItem($model))
                ->sort(function (array $a, array $b): int {
                    $ad = $this->parseDate($a['tanggalEvent'] ?: $a['tanggalTransaksi'], $a['tahun'])?->timestamp ?? PHP_INT_MAX;
                    $bd = $this->parseDate($b['tanggalEvent'] ?: $b['tanggalTransaksi'], $b['tahun'])?->timestamp ?? PHP_INT_MAX;
                    return $ad <=> $bd ?: strcasecmp($a['namaVendor'], $b['namaVendor']);
                })
                ->values()
                ->all();

            return [
                'items' => $items,
                'meta' => [
                    'source' => 'database.pelunasan',
                    'manualMode' => true,
                    'transaksiAutoImport' => false,
                    'addedDuringLoad' => 0,
                    'syncError' => '',
                    'generatedAt' => now()->toIso8601String(),
                    'fastMode' => true,
                    'fromCache' => false,
                    'note' => 'Mode lokal Laravel aktif. Kartu vendor dibuat langsung dari dashboard dan disimpan ke database.',
                ],
            ];
        });
    }

    public function refresh(): array
    {
        return ['success' => true] + $this->dashboardData(true);
    }

    public function create(array $item): array
    {
        if ($this->text($item['id'] ?? '') !== '') {
            return ['success' => false, 'error' => 'Buat Baru tidak menerima ID lama. Gunakan tombol Simpan di kartu untuk update.'];
        }

        if ($this->text($item['namaVendor'] ?? '') === ''
            && $this->text($item['deskripsi'] ?? '') === ''
            && $this->text($item['judulKartuVendor'] ?? $item['judulKartu'] ?? $item['cardTitle'] ?? '') === '') {
            return ['success' => false, 'error' => 'Isi minimal Nama Vendor / Model, Deskripsi, atau Judul Kartu Vendor.'];
        }

        $model = Pelunasan::query()->create($this->attributesFromItem($item, $this->makeManualId()));
        Cache::forget('dashboard-pelunasan-v1');
        $final = $this->toDashboardItem($model->fresh());

        return $this->mutationResponse($final, 'create', true);
    }

    public function update(array $item): array
    {
        $id = $this->text($item['id'] ?? '');
        if ($id === '') {
            return ['success' => false, 'error' => 'ID item tidak valid. Simpan kartu tidak boleh membuat item baru.'];
        }

        $model = Pelunasan::query()->find($id);
        if (! $model) {
            return ['success' => false, 'error' => 'Item dengan ID tersebut tidak ditemukan di database. Tidak ada item baru yang dibuat.'];
        }

        $model->fill($this->attributesFromItem($item, $id))->save();
        Cache::forget('dashboard-pelunasan-v1');
        $final = $this->toDashboardItem($model->fresh());

        return $this->mutationResponse($final, 'update', false);
    }

    public function delete(string $id): array
    {
        $id = $this->text($id);
        if ($id === '') {
            return ['success' => false, 'error' => 'ID item tidak valid.'];
        }

        $deleted = Pelunasan::query()->whereKey($id)->delete();
        if (! $deleted) {
            return ['success' => false, 'error' => 'Item tidak ditemukan di database Pelunasan.'];
        }

        Cache::forget('dashboard-pelunasan-v1');
        return ['success' => true, 'deletedId' => $id];
    }

    public function replaceAll(array $payload): array
    {
        $items = is_array($payload['items'] ?? null) ? $payload['items'] : [];

        DB::transaction(function () use ($items): void {
            Pelunasan::query()->delete();
            $seen = [];
            foreach ($items as $index => $item) {
                if (! is_array($item)) {
                    continue;
                }
                $id = $this->text($item['id'] ?? '') ?: $this->makeManualId();
                if (isset($seen[$id])) {
                    $id .= '-'.($index + 1);
                }
                $seen[$id] = true;
                Pelunasan::query()->create($this->attributesFromItem($item, $id));
            }
        });

        Cache::forget('dashboard-pelunasan-v1');
        return ['success' => true, 'rowCount' => count($items), 'message' => 'Dashboard disimpan ke database Pelunasan.'];
    }

    public function invoiceFallback(string $id, SimplePdfService $pdf): array
    {
        $model = Pelunasan::query()->find($id);
        if (! $model) {
            return ['success' => false, 'error' => 'Data vendor tidak ditemukan di database Pelunasan.', 'code' => 'ITEM_NOT_FOUND'];
        }

        $item = $this->toDashboardItem($model);
        $vendor = $item['namaVendor'] ?: 'Vendor';
        $invoiceNo = 'INV-'.preg_replace('/[^A-Za-z0-9]/', '', substr($item['id'], -12));
        $fileName = 'Bukti Pembayaran - '.$this->safeFileName($vendor).' - '.$invoiceNo.'.pdf';
        $binary = $pdf->make([
            'BUKTI PEMBAYARAN VENDOR',
            'Nomor: '.$invoiceNo,
            'Vendor: '.$vendor,
            'Kategori: '.$item['kategori'],
            'Tanggal event: '.($item['tanggalEvent'] ?: '-'),
            'Deskripsi: '.($item['deskripsi'] ?: '-'),
            'DP dibayar: Rp '.number_format($item['dpDibayar'], 0, ',', '.'),
            'Pelunasan: Rp '.number_format($item['totalUangPelunasan'], 0, ',', '.'),
            'Total rate: Rp '.number_format($item['totalRate'], 0, ',', '.'),
            'Sisa: Rp '.number_format($item['sisa'], 0, ',', '.'),
            'Status: '.$item['status'],
            'Metode: '.$item['paymentMethod'],
            'Dibuat: '.now()->format('d M Y H:i'),
        ]);

        return [
            'success' => true,
            'fileName' => $fileName,
            'mimeType' => 'application/pdf',
            'base64' => base64_encode($binary),
            'byteLength' => strlen($binary),
            'engine' => 'laravel-simple-pdf-fallback',
        ];
    }

    private function mutationResponse(array $item, string $action, bool $createdNew): array
    {
        return [
            'success' => true,
            'action' => $action,
            'createdNew' => $createdNew,
            'item' => $item,
            'id' => $item['id'],
            'sisa' => $item['sisa'],
            'tanggalPelunasan' => $item['tanggalPelunasan'],
            'totalUangPelunasan' => $item['totalUangPelunasan'],
            'status' => $item['status'],
            'catatan' => $item['catatan'],
            'lastUpdate' => $item['lastUpdate'],
        ];
    }

    private function attributesFromItem(array $item, string $id): array
    {
        $now = now();
        $tahunInput = (int) preg_replace('/\D/', '', (string) ($item['tahun'] ?? ''));
        $tanggalTransaksi = $this->formatDate($item['tanggalTransaksi'] ?? '', $tahunInput ?: null) ?: $now->format('d M Y');
        $tanggalEventRaw = $this->text($item['tanggalEvent'] ?? '') ?: $this->extractEventDate($item['deskripsi'] ?? '', $tahunInput ?: null);
        $tanggalEvent = $this->formatDate($tanggalEventRaw, $tahunInput ?: null) ?: $tanggalEventRaw;
        [$bulan, $tahun] = $this->resolveMonthYear($item['bulan'] ?? '', $item['tahun'] ?? '', $tanggalEvent, $tanggalTransaksi);
        $tanggalDpRaw = $this->text($item['tanggalDp'] ?? '');
        $tanggalDp = $tanggalDpRaw !== '' ? ($this->formatDate($tanggalDpRaw, $tahun) ?: $tanggalDpRaw) : '';
        $tanggalPelunasanRaw = $this->text($item['tanggalPelunasan'] ?? '');
        $tanggalPelunasan = $this->formatDate($tanggalPelunasanRaw, $tahun) ?: $tanggalPelunasanRaw;
        $deskripsi = $this->text($item['deskripsi'] ?? '');
        $judul = $this->text($item['judulKartuVendor'] ?? $item['judulKartu'] ?? $item['cardTitle'] ?? '');
        $namaVendor = $this->text($item['namaVendor'] ?? '') ?: $this->extractVendorName($deskripsi);
        $kategori = $this->normalizeCategory($item['kategori'] ?? '', $deskripsi);
        $grup = $this->text($item['grup'] ?? '') ?: $kategori;
        $settlement = $this->calculateSettlement(
            $item['dpDibayar'] ?? 0,
            $item['totalRate'] ?? 0,
            $item['catatan'] ?? '',
            $tanggalPelunasan,
            $item['totalUangPelunasan'] ?? 0,
        );

        return [
            'manual_id' => $id,
            'bulan' => $bulan,
            'tahun' => $tahun,
            'tanggal_transaksi' => $tanggalTransaksi,
            'kategori' => $kategori,
            'grup' => $grup,
            'deskripsi' => $deskripsi ?: trim($kategori.' '.$namaVendor),
            'tanggal_event' => $tanggalEvent,
            'nama_vendor' => $namaVendor,
            'dp_dibayar' => $settlement['dpDibayar'],
            'total_rate' => $settlement['totalRate'],
            'sisa_pelunasan' => $settlement['sisa'],
            'tanggal_dp' => $tanggalDp,
            'tanggal_pelunasan' => $settlement['tanggalPelunasan'],
            'total_uang_pelunasan' => $settlement['totalUangPelunasan'],
            'status' => $settlement['status'],
            'catatan' => $settlement['catatan'],
            'terakhir_update' => $now,
            'link_transaksi' => $this->normalizeLink($item['linkTransaksi'] ?? ''),
            'link_dp' => $this->normalizeLink($item['linkDp'] ?? ''),
            'link_pelunasan' => $this->normalizeLink($item['linkPelunasan'] ?? ''),
            'metode_pembayaran' => $this->text($item['paymentMethod'] ?? '') ?: 'Transfer Bank BCA',
            'judul_kartu_vendor' => $judul,
        ];
    }

    private function toDashboardItem(Pelunasan $row): array
    {
        $settlement = $this->calculateSettlement(
            $row->dp_dibayar,
            $row->total_rate,
            $row->catatan,
            $row->tanggal_pelunasan,
            $row->total_uang_pelunasan,
        );
        [$bulan, $tahun] = $this->resolveMonthYear($row->bulan, $row->tahun, $row->tanggal_event, $row->tanggal_transaksi);
        $tanggalDp = $this->text($row->tanggal_dp);

        $history = [];
        if ($settlement['dpDibayar'] > 0) {
            $history[] = ['tipe' => 'DP', 'label' => 'DP Dibayar', 'tanggal' => $tanggalDp, 'nominal' => $settlement['dpDibayar']];
        }
        if ($settlement['totalUangPelunasan'] > 0 || $settlement['tanggalPelunasan'] !== '') {
            $history[] = ['tipe' => 'PELUNASAN', 'label' => 'Pelunasan', 'tanggal' => $settlement['tanggalPelunasan'], 'nominal' => $settlement['totalUangPelunasan']];
        }

        return [
            'id' => $row->manual_id,
            'bulan' => $bulan,
            'tahun' => $tahun,
            'tanggalTransaksi' => $this->text($row->tanggal_transaksi),
            'kategori' => $this->normalizeCategory($row->kategori, $row->deskripsi),
            'grup' => $this->text($row->grup),
            'deskripsi' => $this->text($row->deskripsi),
            'tanggalEvent' => $this->text($row->tanggal_event),
            'namaVendor' => $this->text($row->nama_vendor) ?: $this->extractVendorName($row->deskripsi),
            'dpDibayar' => $settlement['dpDibayar'],
            'totalRate' => $settlement['totalRate'],
            'sisa' => $settlement['sisa'],
            'sisaSetelahDp' => $settlement['sisaSetelahDp'],
            'sisaSebelumPelunasan' => $settlement['sisaSetelahDp'],
            'totalTerbayar' => $settlement['totalTerbayar'],
            'tanggalDp' => $tanggalDp,
            'tanggalPelunasan' => $settlement['tanggalPelunasan'],
            'totalUangPelunasan' => $settlement['totalUangPelunasan'],
            'riwayatPembayaran' => $history,
            'status' => $settlement['status'],
            'catatan' => $settlement['catatan'],
            'lastUpdate' => optional($row->terakhir_update)->toIso8601String() ?: optional($row->updated_at)->toIso8601String(),
            'linkTransaksi' => $this->normalizeLink($row->link_transaksi),
            'linkDp' => $this->normalizeLink($row->link_dp),
            'linkPelunasan' => $this->normalizeLink($row->link_pelunasan),
            'paymentMethod' => $this->text($row->metode_pembayaran) ?: 'Transfer Bank BCA',
            'judulKartuVendor' => $this->text($row->judul_kartu_vendor),
        ];
    }

    private function calculateSettlement(mixed $dpValue, mixed $rateValue, mixed $catatan, mixed $tanggalPelunasan, mixed $pelunasanValue): array
    {
        $dp = max($this->amount($dpValue), 0);
        $pelunasan = max($this->amount($pelunasanValue), 0);
        $rate = max($this->amount($rateValue), 0);
        $totalTercatat = $dp + $pelunasan;
        if ($dp > 0 && $pelunasan > 0 && ($rate <= 0 || $rate < $totalTercatat)) {
            $rate = $totalTercatat;
        }

        $tanggal = $this->text($tanggalPelunasan);
        $sisaSetelahDp = max($rate - $dp, 0);
        if ($tanggal !== '' && $pelunasan <= 0 && $sisaSetelahDp > 0) {
            $pelunasan = $sisaSetelahDp;
        }

        $sisaBerjalan = max($sisaSetelahDp - $pelunasan, 0);
        $status = $rate <= 0 ? 'PERLU DIISI' : (($sisaSetelahDp <= 0 || $sisaBerjalan <= 0) ? 'LUNAS' : 'BELUM LUNAS');
        $note = $this->text($catatan);
        if (in_array(Str::upper($note), ['SUDAH LUNAS. TIDAK ADA SISA PELUNASAN.', 'KETERANGAN: SUDAH LUNAS. TIDAK ADA SISA PELUNASAN.'], true)) {
            $note = '';
        }

        return [
            'dpDibayar' => $dp,
            'totalRate' => $rate,
            'sisaSetelahDp' => $sisaSetelahDp,
            'sisa' => $status === 'LUNAS' ? 0 : $sisaBerjalan,
            'tanggalPelunasan' => $tanggal,
            'totalUangPelunasan' => $pelunasan,
            'totalTerbayar' => $dp + $pelunasan,
            'status' => $status,
            'catatan' => $note,
        ];
    }

    private function resolveMonthYear(mixed $bulanInput, mixed $tahunInput, mixed $tanggalEvent, mixed $tanggalTransaksi): array
    {
        $fallbackYear = (int) preg_replace('/\D/', '', (string) $tahunInput);
        $date = $this->parseDate($tanggalEvent, $fallbackYear ?: null) ?? $this->parseDate($tanggalTransaksi, $fallbackYear ?: null);
        $bulan = $date ? self::MONTHS[$date->month] : $this->normalizeMonth($bulanInput);
        $tahun = $date?->year ?: ($fallbackYear ?: now()->year);

        return [$bulan ?: self::MONTHS[now()->month], $tahun];
    }

    private function parseDate(mixed $value, ?int $fallbackYear = null): ?CarbonImmutable
    {
        $raw = $this->text($value);
        if ($raw === '') {
            return null;
        }

        if (preg_match('/^(\d{4})-(\d{1,2})-(\d{1,2})$/', $raw, $m)) {
            return $this->safeDate((int) $m[1], (int) $m[2], (int) $m[3]);
        }
        if (preg_match('/^(\d{1,2})\s*[-\/.]\s*(\d{1,2})(?:\s*[-\/.]\s*(\d{2,4}))?$/', $raw, $m)) {
            $year = isset($m[3]) && $m[3] !== '' ? (int) $m[3] : ($fallbackYear ?: now()->year);
            if ($year < 100) $year += 2000;
            return $this->safeDate($year, (int) $m[2], (int) $m[1]);
        }
        if (preg_match('/^(\d{1,2})\s*[-\s\/]\s*([\p{L}]+)\.?\s*(\d{2,4})?$/u', $raw, $m)) {
            $month = self::MONTH_ALIASES[Str::upper($m[2])] ?? null;
            $year = ! empty($m[3]) ? (int) $m[3] : ($fallbackYear ?: now()->year);
            if ($year < 100) $year += 2000;
            return $month ? $this->safeDate($year, $month, (int) $m[1]) : null;
        }
        if (preg_match('/^([\p{L}]+)\.?\s+(\d{1,2})(?:\s+(\d{2,4}))?$/u', $raw, $m)) {
            $month = self::MONTH_ALIASES[Str::upper($m[1])] ?? null;
            $year = ! empty($m[3]) ? (int) $m[3] : ($fallbackYear ?: now()->year);
            if ($year < 100) $year += 2000;
            return $month ? $this->safeDate($year, $month, (int) $m[2]) : null;
        }

        try {
            return CarbonImmutable::parse($raw, 'Asia/Jakarta');
        } catch (\Throwable) {
            return null;
        }
    }

    private function safeDate(int $year, int $month, int $day): ?CarbonImmutable
    {
        if (! checkdate($month, $day, $year)) {
            return null;
        }
        return CarbonImmutable::create($year, $month, $day, 12, 0, 0, 'Asia/Jakarta');
    }

    private function formatDate(mixed $value, ?int $fallbackYear = null): string
    {
        return $this->parseDate($value, $fallbackYear)?->format('d M Y') ?? $this->text($value);
    }

    private function normalizeMonth(mixed $value): string
    {
        $raw = Str::upper(str_replace('.', '', $this->text($value)));
        if (isset(self::MONTH_ALIASES[$raw])) {
            return self::MONTHS[self::MONTH_ALIASES[$raw]];
        }
        $number = (int) preg_replace('/\D/', '', $raw);
        return self::MONTHS[$number] ?? '';
    }

    private function normalizeCategory(mixed $value, mixed $description): string
    {
        $raw = Str::upper($this->text($value ?: $description));
        return match (true) {
            preg_match('/CONTENT\s*CREATOR|KONTEN\s*KREATOR/', $raw) === 1 => 'CONTENT CREATOR',
            preg_match('/ASSISTANT\s*MAKE\s*UP|ASISTEN\s*MAKE\s*UP|ASISSTANT\s*MAKE\s*UP|\bMUA\b/', $raw) === 1 => 'ASISTEN MAKE UP',
            preg_match('/HIJAB\s*DO|HIJABDO/', $raw) === 1 => 'HIJAB DO',
            preg_match('/HAIR\s*DO|HAIRDO/', $raw) === 1 => 'HAIRDO',
            preg_match('/MODEL/', $raw) === 1 => 'MODEL',
            default => $this->text($value) ?: 'MANUAL',
        };
    }

    private function extractVendorName(mixed $description): string
    {
        $text = $this->text($description);
        $text = preg_replace('/^\s*(DP|DOWN\s*PAYMENT|UANG\s*MUKA|PELUNASAN|LUNAS)\s+/i', '', $text) ?? $text;
        $text = preg_replace('/^(MODEL|HAIRDO|HAIR DO|HIJAB DO|CONTENT CREATOR|KONTEN KREATOR|ASISTEN MAKE UP|ASISTEN MAKEUP|ASSISTANT MAKE UP|ASSISTANT MAKEUP|MUA)\s+/i', '', $text) ?? $text;
        $text = trim((string) preg_split('/[,(]/', $text)[0]);
        $text = preg_replace('/\b(UNTUK|UTK|TGL|TANGGAL|PADA|EVENT|ACARA)\b.*$/i', '', $text) ?? $text;
        $text = preg_replace('/\b(VIP CLASS|VIP|CLASS|SEMI VIP|EXCLUSIVE|REGULAR|PORTOFOLIO|PORTFOLIO|PORTO|RATE CARD|RATE|HARGA|TOTAL|DP|PELUNASAN|LUNAS)\b.*$/i', '', $text) ?? $text;
        return Str::title(trim($text, " \t\n\r\0\x0B:;-"));
    }

    private function extractEventDate(mixed $description, ?int $fallbackYear): string
    {
        $text = $this->text($description);
        if (preg_match('/(\d{1,2})\s*[-\/\s]\s*(JANUARI|JAN|FEBRUARI|FEB|MARET|MAR|APRIL|APR|MEI|JUNI|JUN|JULI|JUL|AGUSTUS|AGU|AGT|SEPTEMBER|SEPT|SEP|OKTOBER|OKT|NOVEMBER|NOV|DESEMBER|DES)\.?\s*(\d{2,4})?/i', $text, $m)) {
            $raw = trim($m[1].' '.$m[2].' '.($m[3] ?? ''));
            return $this->formatDate($raw, $fallbackYear);
        }
        return '';
    }

    private function amount(mixed $value): float
    {
        if (is_int($value) || is_float($value)) return (float) $value;
        $raw = preg_replace('/Rp\.?|IDR|\s/i', '', (string) $value) ?? '';
        $negative = str_starts_with(trim($raw), '-') || str_contains($raw, '(');
        $raw = preg_replace('/[^0-9,.]/', '', $raw) ?? '';
        if ($raw === '') return 0.0;
        $lastComma = strrpos($raw, ',');
        $lastDot = strrpos($raw, '.');
        if ($lastComma !== false && $lastDot !== false) {
            $decimal = $lastComma > $lastDot ? ',' : '.';
            $thousand = $decimal === ',' ? '.' : ',';
            $raw = str_replace($thousand, '', $raw);
            if ($decimal === ',') $raw = str_replace(',', '.', $raw);
        } elseif ($lastComma !== false) {
            $parts = explode(',', $raw);
            $raw = count($parts) > 2 || strlen(end($parts)) === 3 ? implode('', $parts) : str_replace(',', '.', $raw);
        } elseif ($lastDot !== false) {
            $parts = explode('.', $raw);
            $raw = count($parts) > 2 || strlen(end($parts)) === 3 ? implode('', $parts) : $raw;
        }
        $number = (float) $raw;
        return $negative ? -$number : $number;
    }

    private function text(mixed $value): string
    {
        return trim((string) preg_replace('/\s+/', ' ', (string) ($value ?? '')));
    }

    private function normalizeLink(mixed $value): string
    {
        $link = $this->text($value);
        if ($link === '') return '';
        if (preg_match('#^https?://#i', $link)) return $link;
        return $link;
    }

    private function makeManualId(): string
    {
        return 'MANUAL-'.now()->format('Ymd-His').'-'.Str::upper(substr(md5((string) Str::uuid()), 0, 6));
    }

    private function safeFileName(string $value): string
    {
        $value = preg_replace('/[^A-Za-z0-9 _.-]/', '', Str::ascii($value)) ?: 'Vendor';
        return trim($value) ?: 'Vendor';
    }
}
