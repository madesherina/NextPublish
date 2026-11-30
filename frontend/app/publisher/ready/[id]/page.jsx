"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
    Check, ChevronLeft, Download, Send, AlertCircle, FileText
} from "lucide-react";
import { useSettings } from "@/components/SettingsContext";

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

export default function PublisherReadyExecute() {
    const { id } = useParams();
    const router = useRouter();
    const { settings } = useSettings();
    
    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [confirming, setConfirming] = useState(false);

    useEffect(() => {
        const fetchContent = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;

            try {
                const res = await fetch(`http://127.0.0.1:8000/api/v1/publisher/contents/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                
                if (data.success || data.status === 'success') {
                    setContent(data.data);
                } else {
                    alert("Konten tidak ditemukan");
                    router.push("/publisher/ready");
                }
            } catch (error) {
                console.error("Gagal memuat konten", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchContent();
    }, [id, router]);

    const handleDownloadZip = () => {
        const token = localStorage.getItem("token");
        fetch(`http://127.0.0.1:8000/api/v1/publisher/contents/${id}/download`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
        .then(response => {
            if (!response.ok) throw new Error("Gagal mengunduh ZIP");
            return response.blob();
        })
        .then(blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            // Name format from backend
            a.download = `NexPublish_${content.title.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}.zip`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
        })
        .catch(err => {
            console.error(err);
            alert("Terjadi kesalahan saat membuat file ZIP.");
        });
    };

    const submitConfirmPublish = async () => {
        if (!confirm("Apakah Anda yakin telah mengunggah konten ini ke media sosial dan ingin mengkonfirmasinya?")) {
            return;
        }

        setConfirming(true);
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/publisher/contents/${id}/confirm`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                }
            });
            const data = await res.json();
            
            if (res.ok) {
                alert("Konten berhasil dikonfirmasi dan diarsipkan!");
                router.push("/publisher/archived");
            } else {
                alert(data.message || "Gagal mengkonfirmasi publikasi.");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan sistem.");
        } finally {
            setConfirming(false);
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
                    <button onClick={() => router.push('/publisher/ready')} style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                        <ChevronLeft size={20} color="var(--text-primary)" />
                    </button>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Eksekusi Publikasi</h1>
                            <span style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '20px', background: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: '600' }}>
                                Siap Dipublikasikan
                            </span>
                        </div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>Unduh seluruh aset konten dan konfirmasi jika sudah dipublikasikan ke media sosial.</p>
                    </div>
                </div>
            </div>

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

                {/* Publish Execution Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div style={{ background: 'var(--surface)', borderRadius: '24px', border: '1px solid var(--border)', padding: '24px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Send size={20} color="var(--primary)" /> Eksekusi Publikasi
                        </h3>

                        <div style={{ marginBottom: '24px' }}>
                            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '16px' }}>
                                Unduh paket ZIP yang berisi seluruh video, gambar, dan teks copywriting. Lalu unggah ke platform <strong>{content.publish_queue?.platform || 'Tujuan'}</strong> secara manual.
                            </p>
                            
                            <button 
                                onClick={handleDownloadZip} 
                                style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid var(--primary)', background: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: '700', fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '12px', transition: 'all 0.2s' }}
                            >
                                <Download size={18} /> Download Paket Konten (.ZIP)
                            </button>
                        </div>

                        <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '24px' }}>
                            <button 
                                onClick={submitConfirmPublish} 
                                disabled={confirming}
                                style={{ width: '100%', padding: '14px', borderRadius: '12px', border: 'none', background: confirming ? 'var(--text-muted)' : 'var(--success)', color: 'white', fontWeight: '700', fontSize: '15px', cursor: confirming ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(var(--success-rgb), 0.3)' }}
                            >
                                {confirming ? "Memproses..." : "Konfirmasi Sudah Dipublikasikan"}
                            </button>
                        </div>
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

                        <div style={{ background: 'var(--info-light)', border: '1px solid var(--info)', padding: '12px', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <AlertCircle size={16} color="var(--info)" style={{ flexShrink: 0, marginTop: '2px' }} />
                            <div style={{ fontSize: '12px', color: 'var(--info)', lineHeight: '1.5' }}>
                                Jangan lupa pastikan konten terunggah dengan sempurna di {content.publish_queue?.platform || 'platform'} sebelum menekan tombol konfirmasi.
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
