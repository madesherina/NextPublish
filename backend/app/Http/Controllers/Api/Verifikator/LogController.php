<?php

namespace App\Http\Controllers\Api\Verifikator;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ActivityLog;

class LogController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search', '');
        
        $query = ActivityLog::where('user_id', auth()->id());

        if ($search) {
            $query->where('description', 'like', "%{$search}%")
                  ->orWhere('action', 'like', "%{$search}%");
        }

        $logs = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $logs
        ]);
    }
}
