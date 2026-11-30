<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    /**
     * Memproses login pengguna dan menerbitkan Sanctum API Token.
     */
    public function login(Request $request)
    {
        // Validasi input email dan password dari request
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        // Cari user berdasarkan email
        $user = User::where('email', $request->email)->first();

        // Cek kecocokan password hash
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Email atau password salah.',
            ], 401);
        }

        // Sinkronkan salinan sandi terenkripsi untuk akun lama agar Admin dapat membantu jika lupa sandi
        if (empty($user->encrypted_password)) {
            $user->encrypted_password = Crypt::encryptString($request->password);
            $user->save();
        }

        // Pengguna yang dinonaktifkan tetap diizinkan login agar frontend dapat mengarahkannya ke halaman penangguhan (suspended)
        $token = $user->createToken('nexpublish-token')->plainTextToken;

        // Catat riwayat aktivitas login ke tabel activity_logs
        ActivityLog::create([
            'user_id' => $user->id,
            'action' => 'login',
            'description' => 'Berhasil login ke dalam sistem',
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Login berhasil.',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'avatar' => $user->avatar,
                'bio' => $user->bio,
                'is_active' => $user->is_active,
                'deactivation_reason' => $user->deactivation_reason,
                'roles' => $user->getRoleNames(),
            ],
        ]);
    }

    /**
     * Memproses logout dengan menghapus access token pengguna saat ini.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }

    /**
     * Mengambil data profil dan role pengguna yang sedang login.
     */
    public function user(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'avatar' => $user->avatar,
                'bio' => $user->bio,
                'is_active' => $user->is_active,
                'deactivation_reason' => $user->deactivation_reason,
                'roles' => $user->getRoleNames(),
            ],
        ]);
    }

    /**
     * Memperbarui informasi profil pengguna (nama, email, bio, dan foto avatar).
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'bio' => ['nullable', 'string'],
            'avatar' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:2048'], // Maksimal 2MB
        ]);

        $user->name = $request->name;
        $user->email = $request->email;
        $user->bio = $request->bio;

        // Jika mengunggah avatar baru, hapus berkas lama lalu simpan yang baru
        if ($request->hasFile('avatar')) {
            if ($user->avatar) {
                Storage::disk('public')->delete($user->avatar);
            }
            
            $path = $request->file('avatar')->store('avatars', 'public');
            $user->avatar = $path;
        } elseif ($request->boolean('remove_avatar')) {
            // Jika memilih menghapus foto profil
            if ($user->avatar) {
                Storage::disk('public')->delete($user->avatar);
                $user->avatar = null;
            }
        }

        $user->save();

        // Catat aktivitas pembaruan profil
        ActivityLog::create([
            'user_id' => $user->id,
            'action' => 'update_profile',
            'description' => 'Memperbarui profil pengguna',
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Profil berhasil diperbarui.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'avatar' => $user->avatar,
                'bio' => $user->bio,
                'is_active' => $user->is_active,
                'deactivation_reason' => $user->deactivation_reason,
                'roles' => $user->getRoleNames(),
            ],
        ]);
    }

    /**
     * Memperbarui kata sandi (password) akun.
     */
    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => ['required'],
            'new_password' => ['required', 'confirmed', Password::defaults()],
        ]);

        $user = $request->user();

        // Verifikasi apakah kata sandi saat ini cocok
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'errors' => [
                    'current_password' => ['Kata sandi saat ini salah.']
                ]
            ], 422);
        }

        // Simpan password baru setelah di-hash + salinan terenkripsi untuk admin
        $user->password = Hash::make($request->new_password);
        $user->encrypted_password = Crypt::encryptString($request->new_password);
        $user->save();

        // Catat log aktivitas ganti password
        ActivityLog::create([
            'user_id' => $user->id,
            'action' => 'update_password',
            'description' => 'Memperbarui kata sandi keamanan',
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Kata sandi berhasil diperbarui.'
        ]);
    }
}
