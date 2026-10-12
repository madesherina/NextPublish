"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { UploadCloud, FileText, Image as ImageIcon, Video, Layers } from "lucide-react";

export default function EditContentPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id;

    const [title, setTitle] = useState("");
    const [contentType, setContentType] = useState("image");
    const [description, setDescription] = useState("");
    const [copywriting, setCopywriting] = useState("");
    const submitStatus = useRef("review");
    
    // To show existing files (if any)
    const [existingThumbnail, setExistingThumbnail] = useState(null);
    const [existingImages, setExistingImages] = useState([]);
    const [existingVideo, setExistingVideo] = useState(null);
    const [existingCopywritingFile, setExistingCopywritingFile] = useState(null);

    const [thumbnail, setThumbnail] = useState(null);
    const [images, setImages] = useState([]);
    const [video, setVideo] = useState(null);
    const [copywritingFile, setCopywritingFile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchContent();
    }, []);

    const fetchContent = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Sesi login tidak ditemukan.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`http://127.0.0.1:8000/api/v1/contents/${id}`, {
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Gagal mengambil data konten.");
                return;
            }

            setTitle(data.data.title || "");
            setContentType(data.data.content_type || "image");
            setDescription(data.data.description || "");
            setCopywriting(data.data.copywriting || "");
            
            setExistingThumbnail(data.data.thumbnail || null);
            setExistingImages(data.data.images || []);
            setExistingVideo(data.data.video_file || null);
            setExistingCopywritingFile(data.data.copywriting_file || null);

        } catch (error) {
            console.error(error);
            setMessage("Tidak dapat terhubung ke server.");
        } finally {
            setLoading(false);
        }
    };

    const handleMultipleImagesChange = (e) => {
        if (e.target.files) {
            setImages(Array.from(e.target.files));
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Sesi login tidak ditemukan.");
            return;
        }

        if (!title.trim()) {
            setMessage("Judul konten wajib diisi.");
            return;
        }

        setSaving(true);
        setMessage("");

        try {
            const formData = new FormData();
            formData.append("_method", "PUT");
            formData.append("title", title);
            formData.append("content_type", contentType);
            formData.append("status", submitStatus.current);
            if (description) formData.append("description", description);
            if (copywriting) formData.append("copywriting", copywriting);
            
            if (thumbnail) formData.append("thumbnail", thumbnail);
            
            if (contentType === 'image' && images.length > 0) {
                images.forEach((img) => formData.append("images[]", img));
            }
            if (contentType === 'video' && video) {
                formData.append("video_file", video);
            }


            const response = await fetch(`http://127.0.0.1:8000/api/v1/contents/${id}`, {
                method: "POST", // Use POST with _method=PUT to support file uploads
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Gagal memperbarui konten.");
                return;
            }

            router.push("/creator/contents");
        } catch (error) {
            console.error(error);
            setMessage("Tidak dapat terhubung ke server.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="edit-loading">
                <div className="loading-circle"></div>
                <p>Memuat data konten...</p>
            </div>
        );
    }

    return (
        <div className="edit-content-page">
            {/* HEADER */}
            <section className="edit-content-heading">
                <div>
                    <span className="dashboard-label">CONTENT EDITOR</span>
                    <h2>Edit Konten</h2>
                    <p>Perbarui informasi dan file konten sebelum melanjutkan ke proses berikutnya.</p>
                </div>
                <Link href="/creator/contents" className="back-button">← Kembali ke Konten</Link>
            </section>            {/* FORM */}
            <form onSubmit={handleSubmit} className="edit-content-form" style={{ display: 'block', width: '100%' }}>
                
                {/* FULL WIDTH MAIN AREA */}
                <div className="edit-form-main" style={{ width: '100%' }}>
                    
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
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                    />
                                </div>

                                {/* DESCRIPTION */}
                                    <div className="form-group">
                                        <label htmlFor="description">Deskripsi Konten</label>
                                        <textarea
                                            id="description"
                                            rows={4}
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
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
                                            value={copywriting}
                                            onChange={(e) => setCopywriting(e.target.value)}
                                            rows={4}
                                        />
                                    </div>
                            </div>
                        </div>

                        {/* ASSET MULTIMEDIA UPLOADS (BOTTOM FULL WIDTH) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', borderTop: '1px solid var(--border)', paddingTop: '32px' }}>
                            
                                <div className="form-group">
                                    <label><ImageIcon size={16} style={{ display: 'inline', marginRight: '6px' }}/> Ganti Thumbnail</label>
                                    {existingThumbnail && !thumbnail && (
                                        <div style={{ marginBottom: '12px' }}>
                                            <img 
                                                src={`http://127.0.0.1:8000/storage/${existingThumbnail}`} 
                                                alt="Current Thumbnail" 
                                                style={{ width: '160px', height: '160px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }} 
                                            />
                                        </div>
                                    )}
                                    <div className="file-upload-box">
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                                        />
                                        {thumbnail 
                                            ? <span className="file-name">Terpilih: {thumbnail.name}</span>
                                            : <span className="file-name" style={{ color: 'var(--text-secondary)' }}>Klik untuk unggah Thumbnail baru</span>
                                        }
                                    </div>
                                </div>

                            {/* MULTIPLE IMAGES UPLOAD */}
                            {contentType === 'image' && (
                                <div className="form-group">
                                    <label><Layers size={16} style={{ display: 'inline', marginRight: '6px' }}/> Ganti Gambar Konten</label>
                                    {existingImages.length > 0 && images.length === 0 && (
                                        <div style={{ marginBottom: '12px' }}>
                                            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '8px', fontStyle: 'italic' }}>
                                                Mengunggah file baru akan menggantikan file-file ini:
                                            </p>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                {existingImages.map((img, idx) => (
                                                    <img 
                                                        key={idx}
                                                        src={`http://127.0.0.1:8000/storage/${img}`} 
                                                        alt={`Current Image ${idx}`} 
                                                        style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border)' }} 
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    <div className="file-upload-box">
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            multiple
                                            onChange={handleMultipleImagesChange}
                                        />
                                        {images.length > 0 
                                            ? <span className="file-name">Terpilih: {images.length} Gambar</span>
                                            : <span className="file-name" style={{ color: 'var(--text-secondary)' }}>Klik untuk unggah sekumpulan gambar baru</span>
                                        }
                                    </div>
                                    {images.length > 0 && (
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                                            {images.map((img, idx) => (
                                                <img 
                                                    key={idx}
                                                    src={URL.createObjectURL(img)} 
                                                    alt={`New Preview ${idx}`} 
                                                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border)' }} 
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* VIDEO UPLOAD */}
                            {contentType === 'video' && (
                                <div className="form-group">
                                    <label><Video size={16} style={{ display: 'inline', marginRight: '6px' }}/> Ganti Video</label>
                                    {existingVideo && !video && (
                                        <div style={{ marginBottom: '12px' }}>
                                            <video 
                                                src={`http://127.0.0.1:8000/storage/${existingVideo}`} 
                                                controls 
                                                style={{ width: '300px', maxHeight: '200px', borderRadius: '8px', border: '1px solid var(--border)', background: '#000' }} 
                                            />
                                        </div>
                                    )}
                                    <div className="file-upload-box">
                                        <input 
                                            type="file" 
                                            accept="video/mp4,video/quicktime,video/x-msvideo"
                                            onChange={(e) => setVideo(e.target.files?.[0] || null)}
                                        />
                                        {video 
                                            ? <span className="file-name">Terpilih: {video.name}</span>
                                            : <span className="file-name" style={{ color: 'var(--text-secondary)' }}>Klik untuk unggah Video baru</span>
                                        }
                                    </div>
                                </div>
                            )}

                        </div>

                        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '32px 0' }} />

                        {message && <div className="form-message" style={{ marginBottom: "24px" }}>{message}</div>}

                        {/* ACTION AT THE BOTTOM */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            
                            {/* DRAFT BUTTON ON LEFT */}
                            <button 
                                type="submit" 
                                onClick={() => submitStatus.current = 'draft'}
                                disabled={saving}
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

                            {/* CANCEL & SAVE BUTTONS ON RIGHT */}
                            <div style={{ display: "flex", gap: "12px", alignItems: 'center' }}>
                                <Link href="/creator/contents" className="create-cancel-button" style={{ margin: 0, display: 'inline-flex', alignItems: 'center' }}>Batal</Link>
                                <button 
                                    type="submit" 
                                    onClick={() => submitStatus.current = 'review'}
                                    className="create-submit-button" 
                                    disabled={saving} 
                                    style={{ margin: 0 }}
                                >
                                    {saving ? "Menyimpan..." : "Simpan Perubahan"}
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            </form>
        </div>
    );
}