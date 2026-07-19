<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('pelunasan:diagnostic', function (): void {
    $this->info('Dashboard Pelunasan Vendor');
    $this->line('Database: '.config('database.default'));
    $this->line('Jumlah kartu: '.\App\Models\Pelunasan::query()->count());
    $this->line('APP_URL: '.config('app.url'));
})->purpose('Menampilkan diagnostik aplikasi pelunasan');
