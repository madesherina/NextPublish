<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ContentController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Pengaturan tampilan (publik): nama situs, warna, tema, bahasa
    Route::get('/settings', [\App\Http\Controllers\Api\Admin\SettingController::class, 'publicSettings']);

    // Route Authentication
    Route::prefix('auth')->group(function () {
        // Login
        Route::post('/login', [AuthController::class, 'login']);

        // Route yang membutuhkan login
        Route::middleware('auth:sanctum')->group(function () {
            // Logout
            Route::post('/logout', [AuthController::class, 'logout']);

            // User yang sedang login
            Route::get('/user', [AuthController::class, 'user']);
            Route::post('/user/profile', [AuthController::class, 'updateProfile']);
            Route::put('/user/password', [AuthController::class, 'updatePassword']);
        });
    });

    // Route Content
    Route::middleware('auth:sanctum')->group(function () {
        // Menampilkan semua konten
        Route::get('/contents', [ContentController::class, 'index']);

        // Membuat konten
        Route::post('/contents', [ContentController::class, 'store']);

        // Menampilkan detail konten
        Route::get('/contents/{id}', [ContentController::class, 'show']);

        // Mengubah konten
        Route::put('/contents/{id}', [ContentController::class, 'update']);

        // Mengirim konten untuk verifikasi
        Route::post(
            '/contents/{id}/submit',
            [ContentController::class, 'submitForReview']
        );

        // Menghapus konten
        Route::delete('/contents/{id}', [ContentController::class, 'destroy']);
    });

    // Route Administrator
    Route::middleware(['auth:sanctum', 'role:Administrator'])->prefix('admin')->group(function () {
        // Dashboard
        Route::get('/dashboard/statistics', [\App\Http\Controllers\Api\Admin\DashboardController::class, 'statistics']);
        Route::get('/dashboard/activities', [\App\Http\Controllers\Api\Admin\DashboardController::class, 'activityLogs']);
        
        // Users & Roles
        Route::get('/roles', [\App\Http\Controllers\Api\Admin\UserController::class, 'roles']);
        Route::patch('/users/{id}/toggle-status', [\App\Http\Controllers\Api\Admin\UserController::class, 'toggleStatus']);
        Route::apiResource('/users', \App\Http\Controllers\Api\Admin\UserController::class);
        
        // Settings
        Route::get('/settings', [\App\Http\Controllers\Api\Admin\SettingController::class, 'index']);
        Route::post('/settings', [\App\Http\Controllers\Api\Admin\SettingController::class, 'update']);
        
        // Appeals
        Route::get('/appeals', [\App\Http\Controllers\Api\AppealController::class, 'index']);
        Route::post('/appeals/{id}/review', [\App\Http\Controllers\Api\AppealController::class, 'review']);
    });

    // Route User Appeals
    Route::middleware(['auth:sanctum'])->prefix('appeals')->group(function () {
        Route::get('/my-appeal', [\App\Http\Controllers\Api\AppealController::class, 'myAppeal']);
        Route::post('/', [\App\Http\Controllers\Api\AppealController::class, 'submitAppeal']);
    });

    // Route Verifikator
    Route::middleware(['auth:sanctum', 'role:Verifikator'])->prefix('verifikator')->group(function () {
        // Dashboard
        Route::get('/dashboard/statistics', [\App\Http\Controllers\Api\Verifikator\DashboardController::class, 'statistics']);
        Route::get('/dashboard/queue', [\App\Http\Controllers\Api\Verifikator\DashboardController::class, 'queue']);
        Route::get('/dashboard/recent', [\App\Http\Controllers\Api\Verifikator\DashboardController::class, 'recent']);
        
        // Contents
        Route::get('/contents', [\App\Http\Controllers\Api\Verifikator\ContentController::class, 'index']);
        Route::get('/contents/{id}', [\App\Http\Controllers\Api\Verifikator\ContentController::class, 'show']);
        
        // Review Process
        Route::post('/contents/{id}/verify', [\App\Http\Controllers\Api\Verifikator\ReviewController::class, 'verify']);

        // Activity Logs
        Route::get('/logs', [\App\Http\Controllers\Api\Verifikator\LogController::class, 'index']);
    });

    // Route Publisher
    Route::middleware(['auth:sanctum', 'role:Publisher'])->prefix('publisher')->group(function () {
        // Dashboard
        Route::get('/dashboard/statistics', [\App\Http\Controllers\Api\Publisher\DashboardController::class, 'statistics']);
        
        // Contents (Queue & History)
        Route::get('/contents/queue', [\App\Http\Controllers\Api\Publisher\ContentController::class, 'queue']);
        Route::get('/contents/scheduled', [\App\Http\Controllers\Api\Publisher\ContentController::class, 'scheduled']);
        Route::get('/contents/ready', [\App\Http\Controllers\Api\Publisher\ContentController::class, 'ready']);
        Route::get('/contents/archived', [\App\Http\Controllers\Api\Publisher\ContentController::class, 'archived']);
        Route::get('/contents/{id}', [\App\Http\Controllers\Api\Publisher\ContentController::class, 'show']);
        
        // Publish Actions
        Route::post('/contents/{id}/publish', [\App\Http\Controllers\Api\Publisher\ContentController::class, 'publish']);
        Route::get('/contents/{id}/download', [\App\Http\Controllers\Api\Publisher\ContentController::class, 'downloadZip']);
        Route::post('/contents/{id}/confirm', [\App\Http\Controllers\Api\Publisher\ContentController::class, 'confirmPublish']);
    });
});
