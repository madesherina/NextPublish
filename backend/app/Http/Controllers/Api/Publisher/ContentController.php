<?php

namespace App\Http\Controllers\Api\Publisher;

use App\Http\Controllers\Controller;
use App\Models\Content;
use App\Models\PublishQueue;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class ContentController extends Controller
{
    // Antrian Publish (Hanya yang disetujui Verifikator)
    public function queue()
    {
        $contents = Content::with('user:id,name')
            ->where('status', 'approved')
            ->orderBy('updated_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $contents
        ]);
    }

    // Terjadwal (Yang belum siap)
    public function scheduled()
    {
        $contents = Content::with(['user:id,name'])
            ->where('status', 'scheduled')
            ->orderBy('updated_at', 'desc')
            ->get();

        $contents->map(function ($content) {
            $queue = PublishQueue::where('content_id', $content->id)->latest()->first();
            if ($queue) {
                $content->platform = $queue->platform;
                $content->scheduled_at = $queue->scheduled_at;
            }
            return $content;
        });

        return response()->json([
            'status' => 'success',
            'data' => $contents
        ]);
    }

    // Siap Dipublikasikan (Yang sudah ready)
    public function ready()
    {
        $contents = Content::with(['user:id,name'])
            ->where('status', 'ready')
            ->orderBy('updated_at', 'desc')
            ->get();

        $contents->map(function ($content) {
            $queue = PublishQueue::where('content_id', $content->id)->latest()->first();
            if ($queue) {
                $content->platform = $queue->platform;
                $content->scheduled_at = $queue->scheduled_at;
            }
            return $content;
        });

        return response()->json([
            'status' => 'success',
            'data' => $contents
        ]);
    }

    // Arsip (Sudah dipublikasikan)
    public function archived()
    {
        $contents = Content::with(['user:id,name'])
            ->whereNotNull('archived_at')
            ->orderBy('archived_at', 'desc')
            ->get();

        $contents->map(function ($content) {
            $queue = PublishQueue::where('content_id', $content->id)->latest()->first();
            if ($queue) {
                $content->platform = $queue->platform;
                $content->scheduled_at = $queue->scheduled_at;
                $content->published_at = $queue->published_at;
                $content->publisher_id = $queue->publisher_id;
            }
            return $content;
        });

        return response()->json([
            'status' => 'success',
            'data' => $contents
        ]);
    }

    // Detail Konten
    public function show($id)
    {
        $content = Content::with(['user:id,name'])->find($id);

        if (!$content) {
            return response()->json(['status' => 'error', 'message' => 'Konten tidak ditemukan'], 404);
        }

        // Get latest publish queue if exists
        $queue = PublishQueue::where('content_id', $id)->latest()->first();
        if ($queue) {
            $content->publish_queue = $queue;
        }

        return response()->json([
            'status' => 'success',
            'data' => $content
        ]);
    }

    // Publish (Sekarang atau Jadwalkan)
    public function publish(Request $request, $id)
    {
        $request->validate([
            'platform' => 'required|string',
            'publish_type' => 'required|in:now,schedule',
            'scheduled_date' => 'nullable|required_if:publish_type,schedule|date',
            'scheduled_time' => 'nullable|required_if:publish_type,schedule'
        ]);

        $content = Content::find($id);

        if (!$content) {
            return response()->json(['status' => 'error', 'message' => 'Konten tidak ditemukan'], 404);
        }

        if (!in_array($content->status, ['approved', 'scheduled'])) {
            return response()->json(['status' => 'error', 'message' => 'Konten belum disetujui atau tidak valid untuk dipublish'], 422);
        }

        $user = auth()->user();

        // Update or create Publish Queue
        $queue = PublishQueue::firstOrNew(['content_id' => $content->id]);
        $queue->platform = $request->platform;
        $queue->publisher_id = $user->id;

        if ($request->publish_type === 'now') {
            $queue->scheduled_at = Carbon::now();
            $queue->published_at = null;
            $queue->queue_status = 'pending';
            $content->status = 'ready';
            $content->archived_at = null;
            
            ActivityLog::create([
                'user_id' => $user->id,
                'action' => "Memproses publikasi instan",
                'description' => "Konten siap dipublikasikan sekarang di platform {$request->platform}.",
            ]);
        } else {
            $scheduledAt = Carbon::parse($request->scheduled_date . ' ' . $request->scheduled_time);
            $queue->scheduled_at = $scheduledAt;
            $queue->queue_status = 'pending';
            $content->status = 'scheduled';
            
            ActivityLog::create([
                'user_id' => $user->id,
                'action' => "Menjadwalkan konten",
                'description' => "Konten dijadwalkan pada {$scheduledAt->format('d/m/Y H:i')} di platform {$request->platform}.",
            ]);
        }

        $queue->save();
        $content->save();

        return response()->json([
            'status' => 'success',
            'message' => $request->publish_type === 'now' ? 'Konten siap dipublikasikan' : 'Konten berhasil dijadwalkan',
            'data' => $content
        ]);
    }

    // Download ZIP
    public function downloadZip($id)
    {
        $content = Content::find($id);

        if (!$content) {
            return response()->json(['status' => 'error', 'message' => 'Konten tidak ditemukan'], 404);
        }

        if (!in_array($content->status, ['ready', 'published'])) {
            return response()->json(['status' => 'error', 'message' => 'Konten belum siap dipublikasikan'], 403);
        }

        $zip = new \ZipArchive;
        $fileName = 'NexPublish_' . \Illuminate\Support\Str::slug($content->title) . '.zip';
        $zipPath = storage_path('app/public/' . $fileName);

        if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) === TRUE) {
            // Tambahkan Video
            if ($content->video_file && \Illuminate\Support\Facades\Storage::disk('public')->exists($content->video_file)) {
                $zip->addFile(\Illuminate\Support\Facades\Storage::disk('public')->path($content->video_file), 'video_' . basename($content->video_file));
            }
            
            // Tambahkan Thumbnail
            if ($content->thumbnail && \Illuminate\Support\Facades\Storage::disk('public')->exists($content->thumbnail)) {
                $zip->addFile(\Illuminate\Support\Facades\Storage::disk('public')->path($content->thumbnail), 'thumbnail_' . basename($content->thumbnail));
            }
            
            // Tambahkan Gambar-gambar lain
            if ($content->images && is_array($content->images)) {
                foreach ($content->images as $i => $img) {
                    if (\Illuminate\Support\Facades\Storage::disk('public')->exists($img)) {
                        $zip->addFile(\Illuminate\Support\Facades\Storage::disk('public')->path($img), 'image_' . ($i+1) . '_' . basename($img));
                    }
                }
            }
            
            // Tambahkan File Copywriting (lampiran)
            if ($content->copywriting_file && \Illuminate\Support\Facades\Storage::disk('public')->exists($content->copywriting_file)) {
                $zip->addFile(\Illuminate\Support\Facades\Storage::disk('public')->path($content->copywriting_file), 'attachment_' . basename($content->copywriting_file));
            }
            
            // Tambahkan Text Copywriting
            if ($content->copywriting) {
                $zip->addFromString('copywriting.txt', $content->copywriting);
            }
            
            $zip->close();
        }

        return response()->download($zipPath)->deleteFileAfterSend(true);
    }

    // Konfirmasi Publish
    public function confirmPublish($id)
    {
        $content = Content::find($id);

        if (!$content) {
            return response()->json(['status' => 'error', 'message' => 'Konten tidak ditemukan'], 404);
        }

        if ($content->status !== 'ready') {
            return response()->json(['status' => 'error', 'message' => 'Konten belum siap dipublikasikan atau sudah diarsipkan'], 422);
        }

        $user = auth()->user();
        
        $queue = PublishQueue::where('content_id', $content->id)->latest()->first();
        if ($queue) {
            $queue->published_at = Carbon::now();
            $queue->queue_status = 'published';
            $queue->publisher_id = $user->id; // set publisher yang konfirmasi
            $queue->save();
        }

        $content->status = 'published';
        $content->archived_at = Carbon::now();
        $content->save();

        ActivityLog::create([
            'user_id' => $user->id,
            'action' => "Mengkonfirmasi publikasi konten",
            'description' => "Konten '{$content->title}' telah sukses dipublikasikan dan diarsipkan.",
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Konten berhasil dikonfirmasi dan masuk ke arsip',
            'data' => $content
        ]);
    }
}
