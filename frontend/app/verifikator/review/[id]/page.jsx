/**
 * HALAMAN REVIEW KONTEN (/verifikator/review/[id]) - Role: VERIFIKATOR
 * ---------------------------------------------------------------
 * [id] = parameter dinamis di URL, yaitu ID konten yang sedang direview.
 *
 * Verifikator melihat setiap bagian konten (judul, deskripsi, thumbnail,
 * gambar, video, caption, file) dan bisa memberi CATATAN REVISI per bagian.
 * Lalu memilih keputusan akhir:
 *   - 'approved' (Setujui) -> konten lanjut ke Publisher
 *   - 'revision' (Revisi)  -> konten dikembalikan ke Creator beserta catatannya
 *
 * API yang dipakai:
 *   GET  /api/v1/verifikator/contents/{id}         -> ambil detail konten
 *   POST /api/v1/verifikator/contents/{id}/verify  -> kirim keputusan + catatan
 */
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
    Check, X, FileText, ChevronLeft, Image as ImageIcon, Video, Download, AlertCircle, Save
} from "lucide-react";
import { useSettings } from "@/components/SettingsContext";

// Komponen kecil yang dipakai berulang untuk setiap bagian konten.
// Kiri: tampilan isi konten (contentView). Kanan: textarea catatan revisi.
// Props:
//   label        -> judul bagian (mis. "Judul Konten")
//   fieldName    -> kunci untuk menyimpan catatan di state `notes` (mis. "title")
//   contentView  -> elemen JSX yang menampilkan isi konten
//   showNote     -> tampilkan kolom catatan atau tidak
//   noteValue / onNoteChange -> nilai & handler textarea catatan
const ReviewRow = ({ label, fieldName, contentView, showNote = true, noteValue, onNoteChange }) => (
    <div style={{ display: 'flex', gap: '32px', marginBottom: '32px', paddingBottom: '32px', borderBottom: '1px dashed var(--border)' }}>
        {/* Sisi Konten */}
        <div style={{ flex: showNote ? '1 1 60%' : '1 1 100%', minWidth: 0 }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '4px', height: '16px', background: 'var(--primary)', borderRadius: '4px' }}></div>
                {label}
            </h3>
            <div style={{ background: 'var(--surface-soft)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                {contentView}
            </div>
        </div>
        
        {/* Sisi Catatan */}
        {showNote && (
            <div style={{ flex: '1 1 40%', minWidth: '300px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FileText size={16} /> Catatan Revisi untuk {label}
                </h4>
                <textarea 
                    value={noteValue || ""}
                    onChange={(e) => onNoteChange(fieldName, e.target.value)}
                    placeholder={`Tulis catatan spesifik untuk perbaikan ${label.toLowerCase()} jika ada...`}
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none', resize: 'vertical', minHeight: '120px', lineHeight: '1.5' }}
                />
            </div>
        )}
    </div>
);

export default function DetailedReviewPage() {
    const { id } = useParams();   // ambil ID konten dari URL
    const router = useRouter();
    const { settings } = useSettings();
    
    // ===== STATE =====
    const [content, setContent] = useState(null);       // data konten dari server
    const [loading, setLoading] = useState(true);       // true saat data sedang dimuat
    const [submitting, setSubmitting] = useState(false); // true saat keputusan sedang dikirim
    
    const [verifyStatus, setVerifyStatus] = useState(""); // keputusan: 'approved' / 'revision'
    
    // Catatan revisi per bagian, bentuknya objek, contoh:
    // { title: "Judul kurang menarik", image_0: "Gambar buram", general: "..." }
    const [notes, setNotes] = useState({});

    // Ambil detail konten saat halaman dibuka (atau saat id berubah)
    useEffect(() => {
        const fetchContent = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;

            try {
                const res = await fetch(`http://127.0.0.1:8000/api/v1/verifikator/contents/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                
                if (data.success) {
                    setContent(data.data);
                } else {
                    alert("Konten tidak ditemukan");
                    router.push("/verifikator/queue");
                }
            } catch (error) {
                console.error("Gagal memuat konten", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchContent();
    }, [id, router]);

    // Update catatan untuk satu bagian tanpa menghapus catatan bagian lain
    const handleNoteChange = (field, value) => {
        setNotes(prev => ({ ...prev, [field]: value }));
    };

    /**
     * Mengirim keputusan verifikasi ke backend.
     * Catatan yang kosong dibuang dulu agar data yang tersimpan bersih.
     */
    const submitVerification = async () => {
        // Wajib memilih Setujui / Revisi terlebih dahulu
        if (!verifyStatus) {
            alert("Silakan pilih tindakan verifikasi (Setujui atau Revisi).");
            return;
        }

        setSubmitting(true);
        const token = localStorage.getItem("token");

        // Buang catatan yang isinya kosong / hanya spasi
        const cleanedNotes = {};
        Object.keys(notes).forEach(key => {
            if (notes[key].trim() !== "") {
                cleanedNotes[key] = notes[key];
            }
        });

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/verifikator/contents/${id}/verify`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({
                    status: verifyStatus,
                    // Jika tidak ada catatan sama sekali, kirim null
                    revision_notes: Object.keys(cleanedNotes).length > 0 ? cleanedNotes : null
                })
            });
            const data = await res.json();
            
            if (res.ok) {
                alert("Verifikasi berhasil disimpan!");
                router.push("/verifikator/queue");
            } else {
                alert(data.message || "Gagal memverifikasi konten.");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan sistem.");
        } finally {
            setSubmitting(false);
        }
    };

    // ===== FUNGSI BANTU TAMPILAN =====

    // Warna badge berdasarkan status konten
    const getStatusStyle = (status) => {
        switch (status) {
            case 'review': return { background: 'var(--warning-light)', color: 'var(--warning)' };
            case 'approved': return { background: 'var(--success-light)', color: 'var(--success)' };
            case 'revision': return { background: 'var(--revision-light)', color: 'var(--revision)' };
            case 'rejected': return { background: 'var(--danger-light)', color: 'var(--danger)' };
            case 'published': return { background: 'var(--published-light)', color: 'var(--published)' };
            default: return { background: 'var(--draft-light)', color: 'var(--draft)' };
        }
    };

    // Mengubah kode status (bahasa Inggris) menjadi label bahasa Indonesia
    const getStatusLabel = (status) => {
        switch (status) {
            case 'review': return 'Ditinjau';
            case 'approved': return 'Disetujui';
            case 'revision': return 'Perlu Revisi';
            case 'rejected': return 'Ditolak';
            case 'published': return 'Dipublikasikan';
            case 'archived': return 'Diarsipkan';
            case 'draft': return 'Draft';
            default: return status;
        }
    };

    // Format tanggal ke gaya Indonesia, contoh: "28 Okt 2026 11.04"
    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' });
    };

    // Tampilkan spinner selama data belum selesai dimuat
    if (loading) {
        return (
            <div style={{ padding: '40px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '16px' }}>
                <div style={{ width: '40px', height: '40px', border: '4px solid var(--border)', borderTop: '4px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                <div style={{ color: 'var(--text-secondary)' }}>Memuat detail konten...</div>
            </div>
        );
    }

    if (!content) return null;



    return (
        <div style={{ padding: '32px', maxWidth: '1200px', margin: '0 auto', background: 'var(--background)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <button onClick={() => router.push('/verifikator/queue')} style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                        <ChevronLeft size={20} color="var(--text-primary)" />
                    </button>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Review Konten Spesifik</h1>
                            <span style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '20px', ...getStatusStyle(content.status), fontWeight: '600' }}>
                                {getStatusLabel(content.status)}
                            </span>
                        </div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>Berikan catatan terpisah untuk masing-masing bagian yang dirasa kurang pas.</p>
                    </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--surface)', padding: '12px 20px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <div style={{ 
                        width: '36px', 
                        height: '36px', 
                        borderRadius: '50%', 
                        background: content.author?.avatar ? `url(http://127.0.0.1:8000/storage/${content.author.avatar}) center/cover` : 'var(--primary)', 
                        color: 'white', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontSize: '14px', 
                        fontWeight: 'bold',
                        border: '1px solid var(--border)'
                    }}>
                        {!content.author?.avatar && (content.author?.name ? content.author.name.charAt(0).toUpperCase() : 'U')}
                    </div>
                    <div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Kreator</div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>{content.author?.name || 'Unknown Creator'}</div>
                    </div>
                </div>
            </div>

            {/* Content Review Area */}
            <div style={{ background: 'var(--surface)', borderRadius: '24px', border: '1px solid var(--border)', padding: '32px', flex: 1 }}>
                
                {/* 1. Judul */}
                <ReviewRow 
                    label="Judul Konten" 
                    fieldName="title" 
                    noteValue={notes["title"]}
                    onNoteChange={handleNoteChange}
                    contentView={<h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)' }}>{content.title}</h2>} 
                />



                {/* 3. Deskripsi */}
                {content.description && (
                    <ReviewRow 
                        label="Deskripsi Konten" 
                        fieldName="description" 
                        noteValue={notes["description"]}
                        onNoteChange={handleNoteChange}
                        contentView={<p style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{content.description}</p>} 
                    />
                )}

                {/* 4. Thumbnail / Poster Utama */}
                {content.thumbnail && (
                    <ReviewRow 
                        label="Thumbnail Utama / Poster" 
                        fieldName="thumbnail" 
                        noteValue={notes["thumbnail"]}
                        onNoteChange={handleNoteChange}
                        contentView={<img src={`http://127.0.0.1:8000/storage/${content.thumbnail}`} alt="Thumbnail" style={{ width: '100%', borderRadius: '8px', maxHeight: '400px', objectFit: 'contain' }} />} 
                    />
                )}

                {/* 5. Daftar Gambar Tambahan (Gallery) - tiap gambar punya kolom catatan sendiri (image_0, image_1, ...) */}
                {content.images && Array.isArray(content.images) && content.images.length > 0 && (
                    content.images.map((img, index) => (
                        <ReviewRow 
                            key={index}
                            label={`Gambar Tambahan ${index + 1}`} 
                            fieldName={`image_${index}`} 
                            noteValue={notes[`image_${index}`]}
                            onNoteChange={handleNoteChange}
                            contentView={<img src={`http://127.0.0.1:8000/storage/${img}`} alt={`Image ${index+1}`} style={{ width: '100%', borderRadius: '8px', maxHeight: '400px', objectFit: 'contain' }} />} 
                        />
                    ))
                )}

                {/* 6. Video */}
                {content.video_file && (
                    <ReviewRow 
                        label="Video Utama" 
                        fieldName="video" 
                        noteValue={notes["video"]}
                        onNoteChange={handleNoteChange}
                        contentView={<video src={`http://127.0.0.1:8000/storage/${content.video_file}`} controls style={{ width: '100%', borderRadius: '8px', background: 'black' }} />} 
                    />
                )}

                {/* 7. Copywriting Text */}
                {content.copywriting && (
                    <ReviewRow 
                        label="Caption atau Tagar" 
                        fieldName="copywriting" 
                        noteValue={notes["copywriting"]}
                        onNoteChange={handleNoteChange}
                        contentView={<p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{content.copywriting}</p>} 
                    />
                )}

                {/* 8. Copywriting File - PDF dipratinjau via iframe, Word hanya bisa diunduh */}
                {content.copywriting_file && (
                    <ReviewRow 
                        label="Lampiran File Copywriting" 
                        fieldName="copywriting_file" 
                        noteValue={notes["copywriting_file"]}
                        onNoteChange={handleNoteChange}
                        contentView={
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {content.copywriting_file.toLowerCase().endsWith('.pdf') ? (
                                    <iframe 
                                        src={`http://127.0.0.1:8000/storage/${content.copywriting_file}`} 
                                        style={{ width: '100%', height: '500px', border: '1px solid var(--border)', borderRadius: '8px' }}
                                        title="Dokumen Copywriting"
                                    />
                                ) : (
                                    <div style={{ width: '100%', padding: '40px 20px', border: '1px dashed var(--border)', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--background)', textAlign: 'center' }}>
                                        <FileText size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
                                        <p style={{ color: 'var(--text-primary)', fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>Format Dokumen Word</p>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '400px', margin: '0 auto' }}>Pratinjau langsung tidak tersedia untuk format ini di browser. Silakan buka/unduh file untuk melihat isinya.</p>
                                    </div>
                                )}
                                <a href={`http://127.0.0.1:8000/storage/${content.copywriting_file}`} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', background: 'var(--primary-soft)', color: 'var(--primary)', borderRadius: '8px', textDecoration: 'none', fontSize: '14px', fontWeight: '600', alignSelf: 'flex-start' }}>
                                    <Download size={18} /> Buka / Unduh File Lampiran di Tab Baru
                                </a>
                            </div>
                        }
                    />
                )}

                {/* Catatan Keseluruhan (General Note) */}
                <div style={{ marginTop: '48px', padding: '32px', background: 'var(--surface-soft)', borderRadius: '16px', border: '1px solid var(--border)' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={18} color="var(--primary)" /> Catatan Umum / Keseluruhan
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>Tambahkan catatan umum mengenai konten ini (opsional). Catatan ini akan ditampilkan secara menyeluruh kepada Creator.</p>
                    <textarea 
                        value={notes['general'] || ""}
                        onChange={(e) => handleNoteChange('general', e.target.value)}
                        placeholder="Tulis pesan atau catatan keseluruhan dari Admin/Verifikator di sini..."
                        style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none', resize: 'vertical', minHeight: '120px', lineHeight: '1.5' }}
                    />
                </div>

            </div>

            {/* Action Bar: pilih Revisi/Setujui, lalu klik Simpan Verifikasi */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                    <AlertCircle size={20} color="var(--info)" />
                    Silakan periksa semua elemen. Pilih tindakan akhir untuk mengirim kembali ke Creator.
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px', background: 'var(--surface-soft)', padding: '6px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <button onClick={() => setVerifyStatus('revision')} style={{ padding: '10px 24px', borderRadius: '8px', border: `1px solid ${verifyStatus === 'revision' ? 'var(--revision)' : 'transparent'}`, background: verifyStatus === 'revision' ? 'var(--revision-light)' : 'transparent', color: verifyStatus === 'revision' ? 'var(--revision)' : 'var(--text-primary)', fontWeight: '700', fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}>
                            Revisi
                        </button>
                        <button onClick={() => setVerifyStatus('approved')} style={{ padding: '10px 24px', borderRadius: '8px', border: `1px solid ${verifyStatus === 'approved' ? 'var(--success)' : 'transparent'}`, background: verifyStatus === 'approved' ? 'var(--success-light)' : 'transparent', color: verifyStatus === 'approved' ? 'var(--success)' : 'var(--text-primary)', fontWeight: '700', fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}>
                            Setujui
                        </button>
                    </div>

                    <button 
                        onClick={submitVerification} 
                        disabled={submitting || !verifyStatus} 
                        style={{ padding: '12px 32px', borderRadius: '12px', border: 'none', background: !verifyStatus || submitting ? 'var(--text-muted)' : 'var(--primary)', color: 'white', fontWeight: '700', fontSize: '15px', cursor: !verifyStatus || submitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(var(--primary-rgb), 0.3)' }}
                    >
                        <Save size={18} />
                        {submitting ? "Menyimpan..." : "Simpan Verifikasi"}
                    </button>
                </div>
            </div>
            
            <style jsx global>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
