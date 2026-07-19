<?php

use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;

Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
Route::post('/apps-script/{method}', [DashboardController::class, 'gateway'])
    ->where('method', '[A-Za-z][A-Za-z0-9_]*')
    ->name('apps-script.gateway');
