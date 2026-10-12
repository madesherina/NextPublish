"use client";

import { useState, useEffect } from "react";
import { Users, FileText, Activity, Clock, Archive, Settings, UserPlus, Grid, Calendar, FileDown } from "lucide-react";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import "@/app/creator/dashboard.css"; 

export default function AdministratorDashboard() {
    const [stats, setStats] = useState({
        total_users: 0,
        total_contents: 0,
        pending_contents: 0,
        published_contents: 0,
        archived_contents: 0,
        roles_distribution: [],
        status_distribution: [],
        recent_contents: []
    });
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState("");

    useEffect(() => {
        fetchDashboardData();
        updateTime();
        const timer = setInterval(updateTime, 60000);
        return () => clearInterval(timer);
    }, []);

    const updateTime = () => {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('id-ID', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
        }).format(now);
        setCurrentTime(`${formatted} WIB`);
    };

    const fetchDashboardData = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const [statsRes, logsRes] = await Promise.all([
                fetch("http://127.0.0.1:8000/api/v1/admin/dashboard/statistics", {
                    headers: { "Authorization": `Bearer ${token}` }
                }),
                fetch("http://127.0.0.1:8000/api/v1/admin/dashboard/activities?limit=5", {
                    headers: { "Authorization": `Bearer ${token}` }
                })
            ]);

            const statsData = await statsRes.json();
            const logsData = await logsRes.json();

            if (statsRes.ok) setStats(statsData.data);
            if (logsRes.ok) setLogs(logsData.data);
        } catch (error) {
            console.error("Failed to fetch dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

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

    // Chart Colors Configuration
    const ROLE_COLORS = {
        'Administrator': '#8b5cf6', // purple
        'Creator': '#22c55e',       // green
        'Verifikator': '#f59e0b',   // orange
        'Publisher': '#3b82f6'      // blue
    };

    const STATUS_COLORS = {
        'Draft': '#22c55e',
        'draft': '#22c55e',
        'Ditinjau': '#3b82f6',
        'review': '#3b82f6',
        'Perlu Revisi': '#ec4899',
        'revision': '#ec4899',
        'Disetujui': '#06b6d4',
        'approved': '#06b6d4',
        'Dijadwalkan': '#f59e0b',
        'scheduled': '#f59e0b',
        'Dipublikasikan': '#8b5cf6',
        'published': '#8b5cf6',
        'Diarsipkan': '#64748b',
        'archived': '#64748b'
    };

    // Format role distribution for chart
    const roleData = stats.roles_distribution.map(role => ({
        name: role.name,
        value: role.total,
        color: ROLE_COLORS[role.name] || '#ccc'
    }));

    // Format status distribution for chart
    const statusData = stats.status_distribution.map(status => ({
        name: status.status,
        value: status.total,
        color: STATUS_COLORS[status.status] || '#ccc'
    }));

    const getStatusStyle = (status) => {
        switch(status) {
            case 'Ditinjau':
            case 'review': return { color: '#3b82f6' };
            case 'Draft':
            case 'draft': return { color: '#64748b' };
            case 'Perlu Revisi':
            case 'revision': return { color: '#ec4899' };
            case 'Disetujui':
            case 'approved': return { color: '#22c55e' };
            case 'Dijadwalkan':
            case 'scheduled': return { color: '#f59e0b' };
            case 'Dipublikasikan':
            case 'published': return { color: '#8b5cf6' };
            default: return { color: 'var(--text-secondary)' };
        }
    };

    const getActivityDotColor = (desc) => {
        if(desc.toLowerCase().includes('membuat')) return 'green';
        if(desc.toLowerCase().includes('memverifikasi') || desc.toLowerCase().includes('menyetujui')) return 'blue';
        if(desc.toLowerCase().includes('menjadwalkan')) return 'purple';
        if(desc.toLowerCase().includes('menambahkan')) return 'orange';
        return 'blue';
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Memuat data dashboard...</div>;
    }

    return (
        <div className="admin-dashboard-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* HEADER */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ width: '48px', height: '48px', background: '#2f7d57', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#fff' }}>
                        <Grid size={24} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>Dashboard Administrator</h1>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Selamat datang kembali! Pantau aktivitas dan kelola sistem NexPublish.</p>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <Calendar size={16} />
                    <span>{currentTime}</span>
                </div>
            </div>

            {/* TOP STATS CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                {/* Total Pengguna */}
                <div className="dashboard-panel" style={{ padding: '20px', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <div style={{ width: '40px', height: '40px', background: '#eefcf4', color: '#2f9e65', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Users size={20} />
                            </div>
                            <div>
                                <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>Total Pengguna</h3>
                                <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1 }}>{stats.total_users}</div>
                            </div>
                        </div>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px', borderTop: '1px solid var(--border)', paddingTop: '12px' }}>
                        {stats.roles_distribution.map(role => (
                            <div key={role.name} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: ROLE_COLORS[role.name] || '#ccc' }}></span>
                                {role.name} <strong>{role.total}</strong>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Total Konten */}
                <div className="dashboard-panel" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#eff6ff', color: '#3b82f6', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileText size={20} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>Total Konten</h3>
                            <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1 }}>{stats.total_contents}</div>
                        </div>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, marginTop: '26px' }}>Seluruh konten yang pernah dibuat</p>
                </div>

                {/* Konten Dalam Proses */}
                <div className="dashboard-panel" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#fffbeb', color: '#f59e0b', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Clock size={20} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>Konten Dalam Proses</h3>
                            <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1 }}>{stats.pending_contents}</div>
                        </div>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, marginTop: '26px' }}>Sedang dalam proses workflow</p>
                </div>

                {/* Konten Diarsipkan */}
                <div className="dashboard-panel" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', background: '#f5f3ff', color: '#8b5cf6', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Archive size={20} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>Konten Diarsipkan</h3>
                            <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1 }}>{stats.archived_contents}</div>
                        </div>
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, marginTop: '26px' }}>Tersimpan dalam arsip</p>
                </div>
            </div>

            {/* CHARTS ROW */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {/* Status Konten Chart */}
                <div className="dashboard-panel" style={{ padding: '20px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                        <FileText size={16} style={{ color: 'var(--text-secondary)' }} />
                        Ringkasan Status Konten
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ width: '200px', height: '200px', position: 'relative' }}>
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 0 }}>
                                <span style={{ fontSize: '24px', fontWeight: '800', lineHeight: 1, color: 'var(--text-primary)' }}>{stats.total_contents}</span>
                                <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Total Konten</span>
                            </div>
                            <div style={{ position: 'relative', width: '100%', height: '100%', zIndex: 10 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={2}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {statusData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'y-12px x-8px', paddingLeft: '20px', rowGap: '12px' }}>
                            {statusData.map((entry, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: entry.color }}></div>
                                        <span style={{ color: 'var(--text-secondary)' }}>{entry.name}</span>
                                    </div>
                                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{entry.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Role Chart */}
                <div className="dashboard-panel" style={{ padding: '20px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                        <Users size={16} style={{ color: 'var(--text-secondary)' }} />
                        Distribusi Pengguna Berdasarkan Role
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ width: '200px', height: '200px', position: 'relative' }}>
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 0 }}>
                                <span style={{ fontSize: '24px', fontWeight: '800', lineHeight: 1, color: 'var(--text-primary)' }}>{stats.total_users}</span>
                                <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Total Pengguna</span>
                            </div>
                            <div style={{ position: 'relative', width: '100%', height: '100%', zIndex: 10 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={roleData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={2}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {roleData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', paddingLeft: '20px' }}>
                            {roleData.map((entry, idx) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: entry.color }}></div>
                                        <span style={{ color: 'var(--text-secondary)' }}>{entry.name}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{entry.value}</span>
                                        <span style={{ color: 'var(--text-muted)', width: '30px', textAlign: 'right' }}>
                                            {stats.total_users > 0 ? Math.round((entry.value / stats.total_users) * 100) : 0}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* LISTS ROW */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                
                {/* Aktivitas Terbaru */}
                <div className="dashboard-panel" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                            <Activity size={16} style={{ color: 'var(--text-secondary)' }} />
                            Aktivitas Terbaru
                        </h3>
                        <Link href="/administrator/activities" style={{ fontSize: '12px', color: '#2f9e65', textDecoration: 'none', fontWeight: '600' }}>
                            Lihat Semua &rarr;
                        </Link>
                    </div>
                    <div className="activity-timeline" style={{ paddingLeft: '8px' }}>
                        {logs.length === 0 ? (
                            <div style={{ padding: "20px", textAlign: "center", color: "var(--text-muted)", fontSize: "12px" }}>Belum ada aktivitas.</div>
                        ) : (
                            logs.map(log => (
                                <div className="timeline-item" key={`act-${log.id}`} style={{ paddingBottom: '20px' }}>
                                    <div className={`timeline-dot ${getActivityDotColor(log.description)}`}></div>
                                    <div className="timeline-content" style={{ fontSize: '12px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div>
                                                <strong>{log.user?.name || 'Sistem'}</strong> {log.description}
                                            </div>
                                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap', marginLeft: '12px' }}>
                                                {timeAgo(log.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Konten Terbaru */}
                <div className="dashboard-panel" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                            <FileText size={16} style={{ color: 'var(--text-secondary)' }} />
                            Konten Terbaru
                        </h3>
                        <Link href="/administrator/contents" style={{ fontSize: '12px', color: '#2f9e65', textDecoration: 'none', fontWeight: '600' }}>
                            Lihat Semua &rarr;
                        </Link>
                    </div>
                    
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                                    <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: '600' }}>Judul Konten</th>
                                    <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: '600' }}>Creator</th>
                                    <th style={{ textAlign: 'left', padding: '8px 0', fontWeight: '600' }}>Status</th>
                                    <th style={{ textAlign: 'right', padding: '8px 0', fontWeight: '600' }}>Tanggal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recent_contents.length === 0 ? (
                                    <tr><td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Belum ada konten.</td></tr>
                                ) : (
                                    stats.recent_contents.map(content => {
                                        const date = new Date(content.created_at);
                                        const formattedTime = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(date);
                                        const formattedDate = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
                                        return (
                                            <tr key={content.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                                <td style={{ padding: '12px 0', fontWeight: '500', color: 'var(--text-primary)', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                    {content.title}
                                                </td>
                                                <td style={{ padding: '12px 0', color: 'var(--text-secondary)' }}>
                                                    {content.user?.name || '-'}
                                                </td>
                                                <td style={{ padding: '12px 0' }}>
                                                    <span style={{ fontSize: '11px', fontWeight: '600', ...getStatusStyle(content.status) }}>
                                                        {content.status}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px 0', textAlign: 'right', color: 'var(--text-secondary)', fontSize: '11px' }}>
                                                    {formattedDate}<br/>
                                                    <span style={{ color: 'var(--text-muted)' }}>{formattedTime}</span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

            {/* QUICK ACTIONS ROW */}
            <div className="dashboard-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', margin: '0 0 16px 0' }}>
                    <Settings size={16} style={{ color: 'var(--text-secondary)' }} />
                    Aksi Cepat
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                    
                    <Link href="/administrator/users/create" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#eefcf4', borderRadius: '12px', textDecoration: 'none', border: '1px solid #cbf4dc' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ color: '#2f9e65' }}><UserPlus size={20} /></div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '13px', fontWeight: '600', color: '#183b2a' }}>Tambah Pengguna</span>
                                <span style={{ fontSize: '11px', color: '#2f7d57' }}>Buat pengguna baru ke dalam sistem</span>
                            </div>
                        </div>
                        <div style={{ color: '#2f9e65' }}>&rarr;</div>
                    </Link>

                    <Link href="/administrator/users" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#eefcf4', borderRadius: '12px', textDecoration: 'none', border: '1px solid #cbf4dc' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ color: '#2f9e65' }}><Users size={20} /></div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '13px', fontWeight: '600', color: '#183b2a' }}>Kelola Pengguna</span>
                                <span style={{ fontSize: '11px', color: '#2f7d57' }}>Lihat dan kelola data pengguna</span>
                            </div>
                        </div>
                        <div style={{ color: '#2f9e65' }}>&rarr;</div>
                    </Link>

                    <Link href="/administrator/settings" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#eff6ff', borderRadius: '12px', textDecoration: 'none', border: '1px solid #dbeafe' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ color: '#3b82f6' }}><Settings size={20} /></div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '13px', fontWeight: '600', color: '#1e3a8a' }}>Pengaturan Sistem</span>
                                <span style={{ fontSize: '11px', color: '#3b82f6' }}>Konfigurasi sistem dan aplikasi</span>
                            </div>
                        </div>
                        <div style={{ color: '#3b82f6' }}>&rarr;</div>
                    </Link>

                    <Link href="/administrator/contents/archive" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#f5f3ff', borderRadius: '12px', textDecoration: 'none', border: '1px solid #ede9fe' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ color: '#8b5cf6' }}><Archive size={20} /></div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '13px', fontWeight: '600', color: '#4c1d95' }}>Lihat Arsip</span>
                                <span style={{ fontSize: '11px', color: '#8b5cf6' }}>Akses konten yang diarsipkan</span>
                            </div>
                        </div>
                        <div style={{ color: '#8b5cf6' }}>&rarr;</div>
                    </Link>

                </div>
            </div>

        </div>
    );
}
