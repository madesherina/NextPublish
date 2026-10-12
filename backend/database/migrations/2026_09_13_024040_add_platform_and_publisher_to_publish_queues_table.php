<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('publish_queues', function (Blueprint $table) {
            $table->string('platform')->nullable()->after('scheduled_at');
            $table->foreignId('publisher_id')->nullable()->after('platform')->constrained('users')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('publish_queues', function (Blueprint $table) {
            $table->dropForeign(['publisher_id']);
            $table->dropColumn(['platform', 'publisher_id']);
        });
    }
};
