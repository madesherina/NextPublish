"use client";

import { useState, useEffect } from "react";
import { 
    CheckCircle, 
    Clock, 
    FileText, 
    RotateCcw,
    Search,
    Filter,
    Eye,
    Check,
    X,
    MessageSquare,
    MoreHorizontal,
    ChevronRight
} from "lucide-react";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import { useSettings } from "@/components/SettingsContext";
import '../creator/dashboard.css'; // Reusing some CSS grid structures

export default function VerifikatorDashboard() {
    const { settings, t } = useSettings();
    const [stats, setStats] = useState(null);
    const [queue, setQueue] = useState([]);
    const [recent, setRecent] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal state
    const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
    const [selectedContent, setSelectedContent] = useState(null);
    const [verifyStatus, setVerifyStatus] = useState("");
    const [verifyNotes, setVerifyNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchData = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const [statsRes, queueRes, recentRes] = await Promise.all([
                fetch("http://127.0.0.1:8000/api/v1/verifikator/dashboard/statistics", { headers: { "Authorization": `Bearer ${token}` } }),
                fetch("http://127.0.0.1:8000/api/v1/verifikator/dashboard/queue", { headers: { "Authorization": `Bearer ${token}` } }),
                fetch("http://127.0.0.1:8000/api/v1/verifikator/dashboard/recent", { headers: { "Authorization": `Bearer ${token}` } })
            ]);

            const statsData = await statsRes.json();
            const queueData = await queueRes.json();
            const recentData = await recentRes.json();

            if (statsData.success) setStats(statsData.data);
            if (queueData.success) setQueue(queueData.data);
            if (recentData.success) setRecent(recentData.data);
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // Update document title
        document.title = "Dashboard Verifikator - " + (settings?.site_name || "NexPublish");
    }, [settings]);

    const openVerifyModal = (content) => {
        setSelectedContent(content);
        setVerifyStatus("");
        setVerifyNotes("");
        setIsVerifyModalOpen(true);
    };

    const submitVerification = async () => {
        if (!verifyStatus) {
            alert("Silakan pilih status verifikasi.");
            return;
        }

        setSubmitting(true);
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/verifikator/contents/${selectedContent.id}/verify`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({
                    status: verifyStatus,
                    notes: verifyNotes
                })
            });
            const data = await res.json();
            if (res.ok) {
                // Refresh data
                fetchData();
                setIsVerifyModalOpen(false);
                setSelectedContent(null);
            } else {
                alert(data.message || "Gagal memverifikasi.");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan.");
        } finally {
            setSubmitting(false);
        }
    };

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

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' });
    };

    // Prepare chart data
    const chartData = stats ? [
        { name: 'Menunggu', value: stats.waiting, color: 'var(--warning)' },
        { name: 'Disetujui', value: stats.verified, color: 'var(--success)' },
        { name: 'Perlu Revisi', value: stats.needs_revision, color: 'var(--danger)' } // using red/orange for revision
    ].filter(d => d.value > 0) : [];

    const COLORS = chartData.map(d => d.color);

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>{t("Loading...")}</div>;

    return (
        <div className="dashboard-container">
            {/* Header Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CheckCircle size={24} color="var(--primary)" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>
                            Dashboard Verifikator
                        </h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Tinjau dan verifikasi konten yang telah diajukan oleh creator.
                        </p>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--surface)', padding: '10px 16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <Clock size={16} color="var(--text-secondary)" />
                    <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '500' }}>
                        {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="stat-grid" style={{ marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                
                <div className="stat-card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--info-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileText size={20} color="var(--info)" />
                        </div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {stats?.waiting || 0}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        Menunggu Verifikasi
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Konten yang perlu ditinjau
                    </div>
                </div>

                <div className="stat-card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <CheckCircle size={20} color="var(--success)" />
                        </div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {stats?.verified || 0}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        Telah Diverifikasi
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Konten yang sudah disetujui
                    </div>
                </div>

                <div className="stat-card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--warning-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <RotateCcw size={20} color="var(--warning)" />
                        </div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {stats?.needs_revision || 0}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        Perlu Revisi
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Konten yang dikembalikan
                    </div>
                </div>

                <div className="stat-card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--published-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Clock size={20} color="var(--published)" />
                        </div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {stats?.verified_today || 0}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        Total Verifikasi Hari Ini
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Aktivitas hari ini
                    </div>
                </div>

            </div>

            {/* Main Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                
                {/* Left Col: Queue Table */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FileText size={20} color="var(--text-primary)" />
                            <div>
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Antrian Verifikasi</h3>
                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Daftar konten yang menunggu verifikasi dari Anda.</span>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                                <input type="text" placeholder="Cari judul konten..." style={{ padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-soft)', fontSize: '13px', width: '200px' }} />
                            </div>
                            <button style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                                <Filter size={16} /> Semua
                            </button>
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                    <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>No</th>
                                    <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Judul Konten</th>
                                    <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Creator</th>
                                    <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Tanggal Dikirim</th>
                                </tr>
                            </thead>
                            <tbody>
                                {queue.map((item, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)' }}>{index + 1}</td>
                                        <td style={{ padding: '16px 0' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'var(--surface-soft)', overflow: 'hidden' }}>
                                                    {item.thumbnail ? (
                                                        <img src={`http://127.0.0.1:8000/storage/${item.thumbnail}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    ) : (
                                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <FileText size={20} color="var(--text-muted)" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>{item.title}</div>
                                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.description ? item.description.substring(0, 30) + '...' : '-'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 0' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                                                    {item.author?.name ? item.author.name.charAt(0) : 'U'}
                                                </div>
                                                <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{item.author?.name || 'Unknown'}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                            {formatDate(item.updated_at)}
                                        </td>
                                    </tr>
                                ))}
                                {queue.length === 0 && (
                                    <tr>
                                        <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                            Tidak ada antrian verifikasi saat ini.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Col: Charts & Recent */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    
                    {/* Donut Chart */}
                    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                            <FileText size={20} color="var(--text-primary)" />
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Ringkasan Status Verifikasi</h3>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px' }}>
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {chartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Data tidak tersedia</div>
                            )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
                            {chartData.map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color }}></div>
                                        <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                                    </div>
                                    <strong style={{ color: 'var(--text-primary)' }}>{item.value}</strong>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Content */}
                    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FileText size={20} color="var(--text-primary)" />
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Konten Terbaru</h3>
                            </div>
                            <Link href="/verifikator/history" style={{ fontSize: '13px', color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Lihat Semua &rarr;</Link>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {recent.map((item, index) => (
                                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'var(--surface-soft)', overflow: 'hidden' }}>
                                            {item.thumbnail ? (
                                                <img src={`http://127.0.0.1:8000/storage/${item.thumbnail}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <FileText size={16} color="var(--text-muted)" />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '2px' }}>{item.title}</div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.author?.name || 'Unknown'} • {formatDate(item.updated_at)}</div>
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '11px', padding: '4px 8px', borderRadius: '20px', ...getStatusStyle(item.status), fontWeight: '600', whiteSpace: 'nowrap' }}>
                                        {getStatusLabel(item.status)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Banner */}
                    <div style={{ background: 'var(--success-light)', border: '1px solid var(--success)', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--success)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Check size={14} />
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--success)', fontWeight: '500', lineHeight: '1.5' }}>
                            Verifikasi konten dengan teliti untuk memastikan kualitas informasi yang akan dipublikasikan.
                        </div>
                    </div>

                </div>
            </div>

            {/* Modal Verifikasi */}
            {isVerifyModalOpen && selectedContent && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
                    <div style={{ background: 'var(--surface)', borderRadius: '16px', width: '100%', maxWidth: '500px', padding: '24px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Verifikasi Konten</h2>
                            <button onClick={() => setIsVerifyModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <X size={20} color="var(--text-muted)" />
                            </button>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Konten yang diverifikasi:</div>
                            <div style={{ padding: '12px', background: 'var(--surface-soft)', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                                {selectedContent.title}
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>Tindakan</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                                <button 
                                    onClick={() => setVerifyStatus("approved")}
                                    style={{ padding: '10px', borderRadius: '8px', border: `1px solid ${verifyStatus === 'approved' ? 'var(--success)' : 'var(--border)'}`, background: verifyStatus === 'approved' ? 'var(--success-light)' : 'var(--surface)', color: verifyStatus === 'approved' ? 'var(--success)' : 'var(--text-secondary)', fontWeight: '600', fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s' }}>
                                    Setujui
                                </button>
                                <button 
                                    onClick={() => setVerifyStatus("revision")}
                                    style={{ padding: '10px', borderRadius: '8px', border: `1px solid ${verifyStatus === 'revision' ? 'var(--revision)' : 'var(--border)'}`, background: verifyStatus === 'revision' ? 'var(--revision-light)' : 'var(--surface)', color: verifyStatus === 'revision' ? 'var(--revision)' : 'var(--text-secondary)', fontWeight: '600', fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s' }}>
                                    Revisi
                                </button>
                                <button 
                                    onClick={() => setVerifyStatus("rejected")}
                                    style={{ padding: '10px', borderRadius: '8px', border: `1px solid ${verifyStatus === 'rejected' ? 'var(--danger)' : 'var(--border)'}`, background: verifyStatus === 'rejected' ? 'var(--danger-light)' : 'var(--surface)', color: verifyStatus === 'rejected' ? 'var(--danger)' : 'var(--text-secondary)', fontWeight: '600', fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s' }}>
                                    Tolak
                                </button>
                            </div>
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>Catatan (Opsional)</label>
                            <textarea 
                                value={verifyNotes}
                                onChange={(e) => setVerifyNotes(e.target.value)}
                                placeholder="Berikan catatan perbaikan jika perlu revisi atau ditolak..."
                                rows={4}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none', resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button onClick={() => setIsVerifyModalOpen(false)} style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}>
                                Batal
                            </button>
                            <button 
                                onClick={submitVerification}
                                disabled={submitting || !verifyStatus}
                                style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: !verifyStatus || submitting ? 'var(--text-muted)' : 'var(--primary)', color: 'white', fontSize: '14px', fontWeight: '600', cursor: !verifyStatus || submitting ? 'not-allowed' : 'pointer' }}>
                                {submitting ? "Memproses..." : "Konfirmasi"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
