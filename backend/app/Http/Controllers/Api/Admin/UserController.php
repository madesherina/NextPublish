<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index()
    {
        $users = User::with('roles')->withCount('contents')->get();
        $users->each(function ($user) {
            $user->viewable_password = $this->decryptPassword($user->encrypted_password);
        });
        return response()->json([
            'status' => 'success',
            'data' => $users
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|exists:roles,name',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'encrypted_password' => Crypt::encryptString($request->password),
        ]);

        $user->assignRole($request->role);

        $this->logActivity('created_user', "Admin membuat pengguna: {$user->email}");

        $user->load('roles');
        $user->viewable_password = $request->password;

        return response()->json([
            'status' => 'success',
            'message' => 'Pengguna berhasil dibuat',
            'data' => $user
        ], 201);
    }

    public function show($id)
    {
        $user = User::with('roles')->findOrFail($id);
        $user->activities = ActivityLog::where('user_id', $id)->latest()->take(10)->get();
        $user->viewable_password = $this->decryptPassword($user->encrypted_password);
        
        return response()->json([
            'status' => 'success',
            'data' => $user
        ]);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => 'nullable|string|min:8',
            'role' => 'required|exists:roles,name',
        ]);

        $user->name = $request->name;
        $user->email = $request->email;
        if ($request->filled('password')) {
            $user->password = Hash::make($request->password);
            $user->encrypted_password = Crypt::encryptString($request->password);
        }
        $user->save();

        $user->syncRoles([$request->role]);

        $this->logActivity('updated_user', "Admin memperbarui pengguna: {$user->email}");

        $user->load('roles');
        $user->viewable_password = $this->decryptPassword($user->encrypted_password);

        return response()->json([
            'status' => 'success',
            'message' => 'Pengguna berhasil diperbarui',
            'data' => $user
        ]);
    }

    public function toggleStatus(Request $request, $id)
    {
        $user = User::findOrFail($id);
        
        $newStatus = !$user->is_active;

        if (!$newStatus) {
            $request->validate([
                'reason' => 'required|string',
            ]);
            $user->deactivation_reason = $request->reason;
            // Delete any pending appeals if deactivating anew
            \App\Models\Appeal::where('user_id', $user->id)->where('status', 'pending')->delete();
        } else {
            $user->deactivation_reason = null;
        }

        $user->is_active = $newStatus;
        $user->save();

        $status = $user->is_active ? 'activated' : 'deactivated';
        $status_id = $user->is_active ? 'diaktifkan' : 'dinonaktifkan';
        $this->logActivity("{$status}_user", "Admin {$status_id} pengguna: {$user->email}");

        return response()->json([
            'status' => 'success',
            'message' => "Pengguna berhasil {$status_id}",
            'data' => [
                'is_active' => $user->is_active,
                'deactivation_reason' => $user->deactivation_reason
            ]
        ]);
    }

    public function roles()
    {
        $roles = Role::all();
        return response()->json([
            'status' => 'success',
            'data' => $roles
        ]);
    }

    private function decryptPassword(?string $encrypted): ?string
    {
        if (!$encrypted) {
            return null;
        }
        try {
            return Crypt::decryptString($encrypted);
        } catch (\Throwable $e) {
            return null;
        }
    }

    private function logActivity($action, $description)
    {
        ActivityLog::create([
            'user_id' => auth()->id(),
            'action' => $action,
            'description' => $description,
            'ip_address' => request()->ip(),
        ]);
    }
}
