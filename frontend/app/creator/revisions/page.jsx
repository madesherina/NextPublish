"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCcw, Eye, Pencil, FileText, Image as ImageIcon, Video, Search } from "lucide-react";



export default function RevisionsPage() {
    const router = useRouter();
    const [contents, setContents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const fetchRevisions = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
                return;
            }

            try {
                const response = await fetch("http://127.0.0.1:8000/api/v1/contents", {
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                });

                const data = await response.json();

                if (response.ok) {
                    // Filter ONLY contents that have "revision" status
                    const revisionContents = (data.data || []).filter((c) => c.status === "revision");
                    setContents(revisionContents);
                }
            } catch (error) {
                console.error("Failed to fetch revisions:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchRevisions();
    }, []);

    const filteredContents = contents.filter((content) =>
        content.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const getTypeIcon = (type) => {
        if (type === 'video') return <Video size={14} />;
        if (type === 'document') return <FileText size={14} />;
        return <ImageIcon size={14} />;
    };

    return (
        <div className="content-management-page">
            
            {/* PAGE INTRO */}
            <section className="management-header">
                <div className="management-heading">
                    <span className="management-eyebrow">
                        NEEDS ATTENTION
                    </span>
                    <h2>Revisi Konten</h2>
                    <p>Konten yang dikembalikan oleh tim penilai dan memerlukan perbaikan dari Anda.</p>
                </div>
            </section>

            {/* MANAGEMENT PANEL */}
            <section className="management-panel">
                
                {/* TOOLBAR */}
                <div className="management-toolbar">
                    <div className="toolbar-left">
                        <div className="management-search">
                            <input
                                type="text"
                                placeholder="Cari konten revisi..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="content-count">
                        <span>{filteredContents.length}</span>
                        {filteredContents.length === 1 ? " konten revisi" : " konten revisi"}
                    </div>
                </div>

                {/* LOADING */}
                {loading && (
                    <div className="management-loading">
                        <div className="loading-circle"></div>
                        <p>Memuat daftar revisi...</p>
                    </div>
                )}

                {/* CONTENT TABLE */}
                {!loading && filteredContents.length > 0 && (
                    <div className="content-table-wrapper">
                        <div className="content-table">
                            <div className="content-table-header">
                                <div>KONTEN</div>
                                <div>TANGGAL DIBUAT</div>
                                <div>STATUS</div>
                                <div style={{ textAlign: 'center' }}>AKSI</div>
                            </div>

                            <div className="content-table-body">
                                {filteredContents.map((content) => (
                                    <div className="content-table-row" key={content.id}>
                                        
                                        <div className="table-content-info" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                            <div 
                                                style={{ 
                                                    width: '48px', 
                                                    height: '48px', 
                                                    borderRadius: '8px', 
                                                    background: content.thumbnail ? `url('http://127.0.0.1:8000/storage/${content.thumbnail}') center/cover` : 'var(--surface-hover)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: 'var(--text-muted)',
                                                    border: '1px solid var(--border)',
                                                    flexShrink: 0
                                                }}
                                            >
                                                {!content.thumbnail && getTypeIcon(content.content_type)}
                                            </div>
                                            <div>
                                                <h3>{content.title}</h3>
                                                <p style={{ textTransform: 'capitalize' }}>
                                                    {content.content_type}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="table-date">
                                            {formatDate(content.created_at)}
                                        </div>

                                        <div className="table-status">
                                            <span className="content-status status-revision">
                                                Revisi
                                            </span>
                                        </div>

                                        <div className="table-actions" style={{ justifyContent: 'center' }}>
                                            <Link 
                                                href={`/creator/contents/${content.id}`}
                                                className="table-action-icon-button"
                                                title="Lihat Detail"
                                            >
                                                <Eye size={16} />
                                            </Link>
                                            
                                            <Link 
                                                href={`/creator/contents/${content.id}/edit`}
                                                className="table-action-icon-button"
                                                title="Perbaiki (Edit)"
                                            >
                                                <Pencil size={16} />
                                            </Link>
                                        </div>
                                        
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* EMPTY STATE */}
                {!loading && filteredContents.length === 0 && (
                    <div style={{ padding: '80px 20px', textAlign: 'center' }}>
                        <RotateCcw size={48} color="var(--border)" style={{ marginBottom: '16px' }} />
                        <h3 style={{ color: 'var(--text-primary)', marginBottom: '8px', fontSize: '16px' }}>Tidak Ada Revisi</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>Saat ini tidak ada konten yang perlu Anda perbaiki.</p>
                    </div>
                )}

            </section>
        </div>
    );
}
