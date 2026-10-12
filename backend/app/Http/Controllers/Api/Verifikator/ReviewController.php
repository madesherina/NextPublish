<?php

namespace App\Http\Controllers\Api\Verifikator;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Content;
use App\Models\ActivityLog;

class ReviewController extends Controller
{
    public function verify(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,revision,rejected',
            'revision_notes' => 'nullable|array' 
        ]);

        $content = Content::find($id);

        if (!$content) {
            return response()->json(['success' => false, 'message' => 'Konten tidak ditemukan'], 404);
        }

        $oldStatus = $content->status;
        $content->status = $request->status;
        
        if ($request->has('revision_notes')) {
            $content->revision_notes = $request->revision_notes;
        }

        $content->save();

        // Rekam aktivitas
        $user = auth()->user();
        ActivityLog::create([
            'user_id' => $user->id,
            'action' => "Memverifikasi konten",
            'description' => "Status diubah dari {$oldStatus} menjadi {$request->status}.",
        ]);

        return response()->json([
            'success' => true,
            'message' => "Konten berhasil diubah statusnya menjadi {$request->status}",
            'data' => $content
        ]);
    }
}
