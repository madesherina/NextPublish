<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model ActivityLog mencatat riwayat aktivitas yang dilakukan pengguna dalam sistem.
 */
class ActivityLog extends Model
{
    use HasFactory;

    /**
     * Kolom-kolom yang dapat diisi secara massal.
     */
    protected $fillable = [
        'user_id',      // ID pengguna yang melakukan aktivitas
        'action',       // Jenis aksi (misal: 'login', 'create_content', 'verify_content')
        'description',  // Keterangan detail aktivitas
        'ip_address',   // Alamat IP client saat melakukan aktivitas
    ];

    /**
     * Relasi ke Pengguna yang melakukan aktivitas.
     */
    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }
}
