<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Content;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    /**
     * Menampilkan semua konten milik Creator yang sedang login.
     */
    public function index(Request $request)
    {
        $contents = Content::where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Data konten berhasil diambil.',
            'data' => $contents,
        ]);
    }

    /**
     * Menampilkan detail satu konten.
     */
    public function show(Request $request, $id)
    {
        $content = Content::where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'message' => 'Detail konten berhasil diambil.',
            'data' => $content,
        ]);
    }

    /**
     * Membuat konten baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content_type' => ['required', 'string', 'in:image,video'],
            'description' => ['nullable', 'string'],
            'copywriting' => ['nullable', 'string'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
            'images' => ['nullable', 'array'],
            'images.*' => ['image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
            'video_file' => ['nullable', 'mimetypes:video/mp4,video/quicktime,video/x-msvideo', 'max:102400'],
            'copywriting_file' => ['nullable', 'mimes:pdf', 'max:10240'],
            'status' => ['nullable', 'string', 'in:draft,review,published'],
        ], [
            'title.required' => 'Judul konten wajib diisi.',
            'content_type.required' => 'Jenis konten wajib dipilih.',
            'content_type.in' => 'Jenis konten yang dipilih tidak valid. Harap pilih Gambar atau Video.',
            'thumbnail.image' => 'Thumbnail harus berupa gambar.',
            'thumbnail.mimes' => 'Thumbnail harus berformat jpeg, png, jpg, atau webp.',
            'thumbnail.max' => 'Ukuran thumbnail maksimal 5MB.',
            'images.*.image' => 'File gambar konten harus berupa gambar.',
            'images.*.mimes' => 'File gambar konten harus berformat jpeg, png, jpg, atau webp.',
            'images.*.max' => 'Ukuran file gambar konten maksimal 5MB.',
            'video_file.mimetypes' => 'File video harus berformat mp4, mov, atau avi.',
            'video_file.max' => 'Ukuran file video maksimal 100MB.',
            'status.in' => 'Status tidak valid.',
        ]);

        // 1. Simpan file thumbnail ke storage jika diunggah
        $thumbnailPath = $request->hasFile('thumbnail') 
            ? $request->file('thumbnail')->store('contents/thumbnails', 'public') 
            : null;

        // 2. Simpan banyak gambar konten jika jenis konten berupa gambar (carousel)
        $imagesPaths = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $imagesPaths[] = $image->store('contents/images', 'public');
            }
        }

        // 3. Simpan file video ke storage jika diunggah
        $videoPath = $request->hasFile('video_file') 
            ? $request->file('video_file')->store('contents/videos', 'public') 
            : null;

        // 4. Simpan dokumen naskah copywriting PDF jika diunggah
        $copywritingPath = $request->hasFile('copywriting_file') 
            ? $request->file('copywriting_file')->store('contents/copywriting', 'public') 
            : null;

        // 5. Simpan record konten baru ke database melalui Model Content
        $content = Content::create([
            'user_id' => $request->user()->id,
            'created_by' => $request->user()->id,
            'title' => $validated['title'],
            'content_type' => $validated['content_type'],
            'description' => $validated['description'] ?? null,
            'copywriting' => $validated['copywriting'] ?? null,
            'thumbnail' => $thumbnailPath,
            'images' => !empty($imagesPaths) ? $imagesPaths : null,
            'video_file' => $videoPath,
            'copywriting_file' => $copywritingPath,
            'status' => $validated['status'] ?? 'draft',
        ]);

        return response()->json([
            'message' => 'Konten berhasil dibuat.',
            'data' => $content,
        ], 201);
    }

    /**
     * Mengubah/memperbarui data konten.
     */
    public function update(Request $request, $id)
    {
        // Cari konten berdasarkan ID dan pastikan milik Creator yang login
        $content = Content::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'content_type' => ['sometimes', 'required', 'string', 'in:image,video'],
            'description' => ['nullable', 'string'],
            'copywriting' => ['nullable', 'string'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
            'images' => ['nullable', 'array'],
            'images.*' => ['image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
            'video_file' => ['nullable', 'mimetypes:video/mp4,video/quicktime,video/x-msvideo', 'max:102400'],
            'copywriting_file' => ['nullable', 'mimes:pdf', 'max:10240'],
            'status' => ['nullable', 'string', 'in:draft,review,published,approved,rejected,revision'],
        ], [
            'title.required' => 'Judul konten wajib diisi.',
            'content_type.required' => 'Jenis konten wajib dipilih.',
            'content_type.in' => 'Jenis konten yang dipilih tidak valid. Harap pilih Gambar atau Video.',
            'thumbnail.image' => 'Thumbnail harus berupa gambar.',
            'thumbnail.mimes' => 'Thumbnail harus berformat jpeg, png, jpg, atau webp.',
            'thumbnail.max' => 'Ukuran thumbnail maksimal 5MB.',
            'images.*.image' => 'File gambar konten harus berupa gambar.',
            'images.*.mimes' => 'File gambar konten harus berformat jpeg, png, jpg, atau webp.',
            'images.*.max' => 'Ukuran file gambar konten maksimal 5MB.',
            'video_file.mimetypes' => 'File video harus berformat mp4, mov, atau avi.',
            'video_file.max' => 'Ukuran file video maksimal 100MB.',
            'status.in' => 'Status tidak valid.',
        ]);

        // Siapkan array data teks yang akan diperbarui
        $updateData = [
            'title' => $validated['title'] ?? $content->title,
            'content_type' => $validated['content_type'] ?? $content->content_type,
            'description' => $validated['description'] ?? $content->description,
            'copywriting' => $validated['copywriting'] ?? $content->copywriting,
        ];
        if (isset($validated['status'])) {
            $updateData['status'] = $validated['status'];
        }

        // Hapus thumbnail lama dari disk jika ada upload thumbnail baru
        if ($request->hasFile('thumbnail')) {
            if ($content->thumbnail) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($content->thumbnail);
            }
            $updateData['thumbnail'] = $request->file('thumbnail')->store('contents/thumbnails', 'public');
        }

        // Hapus daftar gambar lama dari disk jika ada upload gambar baru
        if ($request->hasFile('images')) {
            if ($content->images) {
                foreach ($content->images as $oldImage) {
                    \Illuminate\Support\Facades\Storage::disk('public')->delete($oldImage);
                }
            }
            $imagesPaths = [];
            foreach ($request->file('images') as $image) {
                $imagesPaths[] = $image->store('contents/images', 'public');
            }
            $updateData['images'] = $imagesPaths;
        }

        // Hapus video lama dari disk jika ada upload video baru
        if ($request->hasFile('video_file')) {
            if ($content->video_file) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($content->video_file);
            }
            $updateData['video_file'] = $request->file('video_file')->store('contents/videos', 'public');
        }

        // Hapus berkas copywriting lama dari disk jika ada upload berkas baru
        if ($request->hasFile('copywriting_file')) {
            if ($content->copywriting_file) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($content->copywriting_file);
            }
            $updateData['copywriting_file'] = $request->file('copywriting_file')->store('contents/copywriting', 'public');
        }

        // Simpan perubahan ke database
        $content->update($updateData);

        return response()->json([
            'message' => 'Konten berhasil diperbarui.',
            'data' => $content,
        ]);
    }

    /**
     * Mengirim konten untuk diverifikasi.
     */
    public function submitForReview(Request $request, $id)
    {
        $content = Content::where('user_id', $request->user()->id)
            ->findOrFail($id);

        if (!in_array($content->status, ['draft', 'revision'])) {
            return response()->json([
                'message' => 'Konten tidak dapat dikirim untuk verifikasi.',
            ], 422);
        }

        $content->update([
            'status' => 'review',
        ]);

        return response()->json([
            'message' => 'Konten berhasil dikirim untuk verifikasi.',
            'data' => $content,
        ]);
    }

    /**
     * Menghapus konten.
     */
    public function destroy(Request $request, $id)
    {
        $content = Content::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $content->delete();

        return response()->json([
            'message' => 'Konten berhasil dihapus.',
        ]);
    }
}
