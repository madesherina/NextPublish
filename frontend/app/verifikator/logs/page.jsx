"use client";

import { useState, useEffect } from "react";
import { 
    Activity, 
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    User as UserIcon,
    Clock
} from "lucide-react";
import { useSettings } from "@/components/SettingsContext";
import '../../creator/dashboard.css'; 

export default function LogsPage() {
    const { settings, t } = useSettings();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchData = async (page = 1, search = "") => {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const url = new URL("http://127.0.0.1:8000/api/v1/verifikator/logs");
            url.searchParams.append("page", page);
            if (search) url.searchParams.append("search", search);

            const res = await fetch(url.toString(), { headers: { "Authorization": `Bearer ${token}` } });
            const data = await res.json();

            if (data.success) {
                setLogs(data.data.data || []);
                setTotalPages(data.data.last_page || 1);
                setCurrentPage(data.data.current_page || 1);
            }
        } catch (error) {
            console.error("Failed to fetch logs", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        document.title = "Log Aktivitas - " + (settings?.site_name || "NexPublish");
    }, [settings]);

    const handleSearch = (e) => {
        if (e.key === "Enter") {
            fetchData(1, searchTerm);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' });
    };

    const getActionColor = (action) => {
        if (action.includes('login') || action.includes('auth')) return 'var(--primary)';
        if (action.includes('update') || action.includes('edit') || action.includes('verify')) return 'var(--success)';
        if (action.includes('delete') || action.includes('remove') || action.includes('reject')) return 'var(--danger)';
        return 'var(--info)';
    };

    return (
        <div className="dashboard-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Activity size={24} color="var(--primary)" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>
                            Log Aktivitas
                        </h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Jejak aktivitas dan tindakan Anda di dalam sistem verifikasi.
                        </p>
                    </div>
                </div>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Semua Aktivitas</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                            <input 
                                type="text" 
                                placeholder="Cari log..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={handleSearch}
                                style={{ padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface-soft)', fontSize: '13px', width: '250px', outline: 'none', color: 'var(--text-primary)' }} 
                            />
                        </div>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', width: '15%' }}>Waktu</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', width: '20%' }}>Aksi</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', width: '45%' }}>Deskripsi</th>
                                <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', width: '20%' }}>Alamat IP</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        Memuat data...
                                    </td>
                                </tr>
                            ) : logs.length > 0 ? (
                                logs.map((item, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-primary)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Clock size={14} color="var(--text-muted)" />
                                            {formatDate(item.created_at)}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 0' }}>
                                        <span style={{ fontSize: '12px', padding: '4px 8px', borderRadius: '4px', border: `1px solid ${getActionColor(item.action)}`, color: getActionColor(item.action), fontWeight: '600' }}>
                                            {item.action}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 0', fontSize: '14px', color: 'var(--text-secondary)' }}>
                                        {item.description}
                                    </td>
                                    <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-muted)' }}>
                                        {item.ip_address || '-'}
                                    </td>
                                </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        Belum ada log aktivitas yang tercatat.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            Halaman {currentPage} dari {totalPages}
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button 
                                onClick={() => fetchData(currentPage - 1, searchTerm)}
                                disabled={currentPage === 1}
                                style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', opacity: currentPage === 1 ? 0.5 : 1 }}>
                                <ChevronLeft size={16} color="var(--text-secondary)" />
                            </button>
                            <button 
                                onClick={() => fetchData(currentPage + 1, searchTerm)}
                                disabled={currentPage === totalPages}
                                style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', opacity: currentPage === totalPages ? 0.5 : 1 }}>
                                <ChevronRight size={16} color="var(--text-secondary)" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
