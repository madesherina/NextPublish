"use client";

import { useState, useEffect } from "react";
import { 
    FileText, 
    Search,
    Filter,
    Eye,
    Check,
    X,
    ChevronLeft,
    ChevronRight,
    Image as ImageIcon,
    Video,
    Download
} from "lucide-react";
import { useSettings } from "@/components/SettingsContext";
import { useRouter } from "next/navigation";
import '../../creator/dashboard.css'; 

export default function QueuePage() {
    const { settings, t } = useSettings();
    const router = useRouter();
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [perPage, setPerPage] = useState(10);
    


    const fetchData = async (page = 1, search = "") => {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const url = new URL("http://127.0.0.1:8000/api/v1/verifikator/contents");
            url.searchParams.append("status", "review");
            url.searchParams.append("page", page);
            if (search) url.searchParams.append("search", search);

            const res = await fetch(url.toString(), { headers: { "Authorization": `Bearer ${token}` } });
            const data = await res.json();

            if (data.success) {
                setQueue(data.data.data || []);
                setTotalPages(data.data.last_page || 1);
                setCurrentPage(data.data.current_page || 1);
                setPerPage(data.data.per_page || 10);
            }
        } catch (error) {
            console.error("Failed to fetch queue", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        document.title = "Antrian Verifikasi - " + (settings?.site_name || "NexPublish");
    }, [settings]);

    const handleSearch = (e) => {
        if (e.key === "Enter") {
            fetchData(1, searchTerm);
        }
    };



    const handleReviewClick = (item) => {
        router.push(`/verifikator/review/${item.id}`);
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

    return (
        <div className="dashboard-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--warning-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FileText size={24} color="var(--warning)" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>
                            Antrian Verifikasi
                        </h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>
                            Daftar seluruh konten yang sedang menunggu untuk ditinjau.
                        </p>
                    </div>
                </div>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Daftar Antrian</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                            <input 
                                type="text" 
                                placeholder="Cari judul konten..." 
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
                                <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', width: '60px' }}>No</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Judul Konten</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Tipe</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Creator</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Tanggal Dikirim</th>
                                <th style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Status</th>
                                <th style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        Memuat data...
                                    </td>
                                </tr>
                            ) : queue.length > 0 ? (
                                queue.map((item, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>{(currentPage - 1) * perPage + index + 1}</td>
                                    <td style={{ padding: '16px 0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'var(--surface-soft)', overflow: 'hidden' }}>
                                                {item.thumbnail ? (
                                                    <img src={`http://127.0.0.1:8000/storage/${item.thumbnail}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <ImageIcon size={20} color="var(--text-muted)" />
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
                                        <span style={{ fontSize: '12px', padding: '4px 8px', borderRadius: '4px', background: 'var(--info-light)', color: 'var(--info)', fontWeight: '600', textTransform: 'capitalize' }}>{item.content_type || 'Artikel'}</span>
                                    </td>
                                    <td style={{ padding: '16px 0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                                                {item.author?.name ? item.author.name.charAt(0) : 'U'}
                                            </div>
                                            <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{item.author?.name || 'Unknown'}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                        {formatDate(item.updated_at)}
                                    </td>
                                    <td style={{ padding: '16px 0' }}>
                                        <span style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '20px', ...getStatusStyle(item.status), fontWeight: '600' }}>{getStatusLabel(item.status)}</span>
                                    </td>
                                    <td style={{ padding: '16px 20px' }}>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button onClick={() => router.push(`/verifikator/contents/${item.id}`)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                                <Eye size={16} color="var(--text-secondary)" />
                                            </button>
                                            <button onClick={() => handleReviewClick(item)} style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px', color: 'white', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                                                <Check size={14} color="white" /> Review
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        Tidak ada antrian verifikasi yang sesuai.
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
