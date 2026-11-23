<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appeal;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AppealController extends Controller
{
    // User: Get their own current appeal
    public function myAppeal(Request $request)
    {
        $appeal = Appeal::where('user_id', $request->user()->id)
            ->latest()
            ->first();

        return response()->json([
            'status' => 'success',
            'data' => $appeal
        ]);
    }

    // User: Submit an appeal
    public function submitAppeal(Request $request)
    {
        $request->validate([
            'appeal_reason' => 'required|string',
            'proof_file' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:5120' // 5MB max
        ]);

        $user = $request->user();

        // Check if there's already a pending appeal
        $existing = Appeal::where('user_id', $user->id)->where('status', 'pending')->first();
        if ($existing) {
            return response()->json([
                'status' => 'error',
                'message' => 'Anda sudah memiliki pengajuan pertinjauan yang sedang diproses.'
            ], 400);
        }

        $proofPath = null;
        if ($request->hasFile('proof_file')) {
            $proofPath = $request->file('proof_file')->store('appeals', 'public');
        }

        $appeal = Appeal::create([
            'user_id' => $user->id,
            'appeal_reason' => $request->appeal_reason,
            'proof_path' => $proofPath,
            'status' => 'pending'
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Pertinjauan berhasil diajukan.',
            'data' => $appeal
        ], 201);
    }

    // Admin: List all appeals
    public function index(Request $request)
    {
        $appeals = Appeal::with('user')->latest()->get();
        return response()->json([
            'status' => 'success',
            'data' => $appeals
        ]);
    }

    // Admin: Review an appeal
    public function review(Request $request, $id)
    {
        // admin_reply wajib diisi HANYA jika pertinjauan ditolak (agar user tahu alasannya).
        // Jika diterima, balasan boleh dikosongkan.
        $request->validate([
            'status' => 'required|in:accepted,rejected',
            'admin_reply' => 'required_if:status,rejected|nullable|string'
        ], [
            'admin_reply.required_if' => 'Alasan penolakan wajib diisi pada kolom Balasan ke Pengguna.'
        ]);

        $appeal = Appeal::findOrFail($id);

        if ($appeal->status !== 'pending') {
            return response()->json([
                'status' => 'error',
                'message' => 'Pertinjauan ini sudah diproses sebelumnya.'
            ], 400);
        }

        $appeal->status = $request->status;
        $appeal->admin_reply = $request->admin_reply;
        $appeal->save();

        if ($request->status === 'accepted') {
            $user = User::find($appeal->user_id);
            if ($user) {
                $user->is_active = true;
                $user->deactivation_reason = null;
                $user->save();
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Pertinjauan berhasil ' . ($request->status === 'accepted' ? 'diterima' : 'ditolak') . '.',
            'data' => $appeal
        ]);
    }
}
