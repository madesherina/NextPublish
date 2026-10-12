<?php

namespace App\Http\Controllers\Api\Verifikator;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Content;

class ContentController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status', 'review'); // review or history
        $search = $request->query('search', '');
        
        $query = Content::with('author');

        if ($search) {
            $query->where('title', 'like', "%{$search}%");
        }

        if ($status === 'history') {
            // history: already verified by verifikators (approved, revision, rejected, published, archived)
            // ideally we check if it was verified by THIS user, but for now we'll just return all verified
            $query->whereIn('status', ['approved', 'revision', 'rejected', 'published', 'archived']);
            $query->orderBy('updated_at', 'desc');
        } else {
            // queue: waiting for verification
            $query->where('status', 'review');
            $query->orderBy('created_at', 'asc');
        }

        $contents = $query->paginate(10);

        return response()->json([
            'success' => true,
            'data' => $contents
        ]);
    }

    public function show($id)
    {
        $content = Content::with('author')->find($id);

        if (!$content) {
            return response()->json([
                'success' => false,
                'message' => 'Konten tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $content
        ]);
    }
}
