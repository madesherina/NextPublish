<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Content;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function statistics()
    {
        $totalUsers = User::count();
        $totalContents = Content::count();
        
        $pendingContents = Content::whereIn('status', ['review', 'revision', 'approved', 'scheduled'])->count();
        $archivedContents = Content::where('status', 'archived')->count();
        $publishedContents = Content::where('status', 'published')->count();

        // Roles distribution
        $rolesDistribution = \Spatie\Permission\Models\Role::all()->map(function($role) {
            return [
                'name' => $role->name,
                'total' => \Illuminate\Support\Facades\DB::table('model_has_roles')->where('role_id', $role->id)->count()
            ];
        });

        // Status distribution
        $statusDistribution = Content::selectRaw('status, count(*) as total')->groupBy('status')->get();

        // Recent contents
        $recentContents = Content::with('user:id,name')->latest()->take(5)->get(['id', 'title', 'user_id', 'status', 'created_at']);

        return response()->json([
            'status' => 'success',
            'data' => [
                'total_users' => $totalUsers,
                'total_contents' => $totalContents,
                'pending_contents' => $pendingContents,
                'published_contents' => $publishedContents,
                'archived_contents' => $archivedContents,
                'roles_distribution' => $rolesDistribution,
                'status_distribution' => $statusDistribution,
                'recent_contents' => $recentContents
            ]
        ]);
    }

    public function activityLogs(Request $request)
    {
        $limit = $request->query('limit', 10);
        $logs = ActivityLog::with('user:id,name')->latest()->take($limit)->get();

        return response()->json([
            'status' => 'success',
            'data' => $logs
        ]);
    }
}
