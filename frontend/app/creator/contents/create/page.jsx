/**
 * HALAMAN BUAT KONTEN BARU (/creator/contents/create) - Role: CREATOR
 * ---------------------------------------------------------------
 * Creator mengisi judul, deskripsi, jenis konten, caption, lalu
 * mengunggah thumbnail + gambar (carousel) ATAU video.
 *
 * Ada 2 tombol submit:
 *   - "Simpan sebagai Draft" -> status 'draft'  (belum dikirim ke verifikator)
 *   - "Simpan Konten"        -> status 'review' (masuk antrean Verifikator)
 *
 * Data dikirim ke backend: POST /api/v1/contents (format FormData karena ada file).
 */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UploadCloud, FileText, Image as ImageIcon, Video, Layers } from "lucide-react";

export default function CreateContentPage() {
    const router = useRouter();

    // ===== STATE INPUT TEKS =====
    const [title, setTitle] = useState("");               // judul konten (wajib)
    const [description, setDescription] = useState("");   // deskripsi singkat
    const [contentType, setContentType] = useState("image"); // jenis: 'image' atau 'video'
    const [copywriting, setCopywriting] = useState("");   // caption / tagar

    // useRef (bukan useState) karena nilainya cukup disimpan tanpa perlu render ulang.
    // Diisi 'draft' atau 'review' tergantung tombol mana yang diklik.
    const submitStatus = useRef("review");
    
    // ===== STATE FILE UPLOAD =====
    const [thumbnail, setThumbnail] = useState(null);   // 1 gambar sampul
    const [images, setImages] = useState([]);           // banyak gambar (carousel)
    const [video, setVideo] = useState(null);           // 1 file video
    const [copywritingFile, setCopywritingFile] = useState(null); // (cadangan, saat ini belum dipakai)

    const [loading, setLoading] = useState(false);  // true saat proses upload berlangsung
    const [message, setMessage] = useState("");     // pesan error

    // Mengubah FileList dari input multiple menjadi array biasa
    const handleMultipleImagesChange = (e) => {
        if (e.target.files) {
            setImages(Array.from(e.target.files));
        }
    };

    /**
     * Dipanggil saat form di-submit (baik tombol Draft maupun Simpan).
     * Validasi -> susun FormData -> kirim ke API -> kembali ke daftar konten.
     */
    const handleSubmit = async (event) => {
        event.preventDefault();
        const token = localStorage.getItem("token"); // token login untuk otorisasi API

        // Validasi sederhana di sisi frontend
        if (!token) {
            setMessage("Sesi login tidak ditemukan.");
            return;
        }

        if (!title.trim()) {
            setMessage("Judul konten wajib diisi.");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            // FormData dipakai karena kita mengirim FILE (tidak bisa pakai JSON biasa)
            const formData = new FormData();
            formData.append("title", title);
            formData.append("content_type", contentType);
            formData.append("status", submitStatus.current);
            if (description) formData.append("description", description);
            if (copywriting) formData.append("copywriting", copywriting);
            
            if (thumbnail) formData.append("thumbnail", thumbnail);
            
            // Kirim file sesuai jenis konten: gambar -> images[] (array), video -> video_file
            if (contentType === 'image' && images.length > 0) {
                images.forEach((img) => formData.append("images[]", img));
            }
            if (contentType === 'video' && video) {
                formData.append("video_file", video);
            }


            // Catatan: Content-Type TIDAK diset manual, browser otomatis mengisi
            // 'multipart/form-data' beserta boundary-nya.
            const response = await fetch("http://127.0.0.1:8000/api/v1/contents", {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Gagal membuat konten.");
                return;
            }

            // Berhasil -> kembali ke halaman daftar konten
            router.push("/creator/contents");
        } catch (error) {
            console.error(error);
            setMessage("Tidak dapat terhubung ke server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-content-page">
            {/* PAGE HEADER */}
            <section className="create-content-heading">
                <div>
                    <span className="dashboard-label">CONTENT CREATION</span>
                    <h2>Buat Konten Baru</h2>
                    <p>Mulai membuat konten baru dan siapkan aset-asetnya.</p>
                </div>
                <Link href="/creator/contents" className="back-button">← Kembali ke Konten</Link>
            </section>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="create-content-form" style={{ display: 'block', width: '100%' }}>
                
                {/* FULL WIDTH MAIN AREA */}
                <div className="create-form-main" style={{ width: '100%' }}>
                    
                    <div className="create-form-card" style={{ padding: '32px' }}>
                        
                        {/* TEXT INPUTS (TOP GRID) */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginBottom: '32px' }}>
                            
                            {/* LEFT TEXT COLUMN */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {/* TITLE */}
                                <div className="form-group">
                                    <label htmlFor="title">Judul Konten <span>*</span></label>
                                    <input
                                        id="title"
                                        type="text"
                                        placeholder="Contoh: Tips Produktivitas untuk Kreator Konten"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                    />
                                </div>

                                {/* DESCRIPTION */}
                                    <div className="form-group">
                                        <label htmlFor="description">Deskripsi Konten</label>
                                        <textarea
                                            id="description"
                                            placeholder="Tuliskan gambaran singkat mengenai konten yang akan dibuat..."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            rows={4}
                                        />
                                    </div>
                            </div>

                            {/* RIGHT TEXT COLUMN */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                {/* CONTENT TYPE */}
                                <div className="form-group">
                                    <label htmlFor="contentType">Jenis Konten <span>*</span></label>
                                    <select 
                                        id="contentType"
                                        value={contentType}
                                        onChange={(e) => setContentType(e.target.value)}
                                        style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border)', background: '#fff', fontSize: '14px', outline: 'none' }}
                                    >
                                        <option value="image">Gambar / Poster / Carousel</option>
                                        <option value="video">Video (Reels / TikTok / Short)</option>
                                    </select>
                                </div>

                                {/* COPYWRITING */}
                                    <div className="form-group">
                                        <label htmlFor="copywriting">Caption atau Tagar</label>
                                        <textarea
                                            id="copywriting"
                                            placeholder="Contoh: #Produktivitas #TipsKerja..."
                                            value={copywriting}
                                            onChange={(e) => setCopywriting(e.target.value)}
                                            rows={4}
                                        />
                                    </div>
                            </div>
                        </div>

                        {/* ASSET MULTIMEDIA UPLOADS (BOTTOM FULL WIDTH) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', borderTop: '1px solid var(--border)', paddingTop: '32px' }}>
                            {/* THUMBNAIL UPLOAD (ALWAYS SHOW) */}
                                <div className="form-group">
                                    <label><ImageIcon size={16} style={{ display: 'inline', marginRight: '6px' }}/> Upload Thumbnail (Wajib 1 Gambar)</label>
                                    <div className="file-upload-box">
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                                        />
                                        {thumbnail 
                                            ? <span className="file-name">Terpilih: {thumbnail.name}</span>
                                            : <span className="file-name" style={{ color: 'var(--text-secondary)' }}>Klik untuk unggah Thumbnail</span>
                                        }
                                    </div>
                                    <span className="form-helper">Maks 5MB. Format: JPG, PNG, WEBP.</span>
                                </div>

                            {/* FIELD UPLOAD DINAMIS: yang muncul tergantung pilihan jenis konten */}
                            {contentType === 'image' && (
                                <div className="form-group">
                                    <label><Layers size={16} style={{ display: 'inline', marginRight: '6px' }}/> Upload Gambar Konten (Bisa Lebih dari 1)</label>
                                    <div className="file-upload-box">
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            multiple
                                            onChange={handleMultipleImagesChange}
                                        />
                                        {images.length > 0 
                                            ? <span className="file-name">Terpilih: {images.length} Gambar</span>
                                            : <span className="file-name" style={{ color: 'var(--text-secondary)' }}>Klik untuk memilih beberapa gambar sekaligus</span>
                                        }
                                    </div>
                                    {/* Pratinjau gambar: URL.createObjectURL membuat link sementara dari file lokal */}
                                    {images.length > 0 && (
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                                            {images.map((img, idx) => (
                                                <img 
                                                    key={idx}
                                                    src={URL.createObjectURL(img)} 
                                                    alt={`Preview ${idx}`} 
                                                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border)' }} 
                                                />
                                            ))}
                                        </div>
                                    )}
                                    <span className="form-helper">Pilih beberapa file sekaligus untuk poster berseri (carousel).</span>
                                </div>
                            )}

                            {contentType === 'video' && (
                                <div className="form-group">
                                    <label><Video size={16} style={{ display: 'inline', marginRight: '6px' }}/> Upload Video Utama</label>
                                    <div className="file-upload-box">
                                        <input 
                                            type="file" 
                                            accept="video/mp4,video/quicktime,video/x-msvideo"
                                            onChange={(e) => setVideo(e.target.files?.[0] || null)}
                                        />
                                        {video 
                                            ? <span className="file-name">Terpilih: {video.name}</span>
                                            : <span className="file-name" style={{ color: 'var(--text-secondary)' }}>Klik untuk unggah Video</span>
                                    }
                                    </div>
                                    <span className="form-helper">Maks 100MB. Format: MP4, MOV, AVI.</span>
                                </div>
                            )}

                        </div>

                        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '32px 0' }} />

                        {message && <div className="form-message" style={{ marginBottom: "24px" }}>{message}</div>}

                        {/* ACTION AT THE BOTTOM */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            
                            {/* TOMBOL DRAFT: set status 'draft' dulu, lalu form ter-submit */}
                            <button 
                                type="submit" 
                                onClick={() => submitStatus.current = 'draft'}
                                disabled={loading}
                                style={{ 
                                    background: 'rgba(56, 179, 115, 0.15)', 
                                    color: 'var(--primary)', 
                                    padding: '10px 24px', 
                                    borderRadius: '10px', 
                                    fontSize: '13px', 
                                    fontWeight: 700,
                                    border: 'none',
                                    outline: 'none',
                                    cursor: 'pointer',
                                    transition: 'background 0.2s ease'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(56, 179, 115, 0.25)'}
                                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(56, 179, 115, 0.15)'}
                            >
                                Simpan sebagai Draft
                            </button>

                            {/* TOMBOL BATAL & SIMPAN (status 'review' -> dikirim ke Verifikator) */}
                            <div style={{ display: "flex", gap: "12px", alignItems: 'center' }}>
                                <Link href="/creator/contents" className="create-cancel-button" style={{ margin: 0, display: 'inline-flex', alignItems: 'center' }}>Batal</Link>
                                <button 
                                    type="submit" 
                                    onClick={() => submitStatus.current = 'review'}
                                    className="create-submit-button" 
                                    disabled={loading} 
                                    style={{ margin: 0 }}
                                >
                                    {loading ? "Menyimpan..." : "Simpan Konten"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}