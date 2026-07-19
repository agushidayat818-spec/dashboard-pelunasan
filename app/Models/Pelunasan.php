<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pelunasan extends Model
{
    protected $table = 'pelunasan';
    protected $primaryKey = 'manual_id';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'tahun' => 'integer',
            'dp_dibayar' => 'decimal:2',
            'total_rate' => 'decimal:2',
            'sisa_pelunasan' => 'decimal:2',
            'total_uang_pelunasan' => 'decimal:2',
            'terakhir_update' => 'datetime',
        ];
    }
}
