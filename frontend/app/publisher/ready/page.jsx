"use client";

import { useState, useEffect } from "react";
import { 
    FileText, 
    Search,
    UploadCloud,
    Clock,
    BellRing,
    AlertTriangle
} from "lucide-react";
import Link from "next/link";
import { useSettings } from "@/components/SettingsContext";
import '../../creator/dashboard.css'; 

export default function PublisherReady() {
    const { settings, t } = useSettings();
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const fetchQueue = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;

            try {
                const res = await fetch("http://127.0.0.1:8000/api/v1/publisher/contents/ready", {
                    headers: {
                        "Accept": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });
                const data = await res.json();
                if (data.success || data.status === 'success') {
                    setQueue(data.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch queue", error);
            } finally {
                setLoading(false);
            }
        };

        fetchQueue();
        const pollTimer = setInterval(() => {
            setNow(new Date());
            fetchQueue();
        }, 30000);
        return () => clearInterval(pollTimer);
    }, []);

    useEffect(() => {
        document.title = "Siap Dipublikasikan - " + (settings?.site_name || "NexPublish");
    }, [settings]);

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' });
    };

    const getScheduleStatus = (dateString) => {
        if (!dateString) {
            return { type: 'due', label: 'Siap Dipublikasikan Sekarang', sublabel: '' };
        }
        const scheduled = new Date(dateString);
        const diffMs = now.getTime() - scheduled.getTime();
        const isSameDay =
            scheduled.getFullYear() === now.getFullYear() &&
            scheduled.getMonth() === now.getMonth() &&
            scheduled.getDate() === now.getDate();

        const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));
        let relative = 'Baru saja masuk jadwal';
        if (diffMinutes >= 60 * 24) {
            relative = `Terlewat ${Math.floor(diffMinutes / (60 * 24))} hari lalu`;
        } else if (diffMinutes >= 60) {
            relative = `Tiba ${Math.floor(diffMinutes / 60)} jam lalu`;
        } else if (diffMinutes >= 1) {
            relative = `Tiba ${diffMinutes} menit lalu`;
        }

        if (!isSameDay && diffMs > 0) {
            return { type: 'overdue', label: 'Melewati Jadwal • Segera Publish', sublabel: relative };
        }
        return { type: 'today', label: 'Jadwal Hari Ini • Waktunya Publish', sublabel: relative };
    };

    const dueTodayCount = queue.filter((item) => {
        if (!item.scheduled_at) return true;
        const d = new Date(item.scheduled_at);
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    }).length;

    const overdueCount = queue.filter((item) => {
        if (!item.scheduled_at) return false;
        const d = new Date(item.scheduled_at);
        const isSameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
        return !isSameDay && d.getTime() < now.getTime();
    }).length;

    const filteredQueue = queue.filter(item => 
        item.title.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>{t("Loading...")}</div>;

    return (
        <div className="dashboard-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <UploadCloud size={24} color="var(--primary)" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>
                            Siap Dipublikasikan
                        </h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Konten yang waktu jadwal tayangnya sudah tiba. Segera unduh dan publikasikan.
                        </p>
                    </div>
                </div>
            </div>

            {queue.length > 0 && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexWrap: 'wrap',
                    padding: '16px 20px',
                    marginBottom: '20px',
                    borderRadius: '14px',
                    background: overdueCount > 0 ? 'rgba(239, 68, 68, 0.08)' : 'rgba(245, 158, 11, 0.1)',
                    border: `1px solid ${overdueCount > 0 ? 'rgba(239, 68, 68, 0.3)' : 'rgba(245, 158, 11, 0.35)'}`
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '12px',
                            background: overdueCount > 0 ? 'rgba(239, 68, 68, 0.16)' : 'rgba(245, 158, 11, 0.18)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                        }}>
                            <BellRing size={20} color={overdueCount > 0 ? '#dc2626' : '#d97706'} />
                        </div>
                        <div>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: overdueCount > 0 ? '#b91c1c' : '#b45309', marginBottom: '2px' }}>
                                Pengingat Jadwal Publish!
                            </div>
                            <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
                                Terdapat <strong>{queue.length} konten</strong> yang sudah masuk waktu jadwal publikasinya
                                {dueTodayCount > 0 ? ` (${dueTodayCount} jadwal hari ini` : ''}
                                {dueTodayCount > 0 && overdueCount > 0 ? `, ${overdueCount} melewati jadwal)` : dueTodayCount > 0 ? ')' : overdueCount > 0 ? ` (${overdueCount} melewati jadwal)` : ''}.
                                {' '}Segera unduh aset konten dan lakukan publikasi ke platform tujuan.
                            </div>
                        </div>
                    </div>
                    <div style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        color: overdueCount > 0 ? '#b91c1c' : '#b45309',
                        background: 'var(--surface)',
                        padding: '6px 12px',
                        borderRadius: '999px',
                        border: `1px solid ${overdueCount > 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(245, 158, 11, 0.3)'}`
                    }}>
                        {now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                </div>
            )}

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                            <input 
                                type="text" 
                                placeholder="Cari judul konten..." 
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{ padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-soft)', fontSize: '13px', width: '250px' }} 
                            />
                        </div>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        Menampilkan <strong>{filteredQueue.length}</strong> konten
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface-soft)' }}>
                                <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>No</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Judul Konten</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Creator</th>
                                <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Platform</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Waktu Tayang</th>
                                <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', textAlign: 'right' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredQueue.map((item, index) => (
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
                                                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.description ? item.description.substring(0, 50) + '...' : '-'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                                                {item.user?.name ? item.user.name.charAt(0) : 'U'}
                                            </div>
                                            <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{item.user?.name || 'Unknown'}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                        <div style={{ display: 'inline-block', padding: '4px 10px', background: 'var(--surface-soft)', border: '1px solid var(--border)', borderRadius: '6px', fontWeight: '600', color: 'var(--text-primary)' }}>
                                            {item.platform || '-'}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                        {(() => {
                                            const scheduleStatus = getScheduleStatus(item.scheduled_at);
                                            const isOverdue = scheduleStatus.type === 'overdue';
                                            return (
                                                <div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', color: isOverdue ? '#dc2626' : '#d97706', fontWeight: 600 }}>
                                                        <Clock size={14} />
                                                        {formatDate(item.scheduled_at)}
                                                    </div>
                                                    <div style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '5px',
                                                        fontSize: '11px',
                                                        fontWeight: 700,
                                                        padding: '3px 8px',
                                                        borderRadius: '999px',
                                                        background: isOverdue ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.14)',
                                                        color: isOverdue ? '#dc2626' : '#b45309'
                                                    }}>
                                                        {isOverdue ? <AlertTriangle size={12} /> : <BellRing size={12} />}
                                                        {scheduleStatus.label}
                                                    </div>
                                                    {scheduleStatus.sublabel && (
                                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                                                            {scheduleStatus.sublabel}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })()}
                                    </td>
                                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                                        <Link href={`/publisher/ready/${item.id}`} style={{ padding: '8px 14px', borderRadius: '8px', background: 'var(--primary)', color: 'white', fontSize: '12px', fontWeight: '600', textDecoration: 'none', display: 'inline-block' }}>
                                            Eksekusi
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {filteredQueue.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <UploadCloud size={40} style={{ opacity: 0.2, margin: '0 auto 16px auto' }} />
                                        <p style={{ margin: 0, fontSize: '14px' }}>
                                            {search ? 'Tidak ada konten yang cocok dengan pencarian.' : 'Tidak ada konten yang siap dipublikasikan.'}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
