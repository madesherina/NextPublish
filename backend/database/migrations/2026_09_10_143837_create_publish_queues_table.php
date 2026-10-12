<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Menjalankan migrasi untuk membuat tabel publish_queues (Class Diagram: PublishQueue).
     */
    public function up(): void
    {
        Schema::create('publish_queues', function (Blueprint $table) {
            $table->id();                                    // Primary Key: bigint id

            // Foreign Key ke tabel contents (Konten yang dijadwalkan)
            $table
                ->foreignId('content_id')
                ->constrained('contents')
                ->cascadeOnDelete();

            $table->timestamp('scheduled_at')->nullable();     // Jadwal tanggal & jam tayang konten

            $table->string('queue_status')->default('pending'); // Status antrean: pending, processing, published, failed

            $table->timestamp('published_at')->nullable();     // Waktu riil saat konten sukses terbit

            $table->timestamps();                            // created_at dan updated_at
        });
    }

    /**
     * Membatalkan migrasi (Rollback).
     */
    public function down(): void
    {
        Schema::dropIfExists('publish_queues');
    }
};
