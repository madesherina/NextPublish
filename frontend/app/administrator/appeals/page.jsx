"use client";

import { useState, useEffect } from "react";
import { AlertCircle, FileText, CheckCircle, XCircle, Search, Shield } from "lucide-react";
import Link from "next/link";

export default function AdminAppealsPage() {
    const [appeals, setAppeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedAppeal, setSelectedAppeal] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [showProof, setShowProof] = useState(false);

    useEffect(() => {
        fetchAppeals();
    }, []);

    const fetchAppeals = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch("http://127.0.0.1:8000/api/v1/admin/appeals", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                setAppeals(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch appeals:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleReview = async (status) => {
        if (!replyText.trim() && status === 'rejected') {
            alert("Harap berikan balasan/alasan penolakan.");
            return;
        }

        if (!confirm(`Apakah Anda yakin ingin ${status === 'accepted' ? 'Menerima' : 'Menolak'} pertinjauan ini?`)) return;

        setSubmitting(true);
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/v1/admin/appeals/${selectedAppeal.id}/review`, {
                method: "POST",
                headers: { 
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status, admin_reply: replyText })
            });

            if (res.ok) {
                alert("Pertinjauan berhasil diproses.");
                setSelectedAppeal(null);
                setReplyText("");
                fetchAppeals();
            } else {
                const data = await res.json();
                alert(`Gagal memproses: ${data.message}`);
            }
        } catch (error) {
            console.error("Error reviewing appeal:", error);
            alert("Terjadi kesalahan sistem.");
        } finally {
            setSubmitting(false);
        }
    };

    const filteredAppeals = appeals.filter(appeal => 
        appeal.user?.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        appeal.user?.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="content-management-page">
            <section className="management-header">
                <div className="management-heading">
                    <span className="management-eyebrow">ADMINISTRATOR</span>
                    <h2>Pertinjauan Akun (Appeals)</h2>
                    <p>Tinjau pengajuan pemulihan dari akun pengguna yang dinonaktifkan.</p>
                </div>
            </section>

            <div style={{ background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: '12px', padding: '8px 16px', width: '300px' }}>
                        <Search size={16} color="var(--text-muted)" style={{ marginRight: '8px' }} />
                        <input 
                            type="text" 
                            placeholder="Cari nama atau email..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px', color: 'var(--text-primary)' }}
                        />
                    </div>
                </div>

                <div style={{ padding: '0', overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--background)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '16px 24px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Pengguna</th>
                                <th style={{ padding: '16px 24px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Tanggal</th>
                                <th style={{ padding: '16px 24px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Status</th>
                                <th style={{ padding: '16px 24px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Memuat data...</td></tr>
                            ) : filteredAppeals.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <AlertCircle size={32} style={{ opacity: 0.2, margin: '0 auto 12px auto' }} />
                                        Belum ada pengajuan pertinjauan.
                                    </td>
                                </tr>
                            ) : filteredAppeals.map(appeal => (
                                <tr key={appeal.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} onMouseOver={(e)=>e.currentTarget.style.background='var(--background)'} onMouseOut={(e)=>e.currentTarget.style.background='transparent'}>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '14px' }}>{appeal.user?.name}</div>
                                        <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{appeal.user?.email}</div>
                                    </td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                        {new Date(appeal.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                    <td style={{ padding: '16px 24px' }}>
                                        {appeal.status === 'pending' && <span style={{ padding: '4px 10px', background: '#fef3c7', color: '#d97706', borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>Pending</span>}
                                        {appeal.status === 'accepted' && <span style={{ padding: '4px 10px', background: '#dcfce7', color: '#16a34a', borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>Diterima</span>}
                                        {appeal.status === 'rejected' && <span style={{ padding: '4px 10px', background: '#fee2e2', color: '#dc2626', borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>Ditolak</span>}
                                    </td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <button 
                                            onClick={() => { setSelectedAppeal(appeal); setShowProof(false); }}
                                            style={{ padding: '8px 16px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                                        >
                                            Tinjau
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Review */}
            {selectedAppeal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: 'white', borderRadius: '24px', padding: '32px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h3 style={{ margin: 0, fontSize: '20px', color: 'var(--text-primary)' }}>Detail Pertinjauan</h3>
                            <button onClick={() => { setSelectedAppeal(null); setShowProof(false); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><XCircle size={24} /></button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                            <div>
                                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Nama Pengguna</label>
                                <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}>{selectedAppeal.user?.name}</div>
                            </div>
                            <div>
                                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Status Saat Ini</label>
                                <div>
                                    <span style={{ fontSize: '13px', padding: '2px 8px', background: selectedAppeal.status === 'pending' ? '#fef3c7' : (selectedAppeal.status === 'accepted' ? '#dcfce7' : '#fee2e2'), color: selectedAppeal.status === 'pending' ? '#d97706' : (selectedAppeal.status === 'accepted' ? '#16a34a' : '#dc2626'), borderRadius: '8px' }}>
                                        {selectedAppeal.status.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div style={{ background: '#fef2f2', padding: '16px', borderRadius: '12px', marginBottom: '16px', border: '1px solid #fecaca' }}>
                            <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#991b1b' }}>Alasan Penonaktifan (Dari Admin)</h4>
                            <p style={{ margin: 0, fontSize: '13px', color: '#b91c1c' }}>{selectedAppeal.user?.deactivation_reason || "Tidak ada alasan spesifik"}</p>
                        </div>

                        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '16px', border: '1px solid var(--border)' }}>
                            <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-primary)' }}>Alasan Pemulihan (Dari Pengguna)</h4>
                            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{selectedAppeal.appeal_reason}</p>
                        </div>

                        {selectedAppeal.proof_path && (
                            <div style={{ marginBottom: '24px' }}>
                                <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-primary)' }}>Bukti Lampiran</h4>
                                {!showProof ? (
                                    <button 
                                        onClick={() => setShowProof(true)}
                                        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--primary)', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                                    >
                                        <FileText size={16} /> Lihat Lampiran
                                    </button>
                                ) : (
                                    <div style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', background: '#f8fafc' }}>
                                        <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface)' }}>
                                            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Preview Lampiran</span>
                                            <button onClick={() => setShowProof(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                                                <XCircle size={16} /> Tutup Preview
                                            </button>
                                        </div>
                                        <div style={{ padding: '16px', textAlign: 'center' }}>
                                            {selectedAppeal.proof_path.toLowerCase().endsWith('.pdf') ? (
                                                <iframe src={`http://127.0.0.1:8000/storage/${selectedAppeal.proof_path}`} style={{ width: '100%', height: '400px', border: 'none' }} title="Preview PDF" />
                                            ) : (
                                                <img src={`http://127.0.0.1:8000/storage/${selectedAppeal.proof_path}`} alt="Bukti Lampiran" style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '8px' }} />
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {selectedAppeal.status === 'pending' && (
                            <>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>Balasan ke Pengguna</label>
                                    <textarea 
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        placeholder="Berikan alasan jika ditolak, atau pesan sambutan jika diterima..."
                                        rows={3}
                                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', outline: 'none', fontSize: '14px', resize: 'vertical' }}
                                    ></textarea>
                                </div>

                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                    <button 
                                        onClick={() => handleReview('rejected')}
                                        disabled={submitting}
                                        style={{ padding: '12px 24px', borderRadius: '12px', background: '#fee2e2', color: '#ef4444', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                                    >
                                        Tolak Pertinjauan
                                    </button>
                                    <button 
                                        onClick={() => handleReview('accepted')}
                                        disabled={submitting}
                                        style={{ padding: '12px 24px', borderRadius: '12px', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                                    >
                                        Terima & Aktifkan Akun
                                    </button>
                                </div>
                            </>
                        )}
                        
                        {selectedAppeal.status !== 'pending' && (
                            <div style={{ background: 'var(--background)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--text-primary)' }}>Balasan Admin Sebelumnya</h4>
                                <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)' }}>{selectedAppeal.admin_reply}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
