<?php

namespace App\Http\Controllers\Api\Publisher;

use App\Http\Controllers\Controller;
use App\Models\Content;
use App\Models\PublishQueue;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function statistics()
    {
        // Pastikan konten terjadwal yang waktunya sudah tiba langsung berpindah ke 'ready'
        ContentController::syncDueScheduledContents();

        // Konten yang disetujui (Menunggu Publish)
        $waitingPublish = Content::where('status', 'approved')->count();
        
        // Konten yang terjadwal (Masih menunggu waktu)
        $scheduled = Content::where('status', 'scheduled')->count();
        
        // Konten yang siap dipublikasikan (Waktunya sudah tiba)
        $ready = Content::where('status', 'ready')->count();
        
        // Konten yang sudah diarsipkan (Selesai dipublikasikan)
        $archived = Content::whereNotNull('archived_at')->count();
        
        return response()->json([
            'status' => 'success',
            'data' => [
                'waiting_publish' => $waitingPublish,
                'scheduled' => $scheduled,
                'ready' => $ready,
                'archived' => $archived,
                'total_publish' => $scheduled + $ready + $archived,
            ]
        ]);
    }
}
