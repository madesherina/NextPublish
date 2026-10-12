<?php

namespace App\Http\Controllers\Api\Verifikator;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Content;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function statistics()
    {
        // 1. Menunggu Verifikasi (review)
        $waiting = Content::where('status', 'review')->count();

        // 2. Telah Diverifikasi (approved, published, archived)
        $verified = Content::whereIn('status', ['approved', 'published', 'archived'])->count();

        // 3. Perlu Revisi (revision)
        $needsRevision = Content::where('status', 'revision')->count();

        // 4. Total Verifikasi Hari Ini
        $verifiedToday = Content::whereIn('status', ['approved', 'revision', 'rejected'])
            ->whereDate('updated_at', Carbon::today())
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'waiting' => $waiting,
                'verified' => $verified,
                'needs_revision' => $needsRevision,
                'verified_today' => $verifiedToday,
                'total' => Content::whereIn('status', ['review', 'approved', 'revision', 'rejected'])->count() 
            ]
        ]);
    }

    public function queue()
    {
        // Antrian Verifikasi (Konten dengan status review)
        $contents = Content::with('author')
            ->where('status', 'review')
            ->orderBy('updated_at', 'asc')
            ->limit(10)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $contents
        ]);
    }

    public function recent()
    {
        // Konten terbaru (semua status yang relevan)
        $contents = Content::with('author')
            ->whereIn('status', ['review', 'approved', 'revision', 'rejected'])
            ->orderBy('updated_at', 'desc')
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $contents
        ]);
    }
}
