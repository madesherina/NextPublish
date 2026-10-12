<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

use Illuminate\Support\Facades\Schedule;
use App\Models\PublishQueue;
use App\Models\Content;

Schedule::call(function () {
    // Cari semua konten yang terjadwal dan waktunya sudah tiba
    $queues = PublishQueue::where('queue_status', 'pending')
        ->where('scheduled_at', '<=', now())
        ->get();

    foreach ($queues as $queue) {
        $content = Content::find($queue->content_id);
        if ($content && $content->status === 'scheduled') {
            $content->status = 'ready';
            $content->save();
        }
    }
})->everyMinute();
