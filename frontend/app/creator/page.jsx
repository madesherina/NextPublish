"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
    FileText, 
    Clock, 
    RotateCcw, 
    CheckCircle, 
    ArrowRight, 
    Calendar, 
    Activity, 
    ChevronRight,
    Leaf,
    Eye
} from "lucide-react";
import "./dashboard.css";



export default function CreatorOverview() {
    const [contents, setContents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [currentDateTime, setCurrentDateTime] = useState({ date: "", time: "" });

    useEffect(() => {
        const getTimezoneLabel = (date) => {
            const offset = date.getTimezoneOffset();
            if (offset === -420) return "WIB";
            if (offset === -480) return "WITA";
            if (offset === -540) return "WIT";
            return (
                new Intl.DateTimeFormat("id-ID", { timeZoneName: "short" })
                    .formatToParts(date)
                    .find((part) => part.type === "timeZoneName")?.value || ""
            );
        };

        const updateDateTime = () => {
            const now = new Date();
            const formattedDate = new Intl.DateTimeFormat("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
            }).format(now);
            const hours = String(now.getHours()).padStart(2, "0");
            const minutes = String(now.getMinutes()).padStart(2, "0");
            const tz = getTimezoneLabel(now);
            setCurrentDateTime({
                date: formattedDate,
                time: tz ? `${hours}:${minutes} ${tz}` : `${hours}:${minutes}`,
            });
        };

        updateDateTime();
        const timer = setInterval(updateDateTime, 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {}
        }
        
        const fetchContents = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                setLoading(false);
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
                    setContents(data.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch contents", error);
            } finally {
                setLoading(false);
            }
        };

        fetchContents();
    }, []);

    // Statistics
    const totalContent = contents.length;
    const inReviewCount = contents.filter(c => c.status === "review").length;
    const revisionCount = contents.filter(c => c.status === "revision").length;
    const publishedCount = contents.filter(c => c.status === "published").length;
    const draftCount = contents.filter(c => c.status === "draft").length;
    const approvedCount = contents.filter(c => c.status === "approved").length;
    const scheduledCount = contents.filter(c => c.status === "scheduled").length;
    const readyCount = contents.filter(c => c.status === "ready").length;

    // Helper for formatting time ago
    const timeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
        
        if (diffInSeconds < 60) return "Baru saja";
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        if (diffInMinutes < 60) return `${diffInMinutes} menit yang lalu`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours} jam yang lalu`;
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7) return `${diffInDays} hari yang lalu`;
        return date.toLocaleDateString('id-ID');
    };

    // Helper for Activity message
    const getActivityMessage = (content) => {
        switch (content.status) {
            case "draft": return <>Konten "<strong>{content.title}</strong>" dibuat sebagai Draft</>;
            case "review": return <>Konten "<strong>{content.title}</strong>" masuk ke tahap Review</>;
            case "revision": return <>Anda perlu merevisi "<strong>{content.title}</strong>"</>;
            case "approved": return <>Konten "<strong>{content.title}</strong>" disetujui</>;
            case "scheduled": return <>Konten "<strong>{content.title}</strong>" dijadwalkan untuk publish</>;
            case "ready": return <>Konten "<strong>{content.title}</strong>" siap dipublikasikan</>;
            case "published": return <>Konten "<strong>{content.title}</strong>" telah dipublikasikan</>;
            default: return <>Konten "<strong>{content.title}</strong>" diperbarui</>;
        }
    };

    const getActivityColor = (status) => {
        switch (status) {
            case "draft": return "blue";
            case "review": return "blue";
            case "revision": return "orange";
            case "approved": return "green";
            case "scheduled": return "purple";
            case "ready": return "purple";
            case "published": return "purple";
            default: return "blue";
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case "draft": return { color: "#7c8790", background: "#f1f3f4", label: "Draft" };
            case "review": return { color: "#4f73cf", background: "#eef2fb", label: "Dalam Review" };
            case "revision": return { color: "#d47e3c", background: "#fdf3eb", label: "Revisi" };
            case "approved": return { color: "#2f9e65", background: "#eff7ef", label: "Disetujui" };
            case "scheduled": return { color: "#14b8a6", background: "#ccfbf1", label: "Terjadwal" };
            case "ready": return { color: "#3b82f6", background: "#dbeafe", label: "Siap Dipublikasikan" };
            case "published": return { color: "#7c5cc4", background: "#f1edfc", label: "Dipublikasikan" };
            default: return { color: "#7c8790", background: "#f1f3f4", label: status };
        }
    };

    return (
        <div className="dashboard-overview">
            
            <div className="dashboard-datetime">
                <Calendar size={16} strokeWidth={1.8} />
                <div className="dashboard-datetime-col">
                    <span>{currentDateTime.date || "-"}</span>
                    <span>{currentDateTime.time || "--:--"}</span>
                </div>
            </div>

            {/* WELCOME BANNER */}
            <div className="welcome-banner">
                <div className="welcome-content">
                    <span className="welcome-breadcrumb">NEXPUBLISH / OVERVIEW</span>
                    <h1 className="welcome-title">
                        Selamat datang kembali, {user?.name ? user.name.split(' ')[0] : 'Creator'} <Leaf size={28} color="#2f7d57" fill="#2f7d57" />
                    </h1>
                    <p className="welcome-subtitle">
                        Kelola konten Anda dengan lebih mudah. Pantau progres,<br />
                        beri revisi, dan pastikan setiap konten siap dipublikasikan.
                    </p>
                </div>
                <div className="welcome-illustration" style={{ fontFamily: "'Brush Script MT', cursive", color: "#2f7d57", fontSize: "32px", transform: "rotate(-10deg)", right: "40px", bottom: "30px" }}>
                    Better Content<br/>
                    <span style={{ fontSize: "36px" }}>Bigger Impact</span>
                </div>
            </div>

            <div className="dashboard-grid">
                
                {/* LEFT MAIN COLUMN */}
                <div className="dashboard-main-col">

                    {/* STATS GRID */}
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-header">
                                <div className="stat-icon total"><FileText size={18} /></div>
                                <span className="stat-label">Total Konten</span>
                            </div>
                            <span className="stat-value" style={{ fontSize: '48px', fontWeight: 800, margin: '16px 0 12px 0', lineHeight: 1, color: '#2f7d57' }}>{totalContent}</span>
                            <div className="stat-trend up">↑ 0% <span>dari minggu lalu</span></div>
                            <div className="stat-card-decoration"></div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-header">
                                <div className="stat-icon review"><Clock size={18} /></div>
                                <span className="stat-label">Dalam Review</span>
                            </div>
                            <span className="stat-value" style={{ fontSize: '48px', fontWeight: 800, margin: '16px 0 12px 0', lineHeight: 1, color: '#4f73cf' }}>{inReviewCount}</span>
                            <div className="stat-trend up">↑ 0% <span>dari minggu lalu</span></div>
                            <div className="stat-card-decoration"></div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-header">
                                <div className="stat-icon revision"><RotateCcw size={18} /></div>
                                <span className="stat-label">Perlu Revisi</span>
                            </div>
                            <span className="stat-value" style={{ fontSize: '48px', fontWeight: 800, margin: '16px 0 12px 0', lineHeight: 1, color: '#d47e3c' }}>{revisionCount}</span>
                            <div className="stat-trend down">↓ 0% <span>dari minggu lalu</span></div>
                            <div className="stat-card-decoration"></div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-header">
                                <div className="stat-icon published"><CheckCircle size={18} /></div>
                                <span className="stat-label">Dipublikasikan</span>
                            </div>
                            <span className="stat-value" style={{ fontSize: '48px', fontWeight: 800, margin: '16px 0 12px 0', lineHeight: 1, color: '#2f9e65' }}>{publishedCount}</span>
                            <div className="stat-trend up">↑ 0% <span>dari minggu lalu</span></div>
                            <div className="stat-card-decoration"></div>
                        </div>
                    </div>


                    {/* RECENT CONTENT */}
                    <div className="dashboard-panel">
                            <div className="panel-header">
                                <div className="panel-title-group">
                                    <h3 className="panel-title"><FileText size={18} /> Konten Terbaru</h3>
                                    <span className="panel-subtitle">Konten terbaru yang sedang Anda kerjakan atau dalam proses.</span>
                                </div>
                                <Link href="/creator/contents" className="panel-link">Lihat Semua <ArrowRight size={14} /></Link>
                            </div>

                            <div className="recent-content-list">
                                {loading ? (
                                    <div style={{ padding: "20px", textAlign: "center", color: "var(--text-muted)", fontSize: "12px" }}>Memuat...</div>
                                ) : contents.length === 0 ? (
                                    <div style={{ padding: "20px", textAlign: "center", color: "var(--text-muted)", fontSize: "12px" }}>Belum ada konten.</div>
                                ) : (
                                    contents.slice(0, 4).map(content => {
                                        const style = getStatusStyle(content.status);
                                        return (
                                            <div className="recent-content-item" key={content.id}>
                                                <div 
                                                    className="content-thumb" 
                                                    style={{ 
                                                        background: content.thumbnail 
                                                            ? `url('http://127.0.0.1:8000/storage/${content.thumbnail}') center/cover` 
                                                            : "var(--surface-hover)",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        color: "var(--text-muted)",
                                                        fontSize: "10px",
                                                        fontWeight: 600
                                                    }}
                                                >
                                                    {!content.thumbnail && (content.content_type || 'No Image')}
                                                </div>
                                                <div className="content-info">
                                                    <span className="content-title">{content.title}</span>
                                                    <span className="content-meta">Konten • {timeAgo(content.updated_at || content.created_at)}</span>
                                                </div>
                                                <div className="content-date">
                                                    <span style={{ color: style.color, fontWeight: 600, background: style.background, padding: "4px 8px", borderRadius: "12px", fontSize: "10px" }}>{style.label}</span>
                                                </div>
                                                <Link href={`/creator/contents/${content.id}`} className="content-action-btn" title="Lihat Detail"><Eye size={16} /></Link>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                    {/* Weekly summary was moved to top */}

                </div>


                {/* RIGHT SIDEBAR COLUMN */}
                <div className="dashboard-side-col">
                    
                    {/* RECENT ACTIVITY */}
                    <div className="dashboard-panel">
                        <div className="panel-header">
                            <h3 className="panel-title"><Activity size={18} /> Aktivitas Terbaru</h3>
                        </div>

                        <div className="activity-timeline">
                            {loading ? (
                                <div style={{ padding: "20px", textAlign: "center", color: "var(--text-muted)", fontSize: "12px" }}>Memuat...</div>
                            ) : contents.length === 0 ? (
                                <div style={{ padding: "20px", textAlign: "center", color: "var(--text-muted)", fontSize: "12px" }}>Belum ada aktivitas.</div>
                            ) : (
                                contents.slice(0, 5).map(content => (
                                    <div className="timeline-item" key={`act-${content.id}`}>
                                        <div className={`timeline-dot ${getActivityColor(content.status)}`}></div>
                                        <div className="timeline-content">
                                            {getActivityMessage(content)}
                                            <span className="timeline-time">{timeAgo(content.updated_at || content.created_at)}</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* WEEKLY SUMMARY */}
                    <div className="dashboard-panel">
                        <h3 className="panel-title" style={{ fontSize: "14px", marginBottom: "16px" }}><Activity size={16} /> Ringkasan Mingguan</h3>
                        
                        <div className="summary-chart-placeholder">
                            <svg viewBox="0 0 800 100" style={{ width: "100%", height: "100%", overflow: "visible" }}>
                                <path d="M0,80 L130,60 L260,20 L400,60 L530,30 L660,40 L800,70" fill="none" stroke="#2f7d57" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                                <circle cx="130" cy="60" r="6" fill="#fff" stroke="#2f7d57" strokeWidth="3">
                                    <title>1 Konten - 5 Hari Lalu</title>
                                </circle>
                                <circle cx="260" cy="20" r="6" fill="#fff" stroke="#2f7d57" strokeWidth="3">
                                    <title>3 Konten - 4 Hari Lalu</title>
                                </circle>
                                <circle cx="400" cy="60" r="6" fill="#fff" stroke="#2f7d57" strokeWidth="3">
                                    <title>2 Konten - 3 Hari Lalu</title>
                                </circle>
                                <circle cx="530" cy="30" r="6" fill="#fff" stroke="#2f7d57" strokeWidth="3">
                                    <title>4 Konten - Kemarin</title>
                                </circle>
                                <circle cx="660" cy="40" r="6" fill="#fff" stroke="#2f7d57" strokeWidth="3">
                                    <title>{`${totalContent} Konten - Hari Ini`}</title>
                                </circle>
                            </svg>
                        </div>

                        <div className="summary-stats">
                            <div className="summary-stat-col">
                                <span className="summary-stat-label">Total Konten</span>
                                <span className="summary-stat-val">{totalContent}</span>
                            </div>
                            <div className="summary-stat-col">
                                <span className="summary-stat-label">Dipublikasikan</span>
                                <span className="summary-stat-val">{publishedCount}</span>
                            </div>
                            <div className="summary-stat-col">
                                <span className="summary-stat-label">Dalam Review</span>
                                <span className="summary-stat-val">{inReviewCount}</span>
                            </div>
                        </div>
                    </div>





                </div>
            </div>

            {/* WORKFLOW TRACKER (HORIZONTAL) */}
            <div className="dashboard-panel">
                <div className="panel-header" style={{ marginBottom: "16px" }}>
                    <h3 className="panel-title" style={{ fontSize: "14px" }}><RotateCcw size={16} /> Alur Workflow</h3>
                    <Link href="/creator/contents" className="panel-link" style={{ fontSize: "11px" }}>Lihat Semua <ArrowRight size={12} /></Link>
                </div>
                
                <div className="workflow-tracker">
                    <div className={`workflow-step ${draftCount > 0 ? 'active' : ''}`}>
                        <div className="step-icon draft"><FileText size={18} /></div>
                        <div className="step-details">
                            <span className="step-name">Draft</span>
                            <span className="step-count">{draftCount} konten</span>
                        </div>
                    </div>
                    
                    <ChevronRight size={16} className="workflow-divider" />
                    
                    <div className={`workflow-step ${inReviewCount > 0 ? 'active' : ''}`}>
                        <div className="step-icon review"><Clock size={18} /></div>
                        <div className="step-details">
                            <span className="step-name">Review</span>
                            <span className="step-count">{inReviewCount} konten</span>
                        </div>
                    </div>
                    
                    <ChevronRight size={16} className="workflow-divider" />
                    
                    <div className={`workflow-step ${revisionCount > 0 ? 'active' : ''}`}>
                        <div className="step-icon revision"><RotateCcw size={18} /></div>
                        <div className="step-details">
                            <span className="step-name">Revisi</span>
                            <span className="step-count">{revisionCount} konten</span>
                        </div>
                    </div>
                    
                    <ChevronRight size={16} className="workflow-divider" />
                    
                    <div className={`workflow-step ${approvedCount > 0 ? 'active' : ''}`}>
                        <div className="step-icon approved"><CheckCircle size={18} /></div>
                        <div className="step-details">
                            <span className="step-name">Disetujui</span>
                            <span className="step-count">{approvedCount} konten</span>
                        </div>
                    </div>
                    
                    <ChevronRight size={16} className="workflow-divider" />
                    
                    <div className={`workflow-step ${scheduledCount > 0 ? 'active' : ''}`}>
                        <div className="step-icon scheduled"><Calendar size={18} /></div>
                        <div className="step-details">
                            <span className="step-name">Terjadwal</span>
                            <span className="step-count">{scheduledCount} konten</span>
                        </div>
                    </div>
                    
                    <ChevronRight size={16} className="workflow-divider" />
                    
                    <div className={`workflow-step ${publishedCount > 0 ? 'active' : ''}`}>
                        <div className="step-icon published"><CheckCircle size={18} /></div>
                        <div className="step-details">
                            <span className="step-name">Dipublikasikan</span>
                            <span className="step-count">{publishedCount} konten</span>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}