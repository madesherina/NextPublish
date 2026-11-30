"use client";

import { useState, useEffect } from "react";
import { 
    FileText, 
    Search,
    CalendarClock,
    Clock
} from "lucide-react";
import Link from "next/link";
import { useSettings } from "@/components/SettingsContext";
import '../../creator/dashboard.css'; 

export default function PublisherScheduled() {
    const { settings, t } = useSettings();
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const fetchQueue = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;

            try {
                const res = await fetch("http://127.0.0.1:8000/api/v1/publisher/contents/scheduled", {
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
        const pollTimer = setInterval(fetchQueue, 30000);
        return () => clearInterval(pollTimer);
    }, []);

    useEffect(() => {
        document.title = "Konten Terjadwal - " + (settings?.site_name || "NexPublish");
    }, [settings]);

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' });
    };

    const filteredQueue = queue.filter(item => 
        item.title.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>{t("Loading...")}</div>;

    return (
        <div className="dashboard-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--info-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CalendarClock size={24} color="var(--info)" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>
                            Konten Terjadwal
                        </h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Daftar konten yang sedang menunggu waktu tayang.
                        </p>
                    </div>
                </div>
            </div>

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
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Jadwal Tayang</th>
                                <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', textAlign: 'right' }}>Status</th>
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
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                                            <Clock size={14} />
                                            {formatDate(item.scheduled_at)}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                                        <span style={{
                                            fontSize: '12px',
                                            padding: '6px 12px',
                                            borderRadius: '20px',
                                            background: item.is_today ? 'rgba(245, 158, 11, 0.14)' : 'var(--info-light)',
                                            color: item.is_today ? '#b45309' : 'var(--info)',
                                            fontWeight: '600',
                                            whiteSpace: 'nowrap',
                                            display: 'inline-block'
                                        }}>
                                            {item.is_today ? 'Jadwal Hari Ini' : 'Terjadwal'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {filteredQueue.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <CalendarClock size={40} style={{ opacity: 0.2, margin: '0 auto 16px auto' }} />
                                        <p style={{ margin: 0, fontSize: '14px' }}>
                                            {search ? 'Tidak ada konten yang cocok dengan pencarian.' : 'Tidak ada konten terjadwal saat ini.'}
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
