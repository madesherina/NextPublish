/**
 * HALAMAN ATUR PUBLIKASI (/publisher/queue/[id]) - Role: PUBLISHER
 * ---------------------------------------------------------------
 * Konten yang sudah 'approved' oleh Verifikator masuk ke sini.
 * Publisher meninjau aset konten, lalu menentukan:
 *   - Platform tujuan (TikTok, Instagram, YouTube, dll.)
 *   - Waktu publikasi:
 *       'schedule' -> dijadwalkan pada tanggal & jam tertentu
 *       'now'      -> langsung dipindah ke halaman "Siap Dipublikasikan"
 *
 * API yang dipakai:
 *   GET  /api/v1/publisher/contents/{id}          -> ambil detail konten
 *   POST /api/v1/publisher/contents/{id}/publish  -> simpan pengaturan publikasi
 */
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
    Check, X, FileText, ChevronLeft, Download, Send, Calendar, Clock, AlertCircle
} from "lucide-react";
import { useSettings } from "@/components/SettingsContext";

// Komponen kecil untuk menampilkan satu bagian konten (versi read-only, tanpa catatan)
const ReviewRow = ({ label, contentView }) => (
    <div style={{ display: 'flex', gap: '32px', marginBottom: '32px', paddingBottom: '32px', borderBottom: '1px dashed var(--border)' }}>
        <div style={{ flex: '1 1 100%', minWidth: 0 }}>
            <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '4px', height: '16px', background: 'var(--primary)', borderRadius: '4px' }}></div>
                {label}
            </h3>
            <div style={{ background: 'var(--surface-soft)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                {contentView}
            </div>
        </div>
    </div>
);

export default function PublisherContentSetup() {
    const { id } = useParams();   // ID konten dari URL
    const router = useRouter();
    const { settings } = useSettings();
    
    const [content, setContent] = useState(null);        // data konten
    const [loading, setLoading] = useState(true);        // status memuat data
    const [submitting, setSubmitting] = useState(false); // status mengirim pengaturan
    
    // ===== STATE PENGATURAN PUBLIKASI =====
    const [platform, setPlatform] = useState("TikTok");          // platform tujuan
    const [publishType, setPublishType] = useState("schedule");  // 'schedule' atau 'now'
    const [scheduledDate, setScheduledDate] = useState("");      // format YYYY-MM-DD
    const [scheduledTime, setScheduledTime] = useState("");      // format HH:mm

    // Ambil detail konten saat halaman dibuka
    useEffect(() => {
        const fetchContent = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;

            try {
                const res = await fetch(`http://127.0.0.1:8000/api/v1/publisher/contents/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                
                // Backend bisa membalas { success: true } atau { status: 'success' }
                if (data.success || data.status === 'success') {
                    setContent(data.data);
                } else {
                    alert("Konten tidak ditemukan");
                    router.push("/publisher/queue");
                }
            } catch (error) {
                console.error("Gagal memuat konten", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchContent();
    }, [id, router]);

    /**
     * Validasi input lalu kirim pengaturan publikasi ke backend.
     * Setelah berhasil:
     *   - 'now'      -> pindah ke /publisher/ready
     *   - 'schedule' -> kembali ke /publisher/queue
     */
    const submitPublishSettings = async () => {
        if (!platform) {
            alert("Pilih platform tujuan publikasi.");
            return;
        }

        // Jika dijadwalkan, tanggal & jam wajib diisi
        if (publishType === "schedule" && (!scheduledDate || !scheduledTime)) {
            alert("Tentukan tanggal dan waktu jadwal publish.");
            return;
        }

        setSubmitting(true);
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/publisher/contents/${id}/publish`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({
                    platform: platform,
                    publish_type: publishType,
                    scheduled_date: scheduledDate,
                    scheduled_time: scheduledTime
                })
            });
            const data = await res.json();
            
            if (res.ok) {
                alert(publishType === "now" ? "Konten siap dipublikasikan!" : "Konten berhasil dijadwalkan!");
                router.push(publishType === "now" ? "/publisher/ready" : "/publisher/queue");
            } else {
                alert(data.message || "Gagal menyimpan pengaturan publish.");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan sistem.");
        } finally {
            setSubmitting(false);
        }
    };

    // Warna badge sesuai status konten
    const getStatusStyle = (status) => {
        switch (status) {
            case 'approved': return { background: 'var(--success-light)', color: 'var(--success)' };
            case 'scheduled': return { background: 'var(--info-light)', color: 'var(--info)' };
            case 'published': return { background: 'var(--published-light)', color: 'var(--published)' };
            default: return { background: 'var(--draft-light)', color: 'var(--draft)' };
        }
    };

    // Label status dalam bahasa Indonesia
    const getStatusLabel = (status) => {
        switch (status) {
            case 'approved': return 'Menunggu Publish';
            case 'scheduled': return 'Terjadwal';
            case 'published': return 'Dipublikasikan';
            default: return status;
        }
    };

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
                    <button onClick={() => router.push('/publisher/queue')} style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                        <ChevronLeft size={20} color="var(--text-primary)" />
                    </button>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Atur Jadwal Publikasi</h1>
                            <span style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '20px', ...getStatusStyle(content.status), fontWeight: '600' }}>
                                {getStatusLabel(content.status)}
                            </span>
                        </div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>Tinjau aset konten dan atur platform serta waktu publikasi.</p>
                    </div>
                </div>
            </div>

            {/* Layout 2 kolom: kiri = pratinjau konten (2/3), kanan = pengaturan publikasi (1/3) */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
                {/* Content Review Area */}
                <div style={{ background: 'var(--surface)', borderRadius: '24px', border: '1px solid var(--border)', padding: '32px' }}>
                    
                    <ReviewRow 
                        label="Judul Konten" 
                        contentView={<h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)' }}>{content.title}</h2>} 
                    />

                    {content.description && (
                        <ReviewRow 
                            label="Deskripsi Konten" 
                            contentView={<p style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{content.description}</p>} 
                        />
                    )}

                    {content.thumbnail && (
                        <ReviewRow 
                            label="Thumbnail Utama / Poster" 
                            contentView={<img src={`http://127.0.0.1:8000/storage/${content.thumbnail}`} alt="Thumbnail" style={{ width: '100%', borderRadius: '8px', maxHeight: '400px', objectFit: 'contain' }} />} 
                        />
                    )}

                    {content.images && Array.isArray(content.images) && content.images.length > 0 && (
                        <ReviewRow 
                            label="Gambar Tambahan" 
                            contentView={
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    {content.images.map((img, index) => (
                                        <img key={index} src={`http://127.0.0.1:8000/storage/${img}`} alt={`Image ${index+1}`} style={{ width: '100%', borderRadius: '8px', maxHeight: '200px', objectFit: 'cover' }} />
                                    ))}
                                </div>
                            }
                        />
                    )}

                    {content.video_file && (
                        <ReviewRow 
                            label="Video Utama" 
                            contentView={<video src={`http://127.0.0.1:8000/storage/${content.video_file}`} controls style={{ width: '100%', borderRadius: '8px', background: 'black' }} />} 
                        />
                    )}

                    {content.copywriting && (
                        <ReviewRow 
                            label="Caption atau Tagar" 
                            contentView={<p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{content.copywriting}</p>} 
                        />
                    )}

                    {content.copywriting_file && (
                        <ReviewRow 
                            label="Lampiran File Copywriting" 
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
                </div>

                {/* Publish Settings Sidebar: platform, jenis waktu, tanggal/jam, tombol simpan */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ background: 'var(--surface)', borderRadius: '24px', border: '1px solid var(--border)', padding: '24px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Send size={20} color="var(--primary)" /> Pengaturan Publikasi
                        </h3>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '12px' }}>Platform Tujuan</label>
                            <select 
                                value={platform}
                                onChange={(e) => setPlatform(e.target.value)}
                                style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--surface-soft)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                            >
                                <option value="TikTok">TikTok</option>
                                <option value="Instagram Reels">Instagram Reels</option>
                                <option value="YouTube Shorts">YouTube Shorts</option>
                                <option value="Instagram Feed">Instagram Feed</option>
                                <option value="Facebook">Facebook</option>
                                <option value="X (Twitter)">X (Twitter)</option>
                                <option value="LinkedIn">LinkedIn</option>
                                <option value="Lainnya">Lainnya...</option>
                            </select>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '12px' }}>Waktu Publikasi</label>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '12px', border: `1px solid ${publishType === 'schedule' ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '12px', background: publishType === 'schedule' ? 'var(--primary-soft)' : 'var(--surface)' }}>
                                    <input 
                                        type="radio" 
                                        name="publishType" 
                                        value="schedule" 
                                        checked={publishType === 'schedule'} 
                                        onChange={() => setPublishType('schedule')} 
                                        style={{ accentColor: 'var(--primary)' }}
                                    />
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '600', color: publishType === 'schedule' ? 'var(--primary)' : 'var(--text-primary)' }}>Jadwalkan</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Pilih tanggal dan jam spesifik</div>
                                    </div>
                                </label>

                                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '12px', border: `1px solid ${publishType === 'now' ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '12px', background: publishType === 'now' ? 'var(--primary-soft)' : 'var(--surface)' }}>
                                    <input 
                                        type="radio" 
                                        name="publishType" 
                                        value="now" 
                                        checked={publishType === 'now'} 
                                        onChange={() => setPublishType('now')} 
                                        style={{ accentColor: 'var(--primary)' }}
                                    />
                                    <div>
                                        <div style={{ fontSize: '14px', fontWeight: '600', color: publishType === 'now' ? 'var(--primary)' : 'var(--text-primary)' }}>Eksekusi Sekarang</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Langsung kirim ke halaman Siap Dipublikasikan</div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Input tanggal & jam hanya muncul jika memilih "Jadwalkan" */}
                        {publishType === "schedule" && (
                            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Tanggal</label>
                                    <div style={{ position: 'relative' }}>
                                        <Calendar size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                                        <input 
                                            type="date" 
                                            value={scheduledDate}
                                            onChange={(e) => setScheduledDate(e.target.value)}
                                            style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-soft)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                                        />
                                    </div>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Waktu</label>
                                    <div style={{ position: 'relative' }}>
                                        <Clock size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                                        <input 
                                            type="time" 
                                            value={scheduledTime}
                                            onChange={(e) => setScheduledTime(e.target.value)}
                                            style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-soft)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tombol nonaktif jika sedang memproses, atau jadwal belum lengkap */}
                        <button 
                            onClick={submitPublishSettings} 
                            disabled={submitting || (publishType === 'schedule' && (!scheduledDate || !scheduledTime))} 
                            style={{ width: '100%', padding: '14px', borderRadius: '12px', border: 'none', background: submitting || (publishType === 'schedule' && (!scheduledDate || !scheduledTime)) ? 'var(--text-muted)' : 'var(--primary)', color: 'white', fontWeight: '700', fontSize: '15px', cursor: submitting || (publishType === 'schedule' && (!scheduledDate || !scheduledTime)) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(var(--primary-rgb), 0.3)' }}
                        >
                            {submitting ? "Memproses..." : (publishType === 'now' ? "Proses Eksekusi" : "Simpan Jadwal")}
                        </button>
                    </div>

                    <div style={{ background: 'var(--surface)', borderRadius: '24px', border: '1px solid var(--border)', padding: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <div style={{ 
                                width: '36px', height: '36px', borderRadius: '50%', background: content.user?.avatar ? `url(http://127.0.0.1:8000/storage/${content.user.avatar}) center/cover` : 'var(--primary)', 
                                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold'
                            }}>
                                {!content.user?.avatar && (content.user?.name ? content.user.name.charAt(0).toUpperCase() : 'U')}
                            </div>
                            <div>
                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Kreator</div>
                                <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>{content.user?.name || 'Unknown'}</div>
                            </div>
                        </div>

                        {/* Verifikator Info placeholder (optional) */}
                        <div style={{ background: 'var(--info-light)', border: '1px solid var(--info)', padding: '12px', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <AlertCircle size={16} color="var(--info)" style={{ flexShrink: 0, marginTop: '2px' }} />
                            <div style={{ fontSize: '12px', color: 'var(--info)', lineHeight: '1.5' }}>
                                Konten ini telah disetujui oleh tim verifikator dan siap untuk disebarluaskan.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <style jsx global>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}
