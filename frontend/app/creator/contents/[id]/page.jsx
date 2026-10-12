"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit3, Image as ImageIcon, Video, FileText, AlertTriangle, MessageSquareWarning } from "lucide-react";

export default function ContentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { id } = params;

    const [content, setContent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchContentDetail();
    }, [id]);

    const fetchContentDetail = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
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

            setContent(data.data);
        } catch (error) {
            console.error(error);
            setMessage("Tidak dapat terhubung ke server.");
        } finally {
            setLoading(false);
        }
    };

    const getStatusLabel = (status) => {
        const labels = {
            draft: "Draft",
            review: "Di Tinjau",
            revision: "Revisi",
            approved: "Disetujui",
            published: "Dipublikasikan",
            rejected: "Ditolak",
        };
        return labels[status] || status;
    };

    const getStatusClass = (status) => {
        return `content-status status-${status}`;
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-US", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    const getTypeIcon = (type) => {
        if (type === 'video') return <Video size={16} />;
        if (type === 'document') return <FileText size={16} />;
        return <ImageIcon size={16} />;
    };

    if (loading) {
        return (
            <div className="content-management-page">
                <div className="management-loading">
                    <div className="loading-circle"></div>
                    <p>Loading content detail...</p>
                </div>
            </div>
        );
    }

    if (!content) {
        return (
            <div className="content-management-page">
                <div className="dashboard-message">{message}</div>
                <Link href="/creator/contents" className="create-cancel-button" style={{ maxWidth: '200px' }}>
                    Kembali
                </Link>
            </div>
        );
    }

    let parsedNotes = {};
    if ((content.status === 'revision' || content.status === 'rejected') && content.revision_notes) {
        if (typeof content.revision_notes === 'string') {
            try { parsedNotes = JSON.parse(content.revision_notes); } catch (e) {}
        } else {
            parsedNotes = content.revision_notes;
        }
    }

    const DetailRow = ({ label, contentView, noteText }) => (
        <div style={{ display: 'flex', gap: '32px', marginBottom: '32px', paddingBottom: '32px', borderBottom: '1px dashed var(--border)', flexWrap: 'wrap' }}>
            {/* Sisi Konten */}
            <div style={{ flex: noteText ? '1 1 60%' : '1 1 100%', minWidth: '300px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '4px', height: '16px', background: 'var(--primary)', borderRadius: '4px' }}></div>
                    {label}
                </h3>
                <div style={{ background: 'var(--surface-soft)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                    {contentView}
                </div>
            </div>
            
            {/* Sisi Catatan */}
            {noteText && (
                <div style={{ flex: '1 1 40%', minWidth: '300px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MessageSquareWarning size={16} color="var(--revision, #f59e0b)" /> Catatan Revisi
                    </h4>
                    <div style={{ 
                        padding: '16px', 
                        background: 'var(--revision-light, rgba(245, 158, 11, 0.08))', 
                        border: '1px solid rgba(245, 158, 11, 0.2)',
                        borderLeft: '4px solid var(--revision, #f59e0b)',
                        borderRadius: '0 12px 12px 0',
                    }}>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                            {noteText}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );

    const storageUrl = "http://127.0.0.1:8000/storage/";

    return (
        <div style={{ padding: '32px', maxWidth: '1200px', margin: '0 auto', background: 'var(--background)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <button onClick={() => router.push('/creator/contents')} style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                        <ArrowLeft size={20} color="var(--text-primary)" />
                    </button>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Detail Konten</h1>
                            <span style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '20px', fontWeight: '600', ...getStatusClass(content.status) === 'content-status status-revision' ? { background: 'var(--revision-light)', color: 'var(--revision)' } : {}, ...getStatusClass(content.status) === 'content-status status-rejected' ? { background: 'var(--danger-light)', color: 'var(--danger)' } : {} }} className={getStatusClass(content.status)}>
                                {getStatusLabel(content.status)}
                            </span>
                        </div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>Dibuat pada {formatDate(content.created_at)}</p>
                    </div>
                </div>
                
                <Link 
                    href={`/creator/contents/${content.id}/edit`}
                    style={{ padding: '12px 24px', borderRadius: '12px', background: 'var(--primary)', color: 'white', fontWeight: '700', fontSize: '14px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(var(--primary-rgb), 0.3)' }}
                >
                    <Edit3 size={18} />
                    Edit Konten
                </Link>
            </div>

            {/* GENERAL REVISION NOTE BANNER */}
            {parsedNotes.general && (
                <div style={{ marginTop: '0', marginBottom: '24px', padding: '24px', background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={18} color="var(--revision, #f59e0b)" /> Catatan Umum / Keseluruhan
                    </h3>
                    <div style={{ 
                        padding: '16px', 
                        background: 'var(--revision-light, rgba(245, 158, 11, 0.08))', 
                        border: '1px solid rgba(245, 158, 11, 0.2)',
                        borderLeft: '4px solid var(--revision, #f59e0b)',
                        borderRadius: '0 12px 12px 0',
                    }}>
                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                            {parsedNotes.general}
                        </p>
                    </div>
                </div>
            )}

            {/* Content Display Area */}
            <div style={{ background: 'var(--surface)', borderRadius: '24px', border: '1px solid var(--border)', padding: '32px', flex: 1 }}>
                
                {/* 1. Judul */}
                <DetailRow 
                    label="Judul Konten" 
                    noteText={parsedNotes["title"]}
                    contentView={<h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)' }}>{content.title}</h2>} 
                />

                {/* 2. Deskripsi */}
                {content.description && (
                    <DetailRow 
                        label="Deskripsi Konten" 
                        noteText={parsedNotes["description"]}
                        contentView={<p style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{content.description}</p>} 
                    />
                )}

                {/* 3. Thumbnail / Video */}
                {content.content_type === 'video' && content.video_file ? (
                    <DetailRow 
                        label="Video Utama" 
                        noteText={parsedNotes["video"]}
                        contentView={<video src={`${storageUrl}${content.video_file}`} controls style={{ width: '100%', borderRadius: '8px', background: 'black' }} />} 
                    />
                ) : content.thumbnail ? (
                    <DetailRow 
                        label="Thumbnail Utama / Poster" 
                        noteText={parsedNotes["thumbnail"]}
                        contentView={<img src={`${storageUrl}${content.thumbnail}`} alt="Thumbnail" style={{ width: '100%', borderRadius: '8px', maxHeight: '400px', objectFit: 'contain' }} />} 
                    />
                ) : null}

                {/* 4. Daftar Gambar Tambahan (Gallery) */}
                {content.images && Array.isArray(content.images) && content.images.length > 0 && (
                    content.images.map((img, index) => (
                        <DetailRow 
                            key={index}
                            label={`Gambar Tambahan ${index + 1}`} 
                            noteText={parsedNotes[`image_${index}`]}
                            contentView={<img src={`${storageUrl}${img}`} alt={`Image ${index+1}`} style={{ width: '100%', borderRadius: '8px', maxHeight: '400px', objectFit: 'contain' }} />} 
                        />
                    ))
                )}

                {/* 5. Copywriting Text */}
                {content.copywriting && (
                    <DetailRow 
                        label="Caption atau Tagar" 
                        noteText={parsedNotes["copywriting"]}
                        contentView={<p style={{ margin: 0, fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{content.copywriting}</p>} 
                    />
                )}

                {/* 6. Copywriting File */}
                {content.copywriting_file && (
                    <DetailRow 
                        label="Lampiran File Copywriting" 
                        noteText={parsedNotes["copywriting_file"]}
                        contentView={
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {content.copywriting_file.toLowerCase().endsWith('.pdf') ? (
                                    <iframe 
                                        src={`${storageUrl}${content.copywriting_file}`} 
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
                                <a href={`${storageUrl}${content.copywriting_file}`} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', background: 'var(--primary-soft)', color: 'var(--primary)', borderRadius: '8px', textDecoration: 'none', fontSize: '14px', fontWeight: '600', alignSelf: 'flex-start' }}>
                                    <FileText size={18} /> Buka / Unduh File Lampiran di Tab Baru
                                </a>
                            </div>
                        } 
                    />
                )}

            </div>
        </div>
    );
}
