<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Menjalankan migrasi untuk membuat tabel users, password_reset_tokens, dan sessions.
     */
    public function up(): void
    {
        // Tabel utama untuk menyimpan data pengguna (Class Diagram: User)
        Schema::create('users', function (Blueprint $table) {
            $table->id();                                    // Primary Key: bigint id unsigned auto-increment
            $table->string('name');                          // Nama lengkap pengguna
            $table->string('email')->unique();               // Email unik pengguna (untuk login)
            $table->timestamp('email_verified_at')->nullable(); // Waktu verifikasi email (opsional)
            $table->string('password');                      // Password terenkripsi (hash)
            $table->rememberToken();                         // Token "remember me" login
            $table->timestamps();                            // Otomatis membuat created_at dan updated_at
        });

        // Tabel untuk token reset password ketika pengguna lupa kata sandi
        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        // Tabel untuk menyimpan data sesi login jika SESSION_DRIVER=database
        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Membatalkan migrasi (Rollback).
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
