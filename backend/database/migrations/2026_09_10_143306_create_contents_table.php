<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Menjalankan migrasi untuk membuat tabel contents (Class Diagram: Content).
     */
    public function up(): void
    {
        Schema::create('contents', function (Blueprint $table) {
            $table->id();                                    // Primary key: bigint id unsigned

            $table->string('title');                          // Judul konten (string)
            $table->text('description')->nullable();          // Deskripsi lengkap (text, opsional)

            $table->string('thumbnail')->nullable();          // Path berkas gambar thumbnail
            $table->string('video_file')->nullable();         // Path berkas video
            $table->text('copywriting')->nullable();          // Naskah/caption copywriting

            $table->string('status')->default('draft');       // Status alur konten (draft, review, approved, published)

            // Foreign Key ke tabel users (siapa yang membuat konten ini)
            $table
                ->foreignId('created_by')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->timestamp('archived_at')->nullable();     // Waktu arsip jika konten sudah kedaluwarsa

            $table->timestamps();                            // created_at dan updated_at
        });
    }

    /**
     * Membatalkan migrasi (Rollback).
     */
    public function down(): void
    {
        Schema::dropIfExists('contents');
    }
};
