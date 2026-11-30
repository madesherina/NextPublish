<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Menambahkan kolom encrypted_password agar Administrator dapat melihat
     * kata sandi pengguna lain saat membantu pengguna yang lupa sandi,
     * sementara kolom password tetap memakai hash Bcrypt untuk autentikasi.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->text('encrypted_password')->nullable()->after('password');
        });
    }

    /**
     * Rollback migrasi.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('encrypted_password');
        });
    }
};
