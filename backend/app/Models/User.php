<?php

namespace App\Models;

// Mengimpor dependensi bawaan Laravel dan package pendukung
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

/**
 * Model User merepresentasikan entitas Pengguna di sistem NexPublish.
 * Sesuai dengan Class Diagram: User
 */
#[Fillable(['name', 'email', 'password', 'encrypted_password', 'avatar', 'bio', 'is_active', 'deactivation_reason'])]
#[Hidden(['password', 'encrypted_password', 'remember_token'])]
class User extends Authenticatable
{
    /** 
     * Trait yang digunakan:
     * - HasApiTokens: Untuk autentikasi API token via Laravel Sanctum
     * - HasFactory: Untuk pembuatan dummy data testing
     * - Notifiable: Untuk pengiriman notifikasi (email/database)
     * - HasRoles: Dari Spatie Permission, menghubungkan User dengan Role (relasi "memiliki role" di Class Diagram)
     */
    use HasApiTokens, HasFactory, Notifiable, HasRoles;

    /**
     * Casting tipe data kolom database ke tipe data PHP secara otomatis.
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed', // Password otomatis di-hash menggunakan algoritma Bcrypt/Argon
        ];
    }

    /**
     * Relasi "membuat" (1 ke 0..*) pada Class Diagram.
     * Seorang User (Creator) dapat membuat banyak Content.
     */
    public function contents()
    {
        return $this->hasMany(\App\Models\Content::class);
    }

    /**
     * Relasi: Seorang User dapat memiliki banyak pengajuan banding akun (Appeal).
     */
    public function appeals()
    {
        return $this->hasMany(\App\Models\Appeal::class);
    }
}
