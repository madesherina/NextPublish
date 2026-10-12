"use client";

import { useState, useEffect } from "react";
import { 
    CheckCircle, 
    Clock, 
    FileText, 
    Search,
    Filter,
    Activity,
    ChevronRight,
    Send
} from "lucide-react";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import { useSettings } from "@/components/SettingsContext";
import '../creator/dashboard.css'; 

export default function PublisherDashboard() {
    const { settings, t } = useSettings();
    const [stats, setStats] = useState(null);
    const [queue, setQueue] = useState([]);
    const [recent, setRecent] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const [statsRes, queueRes, recentRes] = await Promise.all([
                fetch("http://127.0.0.1:8000/api/v1/publisher/dashboard/statistics", { headers: { "Authorization": `Bearer ${token}` } }),
                fetch("http://127.0.0.1:8000/api/v1/publisher/contents/queue", { headers: { "Authorization": `Bearer ${token}` } }),
                fetch("http://127.0.0.1:8000/api/v1/publisher/contents/archived", { headers: { "Authorization": `Bearer ${token}` } })
            ]);

            const statsData = await statsRes.json();
            const queueData = await queueRes.json();
            const recentData = await recentRes.json();

            if (statsData.success || statsData.status === 'success') setStats(statsData.data);
            if (queueData.success || queueData.status === 'success') setQueue(queueData.data);
            if (recentData.success || recentData.status === 'success') setRecent(recentData.data.slice(0, 5));
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        document.title = "Dashboard Publisher - " + (settings?.site_name || "NexPublish");
    }, [settings]);

    const getStatusStyle = (status) => {
        switch (status) {
            case 'approved': return { background: 'var(--success-light)', color: 'var(--success)' };
            case 'scheduled': return { background: 'var(--info-light)', color: 'var(--info)' };
            case 'ready': return { background: 'var(--primary-soft)', color: 'var(--primary)' };
            case 'published': return { background: 'var(--published-light)', color: 'var(--published)' };
            default: return { background: 'var(--draft-light)', color: 'var(--draft)' };
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'approved': return 'Menunggu Publish';
            case 'scheduled': return 'Terjadwal';
            case 'ready': return 'Siap Dipublikasikan';
            case 'published': return 'Diarsipkan';
            default: return status;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' });
    };

    const chartData = stats ? [
        { name: 'Menunggu', value: stats.waiting_publish, color: 'var(--warning)' },
        { name: 'Terjadwal', value: stats.scheduled, color: 'var(--info)' },
        { name: 'Siap Publish', value: stats.ready, color: 'var(--primary)' },
        { name: 'Arsip', value: stats.archived, color: 'var(--success)' }
    ].filter(d => d.value > 0) : [];

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>{t("Loading...")}</div>;

    return (
        <div className="dashboard-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Send size={24} color="var(--primary)" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>
                            Dashboard Publisher
                        </h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Jadwalkan dan publikasikan konten ke berbagai platform.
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
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--warning-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileText size={20} color="var(--warning)" />
                        </div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {stats?.waiting_publish || 0}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        Menunggu Publish
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Konten yang siap dijadwalkan
                    </div>
                </div>

                <div className="stat-card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--info-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Clock size={20} color="var(--info)" />
                        </div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {stats?.scheduled || 0}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        Terjadwal
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Menunggu waktu tayang
                    </div>
                </div>

                <div className="stat-card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Send size={20} color="var(--primary)" />
                        </div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {stats?.ready || 0}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        Siap Dipublikasikan
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Waktu tayang telah tiba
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
                        {stats?.archived || 0}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        Arsip
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Konten yang selesai dipublikasikan
                    </div>
                </div>

            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                
                {/* Left Col: Queue Table */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FileText size={20} color="var(--text-primary)" />
                            <div>
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Antrian Publish</h3>
                                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Daftar konten yang siap dijadwalkan atau dipublikasikan.</span>
                            </div>
                        </div>
                        <Link href="/publisher/queue" style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '13px', color: 'var(--text-primary)', textDecoration: 'none' }}>
                            Lihat Semua
                        </Link>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                    <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Judul Konten</th>
                                    <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Creator</th>
                                    <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {queue.slice(0, 5).map((item, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '16px 20px' }}>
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
                                                    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '20px', background: 'var(--success-light)', color: 'var(--success)', fontWeight: '600' }}>Menunggu Publish</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 0' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{item.user?.name || 'Unknown'}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <Link href={`/publisher/queue/${item.id}`} style={{ padding: '6px 12px', borderRadius: '6px', background: 'var(--primary)', color: 'white', fontSize: '12px', fontWeight: '600', textDecoration: 'none' }}>
                                                Publish
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {queue.length === 0 && (
                                    <tr>
                                        <td colSpan="3" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                            Tidak ada antrian publish saat ini.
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
                            <Activity size={20} color="var(--text-primary)" />
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Statistik Publisher</h3>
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

                    {/* Recent History */}
                    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <FileText size={20} color="var(--text-primary)" />
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Riwayat Terbaru</h3>
                            </div>
                            <Link href="/publisher/archived" style={{ fontSize: '13px', color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Lihat Arsip &rarr;</Link>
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
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.platform || '-'} • {formatDate(item.updated_at)}</div>
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '11px', padding: '4px 8px', borderRadius: '20px', ...getStatusStyle(item.status), fontWeight: '600', whiteSpace: 'nowrap' }}>
                                        {getStatusLabel(item.status)}
                                    </span>
                                </div>
                            ))}
                            {recent.length === 0 && (
                                <div style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '10px 0' }}>Belum ada riwayat</div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
