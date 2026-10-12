<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\ActivityLog;

class SettingController extends Controller
{
    public function index()
    {
        $settings = DB::table('settings')->get();
        
        // Convert to key-value array for easier frontend parsing
        $formatted = [];
        foreach ($settings as $setting) {
            $formatted[$setting->key] = $setting->value;
        }

        return response()->json([
            'status' => 'success',
            'data' => $formatted
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->except('_token');
        
        foreach ($data as $key => $value) {
            DB::table('settings')->updateOrInsert(
                ['key' => $key],
                ['value' => $value, 'updated_at' => now()]
            );
        }

        ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => 'updated_settings',
            'description' => 'Admin memperbarui pengaturan sistem',
            'ip_address' => request()->ip(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Pengaturan berhasil diperbarui'
        ]);
    }
}
