<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pelunasan', function (Blueprint $table): void {
            $table->string('manual_id')->primary();
            $table->string('bulan', 20)->index();
            $table->unsignedSmallInteger('tahun')->index();
            $table->string('tanggal_transaksi')->nullable();
            $table->string('kategori')->default('MANUAL')->index();
            $table->string('grup')->nullable();
            $table->text('deskripsi')->nullable();
            $table->string('tanggal_event')->nullable()->index();
            $table->string('nama_vendor')->nullable()->index();
            $table->decimal('dp_dibayar', 18, 2)->default(0);
            $table->decimal('total_rate', 18, 2)->default(0);
            $table->decimal('sisa_pelunasan', 18, 2)->default(0);
            $table->string('tanggal_dp')->nullable();
            $table->string('tanggal_pelunasan')->nullable();
            $table->decimal('total_uang_pelunasan', 18, 2)->default(0);
            $table->string('status', 30)->default('PERLU DIISI')->index();
            $table->text('catatan')->nullable();
            $table->timestamp('terakhir_update')->nullable();
            $table->text('link_transaksi')->nullable();
            $table->text('link_dp')->nullable();
            $table->text('link_pelunasan')->nullable();
            $table->string('metode_pembayaran')->default('Transfer Bank BCA');
            $table->string('judul_kartu_vendor')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pelunasan');
    }
};
