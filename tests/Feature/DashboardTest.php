<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_is_accessible(): void
    {
        $this->get('/')->assertOk()->assertSee('Dashboard Pelunasan');
    }

    public function test_item_can_be_created_through_compatibility_gateway(): void
    {
        $response = $this->postJson('/apps-script/createItem', [
            'args' => [[
                'namaVendor' => 'Vendor Uji',
                'kategori' => 'MODEL',
                'tanggalEvent' => '2026-07-18',
                'dpDibayar' => 100000,
                'totalRate' => 250000,
            ]],
        ]);

        $response->assertOk()->assertJsonPath('success', true)->assertJsonPath('item.sisa', 150000);
        $this->assertDatabaseHas('pelunasan', ['nama_vendor' => 'Vendor Uji']);
    }
}
