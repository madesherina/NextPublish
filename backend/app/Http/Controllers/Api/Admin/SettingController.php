<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\ActivityLog;

/**
 * SettingController
 * ---------------------------------------------------------------
 * Mengelola Pengaturan Sistem yang disimpan di tabel `settings`
 * (format key => value).
 *
 * Hanya 4 pengaturan yang dipakai dan benar-benar berfungsi:
 *   - site_name        : nama platform (judul tab browser & sidebar)
 *   - primary_color    : warna utama aplikasi
 *   - default_theme    : tema terang / gelap
 *   - default_language : bahasa antarmuka (id / en)
 */
class SettingController extends Controller
{
    // Daftar key yang diizinkan, beserta nilai default-nya
    private const DEFAULTS = [
        'site_name'        => 'NexPublish',
        'primary_color'    => '#2f9e65',
        'default_theme'    => 'light',
        'default_language' => 'id',
    ];

    /**
     * Ambil pengaturan dari database, hanya key yang diizinkan.
     * Key yang belum ada di database diisi dengan nilai default.
     */
    private function getSettings(): array
    {
        $stored = DB::table('settings')
            ->whereIn('key', array_keys(self::DEFAULTS))
            ->pluck('value', 'key')
            ->toArray();

        return array_merge(self::DEFAULTS, $stored);
    }

    /**
     * GET /api/v1/settings (PUBLIK, tanpa login)
     * Dipakai semua role (dan halaman login) agar nama, warna,
     * tema & bahasa tampil sama di seluruh aplikasi.
     */
    public function publicSettings()
    {
        return response()->json([
            'status' => 'success',
            'data'   => $this->getSettings(),
        ]);
    }

    /**
     * GET /api/v1/admin/settings (khusus Administrator)
     */
    public function index()
    {
        return response()->json([
            'status' => 'success',
            'data'   => $this->getSettings(),
        ]);
    }

    /**
     * POST /api/v1/admin/settings (khusus Administrator)
     * Validasi dulu, lalu simpan hanya key yang diizinkan.
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'site_name'        => 'required|string|max:100',
            'primary_color'    => ['required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'default_theme'    => 'required|in:light,dark',
            'default_language' => 'required|in:id,en',
        ], [
            'site_name.required'     => 'Nama platform wajib diisi.',
            'primary_color.regex'    => 'Format warna harus HEX, contoh: #2f9e65.',
            'default_theme.in'       => 'Tema hanya boleh light atau dark.',
            'default_language.in'    => 'Bahasa hanya boleh id atau en.',
        ]);

        foreach ($validated as $key => $value) {
            DB::table('settings')->updateOrInsert(
                ['key' => $key],
                ['value' => $value, 'updated_at' => now()]
            );
        }

        // Catat aktivitas admin ke log
        ActivityLog::create([
            'user_id'     => auth()->id(),
            'action'      => 'updated_settings',
            'description' => 'Admin memperbarui pengaturan sistem',
            'ip_address'  => request()->ip(),
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Pengaturan berhasil diperbarui',
            'data'    => $this->getSettings(),
        ]);
    }
}
