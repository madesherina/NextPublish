<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model Appeal mencatat pengajuan banding oleh pengguna jika akunnya dinonaktifkan oleh Administrator.
 */
class Appeal extends Model
{
    use HasFactory;

    /**
     * Kolom-kolom yang dapat diisi secara massal.
     */
    protected $fillable = [
        'user_id',        // ID pengguna yang mengajukan banding
        'appeal_reason',  // Alasan permohonan banding
        'proof_path',     // Path file bukti pendukung banding
        'status',         // Status banding ('pending', 'approved', 'rejected')
        'admin_reply'     // Balasan atau catatan dari Administrator
    ];

    /**
     * Relasi ke Pengguna yang mengajukan banding.
     */
    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }
}
