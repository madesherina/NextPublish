<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Model Content merepresentasikan entitas Konten di sistem NexPublish.
 * Sesuai dengan Class Diagram: Content
 */
class Content extends Model
{
    use HasFactory;

    /**
     * Kolom-kolom yang dapat diisi secara massal (Mass Assignment).
     * Sesuai dengan atribut pada Class Diagram Content.
     */
    protected $fillable = [
        'user_id',           // ID pembuat konten (relasi ke User)
        'title',             // Judul konten
        'content_type',      // Jenis konten (Gambar / Video)
        'description',       // Deskripsi konten
        'thumbnail',         // Path file thumbnail
        'images',            // Path file gambar (array JSON jika lebih dari 1)
        'video_file',        // Path file video
        'copywriting',       // Teks copywriting/caption
        'copywriting_file',  // Path dokumen copywriting (jika ada)
        'status',            // Status konten (draft, review, approved, rejected, published)
        'created_by',        // ID user yang menginput (opsional)
        'archived_at',       // Waktu arsip jika konten diarsipkan
        'revision_notes',    // Catatan revisi dari verifikator (format JSON)
    ];

    /**
     * Casting tipe data kolom database ke tipe data native PHP.
     */
    protected $casts = [
        'images' => 'array',          // Disimpan sebagai JSON di DB, otomatis diubah menjadi Array PHP
        'revision_notes' => 'array',  // Catatan revisi disimpan dalam format JSON/Array
    ];

    /**
     * Relasi ke pembuat konten (User).
     * Sesuai method "+ user()" pada Class Diagram.
     */
    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }

    /**
     * Alias relasi ke pembuat konten (Author).
     * Sesuai method "+ author()" pada Class Diagram.
     */
    public function author()
    {
        return $this->belongsTo(\App\Models\User::class, 'user_id');
    }

    /**
     * Relasi "memiliki antrean publikasi" (1 ke 0..*) pada Class Diagram.
     * Satu konten dapat memiliki riwayat/antrean publikasi di PublishQueue.
     */
    public function publishQueues()
    {
        return $this->hasMany(\App\Models\PublishQueue::class);
    }
}
