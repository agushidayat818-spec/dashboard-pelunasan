<?php

namespace App\Http\Controllers;

use App\Services\PelunasanService;
use App\Services\SimplePdfService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;
use Throwable;

class DashboardController extends Controller
{
    public function index(): View
    {
        return view('dashboard');
    }

    public function gateway(Request $request, string $method, PelunasanService $service, SimplePdfService $pdf): JsonResponse
    {
        $args = $request->input('args', []);
        $args = is_array($args) ? $args : [];

        try {
            $result = match ($method) {
                'getDashboardData' => $service->dashboardData(false),
                'getDashboardDataFast' => $service->dashboardData(($args[0] ?? false) === true),
                'refreshDashboardFromSheet' => $service->refresh(),
                'createItem' => $service->create(is_array($args[0] ?? null) ? $args[0] : []),
                'saveItem' => $service->update(is_array($args[0] ?? null) ? $args[0] : []),
                'deleteItem' => $service->delete((string) ($args[0] ?? '')),
                'saveDashboardToPelunasan' => $service->replaceAll(is_array($args[0] ?? null) ? $args[0] : []),
                'generateInvoicePdf' => $service->invoiceFallback((string) ($args[0] ?? ''), $pdf),
                default => ['success' => false, 'error' => "Method {$method} tidak tersedia pada adaptor Laravel."],
            };

            return response()->json($result);
        } catch (Throwable $e) {
            report($e);
            return response()->json([
                'success' => false,
                'error' => config('app.debug') ? $e->getMessage() : 'Terjadi kesalahan pada server Laravel.',
            ], 500);
        }
    }
}
