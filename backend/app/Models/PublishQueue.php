<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model PublishQueue merepresentasikan antrean jadwal publikasi konten.
 * Sesuai dengan Class Diagram: PublishQueue
 */
class PublishQueue extends Model
{
    use HasFactory;

    /**
     * Kolom-kolom yang dapat diisi secara massal (Mass Assignment).
     * Sesuai dengan atribut pada Class Diagram PublishQueue.
     */
    protected $fillable = [
        'content_id',    // ID konten yang akan dipublikasikan (Foreign Key ke tabel contents)
        'scheduled_at',  // Waktu rencana publikasi
        'platform',      // Platform media sosial tujuan (Instagram, TikTok, YouTube, dsb.)
        'publisher_id',  // ID akun publisher yang mengeksekusi (Foreign Key ke tabel users)
        'queue_status',  // Status antrean (pending, processing, published, failed)
        'published_at',  // Waktu realisasi konten berhasil dipublikasikan
    ];

    /**
     * Relasi ke data Konten.
     * Sesuai method "+ content()" pada Class Diagram.
     */
    public function content()
    {
        return $this->belongsTo(Content::class);
    }

    /**
     * Relasi ke data Pengguna yang bertindak sebagai Publisher.
     * Sesuai relasi "menjadi publisher" dan method "+ publisher()" pada Class Diagram.
     */
    public function publisher()
    {
        return $this->belongsTo(User::class, 'publisher_id');
    }
}
